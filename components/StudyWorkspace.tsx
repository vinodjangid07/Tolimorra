"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  deleteSession,
  getAllSessions,
  getPreferences,
  updateSession,
} from "@/lib/db";
import { fetchMyCircles } from "@/lib/circles";
import { useStudyTimer } from "@/hooks/useStudyTimer";
import { usePresenceDetector } from "@/hooks/usePresenceDetector";
import { useCloudSync } from "@/hooks/useCloudSync";
import { useCirclePresence } from "@/hooks/useCirclePresence";
import { TimerHeader } from "@/components/timer/TimerHeader";
import { TimerCard } from "@/components/timer/TimerCard";
import { CameraPreview } from "@/components/timer/CameraPreview";
import { CirclePresenceBar } from "@/components/timer/CirclePresenceBar";
import { SessionHistoryPanel } from "@/components/SessionHistoryPanel";
import { SyncInspectorModal } from "@/components/SyncInspectorModal";
import type { Circle, PresenceSegment, StudySession } from "@/types/study";

const MIN_SAVE_DURATION_MS = 10_000;

function getStudyDayBoundary(nowMs: number, dayStartHour: number): number {
  const d = new Date(nowMs);
  const boundary = new Date(d);
  boundary.setHours(dayStartHour, 0, 0, 0);
  if (d.getHours() < dayStartHour) {
    boundary.setDate(boundary.getDate() - 1);
  }
  return boundary.getTime();
}

export function StudyWorkspace() {
  const searchParams = useSearchParams();
  const requestedCircleId = searchParams.get("circle");

  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [todayStartMs, setTodayStartMs] = useState<number>(0);

  const [useCamera, setUseCamera] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [confirmShortSession, setConfirmShortSession] = useState(false);

  const refreshSessions = useCallback(async () => {
    const [all, prefs] = await Promise.all([
      getAllSessions(),
      getPreferences(),
    ]);
    setSessions(all);
    setTodayStartMs(getStudyDayBoundary(Date.now(), prefs.dayStartHour));
  }, []);

  const { user, syncState, syncMessage, pendingCount, triggerSync } =
    useCloudSync({
      onSynced: refreshSessions,
    });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedSessions, prefs] = await Promise.all([
          getAllSessions(),
          getPreferences(),
        ]);
        if (!active) return;
        setSessions(loadedSessions);
        setTodayStartMs(getStudyDayBoundary(Date.now(), prefs.dayStartHour));
      } finally {
        if (active) setIsLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSessionSaved = useCallback(() => {
    void refreshSessions().then(() => triggerSync());
  }, [refreshSessions, triggerSync]);

  const {
    timerState,
    mode,
    setMode,
    circleId,
    selectCircle,
    presenceStatus,
    setPresenceStatus,
    label,
    setLabel,
    totals,
    wasRestored,
    dismissRestored,
    start,
    pause,
    resume,
    endSession,
    discardSession,
  } = useStudyTimer({
    userId: user?.id ?? null,
    onSessionSaved: handleSessionSaved,
  });

  const timerStateRef = useRef(timerState);
  useEffect(() => {
    timerStateRef.current = timerState;
  }, [timerState]);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;

    let active = true;
    void fetchMyCircles()
      .then((loaded) => {
        if (!active) return;
        setCircles(loaded);

        if (requestedCircleId) {
          const matched = loaded.find((c) => c.id === requestedCircleId);
          if (matched) {
            if (timerStateRef.current === "idle") {
              setMode("circle");
              selectCircle(matched.id, matched.name);
            }
            return;
          }
        }

        if (loaded.length > 0 && !circleId) {
          selectCircle(loaded[0].id, loaded[0].name);
        }
      })
      .catch(() => {
        // Keep solo timer usable when offline
      });

    return () => {
      active = false;
    };
  }, [circleId, requestedCircleId, selectCircle, setMode, userId]);

  const visibleCircles = useMemo(() => (user ? circles : []), [circles, user]);

  const activeCircle = useMemo(
    () =>
      mode === "circle"
        ? visibleCircles.find((c) => c.id === circleId) ?? null
        : null,
    [circleId, mode, visibleCircles]
  );

  const { membersWithPresence } = useCirclePresence({
    circle: activeCircle,
    userId: user?.id ?? null,
    timerState,
    presenceStatus,
    sessionLabel: label,
  });

  const {
    videoRef,
    cameraStatus,
    modelStatus,
    cameraError,
    modelError,
    faceDetected,
    awayGraceSecondsLeft,
    startCamera,
    stopCamera,
    clearErrors: clearCameraErrors,
  } = usePresenceDetector({
    isDetecting: timerState === "running",
    currentPresenceStatus: presenceStatus,
    onPresenceChange: setPresenceStatus,
  });

  const stats = useMemo(() => {
    let totalFocusMs = 0;
    let todayFocusMs = 0;
    let todayCount = 0;

    for (const s of sessions) {
      totalFocusMs += s.focusDurationMs;
      if (todayStartMs > 0 && s.startTime >= todayStartMs) {
        todayFocusMs += s.focusDurationMs;
        todayCount += 1;
      }
    }

    return { totalFocusMs, todayFocusMs, todayCount };
  }, [sessions, todayStartMs]);

  const handleStart = useCallback(async () => {
    setConfirmShortSession(false);
    if (useCamera) {
      const ok = await startCamera();
      if (!ok) setUseCamera(false);
    }
    start();
  }, [start, startCamera, useCamera]);

  const handlePause = useCallback(() => {
    pause();
    stopCamera();
  }, [pause, stopCamera]);

  const handleResume = useCallback(async () => {
    setConfirmShortSession(false);
    if (useCamera) {
      const ok = await startCamera();
      if (!ok) setUseCamera(false);
    }
    resume();
  }, [resume, startCamera, useCamera]);

  const finalizeSave = useCallback(async () => {
    setConfirmShortSession(false);
    stopCamera();
    clearCameraErrors();
    setUseCamera(false);
    await endSession();
  }, [clearCameraErrors, endSession, stopCamera]);

  const handleRequestEnd = useCallback(async () => {
    if (totals.sessionDurationMs < MIN_SAVE_DURATION_MS) {
      if (timerState === "running") {
        pause();
        stopCamera();
      }
      setConfirmShortSession(true);
      return;
    }
    await finalizeSave();
  }, [finalizeSave, pause, stopCamera, timerState, totals.sessionDurationMs]);

  const handleDiscard = useCallback(() => {
    setConfirmShortSession(false);
    stopCamera();
    clearCameraErrors();
    setUseCamera(false);
    discardSession();
  }, [clearCameraErrors, discardSession, stopCamera]);

  // Space: start/pause/resume, Z: Zen Mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === "Escape" && isZenMode) {
        setIsZenMode(false);
        return;
      }

      if (e.code === "Space" && tag !== "BUTTON") {
        e.preventDefault();
        if (timerState === "idle") void handleStart();
        else if (timerState === "running") handlePause();
        else if (timerState === "paused") void handleResume();
      } else if (
        e.key.toLowerCase() === "z" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        setIsZenMode((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePause, handleResume, handleStart, isZenMode, timerState]);

  const handleTurnOffCamera = useCallback(() => {
    stopCamera();
    clearCameraErrors();
    setUseCamera(false);
  }, [clearCameraErrors, stopCamera]);

  const handleToggleCameraMode = async () => {
    if (useCamera) {
      handleTurnOffCamera();
      return;
    }
    setUseCamera(true);
    const ok = await startCamera();
    if (!ok) setUseCamera(false);
  };

  const handleRetryCamera = async () => {
    setUseCamera(true);
    const ok = await startCamera();
    if (!ok) setUseCamera(false);
  };

  const handleTogglePresence = useCallback(() => {
    if (
      useCamera ||
      cameraStatus === "active" ||
      cameraStatus === "initializing"
    ) {
      return;
    }
    setPresenceStatus(presenceStatus === "present" ? "away" : "present");
  }, [cameraStatus, presenceStatus, setPresenceStatus, useCamera]);

  const isCameraPanelVisible =
    useCamera ||
    cameraStatus === "initializing" ||
    cameraStatus === "active" ||
    cameraStatus === "error" ||
    Boolean(cameraError || modelError);

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (user) void triggerSync();
    },
    [triggerSync, user]
  );

  const handleSaveEdit = useCallback(
    async (
      session: StudySession,
      nextLabel: string,
      nextFocusSeconds: number
    ) => {
      const maxMs = session.sessionDurationMs;
      const clampedFocusMs = Math.min(
        maxMs,
        Math.max(0, nextFocusSeconds * 1000)
      );
      const nextAwayMs = Math.max(0, maxMs - clampedFocusMs);

      let nextSegments: PresenceSegment[] = session.segments;
      if (clampedFocusMs !== session.focusDurationMs) {
        const rebuilt: PresenceSegment[] = [];
        const splitPoint = session.startTime + clampedFocusMs;
        if (clampedFocusMs > 0) {
          rebuilt.push({
            id: crypto.randomUUID(),
            status: "present",
            startTime: session.startTime,
            endTime: splitPoint,
          });
        }
        if (nextAwayMs > 0) {
          rebuilt.push({
            id: crypto.randomUUID(),
            status: "away",
            startTime: splitPoint,
            endTime: session.endTime,
          });
        }
        nextSegments = rebuilt;
      }

      const updated = await updateSession(session.id, {
        label: nextLabel.trim(),
        focusDurationMs: clampedFocusMs,
        awayDurationMs: nextAwayMs,
        segments: nextSegments,
        synced: false,
      });

      if (updated) {
        setSessions((prev) =>
          prev.map((s) => (s.id === session.id ? updated : s))
        );
        if (user) void triggerSync();
      }
    },
    [triggerSync, user]
  );

  return (
    <>
      <div className="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 md:px-10 lg:h-full lg:min-h-[640px] lg:px-12 lg:py-8">
        <TimerHeader
          isAuthenticated={Boolean(user)}
          syncState={syncState}
          pendingCount={pendingCount}
          onOpenInspector={() => setIsInspectorOpen(true)}
          onTriggerSync={() => void triggerSync()}
        />

        {syncMessage && (
          <div
            role="status"
            className="rounded-2xl bg-[var(--bg-surface)] px-5 py-3.5 text-xs text-[var(--text-muted)]"
          >
            {syncMessage}
          </div>
        )}

        {wasRestored && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] px-5 py-3.5 text-xs text-[var(--text-primary)]"
          >
            <span>
              Restored your previous focus session. Resume when ready, or end to
              save.
            </span>
            <button
              type="button"
              onClick={dismissRestored}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid items-stretch gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]">
          <TimerCard
            timer={{
              state: timerState,
              mode,
              presenceStatus,
              label,
              totals,
              isZenMode,
              confirmShortSession,
            }}
            camera={{
              enabled: useCamera,
              status: cameraStatus,
              awayGraceSecondsLeft,
            }}
            actions={{
              onSetMode: setMode,
              onToggleCamera: () => void handleToggleCameraMode(),
              onTogglePresence: handleTogglePresence,
              onToggleZenMode: () => setIsZenMode((z) => !z),
              onChangeLabel: setLabel,
              onStart: () => void handleStart(),
              onPause: handlePause,
              onResume: () => void handleResume(),
              onRequestEnd: () => void handleRequestEnd(),
              onFinalizeSave: () => void finalizeSave(),
              onDiscard: handleDiscard,
            }}
            circleBar={
              mode === "circle" ? (
                <CirclePresenceBar
                  isAuthenticated={Boolean(user)}
                  circles={visibleCircles}
                  selectedCircleId={circleId}
                  timerState={timerState}
                  membersWithPresence={membersWithPresence}
                  onSelectCircle={selectCircle}
                />
              ) : null
            }
          />

          <aside
            aria-label="Desk Monitor and Activity"
            className={
              isZenMode
                ? "sr-only"
                : "flex min-h-0 flex-col gap-5 lg:col-span-5 lg:h-full"
            }
          >
            {isCameraPanelVisible && (
              <CameraPreview
                videoRef={videoRef}
                cameraEnabled={useCamera}
                cameraStatus={cameraStatus}
                modelStatus={modelStatus}
                cameraError={cameraError}
                modelError={modelError}
                faceDetected={faceDetected}
                awayGraceSecondsLeft={awayGraceSecondsLeft}
                presenceStatus={presenceStatus}
                showPreview={showPreview}
                timerState={timerState}
                onTogglePreview={() => setShowPreview((p) => !p)}
                onTurnOff={handleTurnOffCamera}
                onRetry={() => void handleRetryCamera()}
                onDismissError={handleTurnOffCamera}
              />
            )}

            {!isZenMode && (
              <SessionHistoryPanel
                sessions={sessions}
                isLoaded={isLoaded}
                isRunning={timerState === "running"}
                isCompact={isCameraPanelVisible}
                todayFocusMs={stats.todayFocusMs}
                todayCount={stats.todayCount}
                totalFocusMs={stats.totalFocusMs}
                onSaveEdit={handleSaveEdit}
                onDelete={handleDelete}
              />
            )}
          </aside>
        </div>
      </div>

      <SyncInspectorModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        userId={user?.id ?? null}
        latestSession={sessions[0] ?? null}
      />
    </>
  );
}
