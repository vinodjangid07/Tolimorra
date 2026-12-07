"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveSession } from "@/lib/db";
import { computeSegmentTotals, formatTimerDisplay } from "@/lib/time";
import type {
  PresenceSegment,
  PresenceStatus,
  SessionMode,
  StudySession,
  TimerState,
} from "@/types/study";

const ACTIVE_SESSION_KEY = "tolimorra-active-session";

interface PersistedActiveSession {
  sessionStart: number;
  segments: PresenceSegment[];
  mode: SessionMode;
  circleId: string | null;
  circleName: string | null;
  label: string;
  timerState: "running" | "paused";
  lastSavedAt: number;
}

interface UseStudyTimerOptions {
  userId?: string | null;
  onSessionSaved?: (session: StudySession) => void;
}

function persistActiveSnapshot(snapshot: PersistedActiveSession | null) {
  try {
    if (!snapshot) {
      window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function useStudyTimer({
  userId = null,
  onSessionSaved,
}: UseStudyTimerOptions = {}) {
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [mode, setMode] = useState<SessionMode>("solo");
  const [circleId, setCircleId] = useState<string | null>(null);
  const [circleName, setCircleName] = useState<string | null>(null);
  const [presenceStatus, setPresenceStatusState] =
    useState<PresenceStatus>("present");
  const [label, setLabel] = useState("");
  const [segments, setSegments] = useState<PresenceSegment[]>([]);
  const [now, setNow] = useState<number>(0);
  const [wasRestored, setWasRestored] = useState<boolean>(false);

  const sessionStartRef = useRef<number | null>(null);
  const segmentsRef = useRef<PresenceSegment[]>([]);
  const presenceRef = useRef<PresenceStatus>("present");
  const timerStateRef = useRef<TimerState>("idle");
  const labelRef = useRef<string>("");
  const modeRef = useRef<SessionMode>("solo");
  const circleIdRef = useRef<string | null>(null);
  const circleNameRef = useRef<string | null>(null);
  const onSessionSavedRef = useRef(onSessionSaved);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    presenceRef.current = presenceStatus;
  }, [presenceStatus]);

  useEffect(() => {
    timerStateRef.current = timerState;
  }, [timerState]);

  useEffect(() => {
    labelRef.current = label;
  }, [label]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    circleIdRef.current = circleId;
  }, [circleId]);

  useEffect(() => {
    circleNameRef.current = circleName;
  }, [circleName]);

  useEffect(() => {
    onSessionSavedRef.current = onSessionSaved;
  }, [onSessionSaved]);

  useEffect(() => {
    const restoreTimeout = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as PersistedActiveSession;
        if (
          !parsed ||
          typeof parsed.sessionStart !== "number" ||
          !Array.isArray(parsed.segments) ||
          parsed.segments.length === 0
        ) {
          persistActiveSnapshot(null);
          return;
        }

        // Close open segment at last heartbeat so closed-tab time isn't counted
        const closeTs = parsed.lastSavedAt || Date.now();
        const recoveredSegments = parsed.segments.map((seg) =>
          seg.endTime === null ? { ...seg, endTime: closeTs } : seg
        );

        sessionStartRef.current = parsed.sessionStart;
        segmentsRef.current = recoveredSegments;
        timerStateRef.current = "paused";
        labelRef.current = parsed.label ?? "";
        modeRef.current = parsed.mode ?? "solo";
        circleIdRef.current = parsed.circleId ?? null;
        circleNameRef.current = parsed.circleName ?? null;

        setSegments(recoveredSegments);
        setLabel(parsed.label ?? "");
        setMode(parsed.mode ?? "solo");
        setCircleId(parsed.circleId ?? null);
        setCircleName(parsed.circleName ?? null);
        setNow(closeTs);
        setTimerState("paused");
        setWasRestored(true);
      } catch {
        persistActiveSnapshot(null);
      }
    }, 0);

    return () => window.clearTimeout(restoreTimeout);
  }, []);

  useEffect(() => {
    if (timerState === "idle" || sessionStartRef.current === null) return;
    persistActiveSnapshot({
      sessionStart: sessionStartRef.current,
      segments: segmentsRef.current,
      mode: modeRef.current,
      circleId: circleIdRef.current,
      circleName: circleNameRef.current,
      label,
      timerState: timerState === "running" ? "running" : "paused",
      lastSavedAt: Date.now(),
    });
  }, [label, timerState]);

  useEffect(() => {
    if (timerState !== "running") return;

    let heartbeatTick = 0;
    const tick = () => {
      const ts = Date.now();
      setNow(ts);
      heartbeatTick += 1;
      if (heartbeatTick % 5 === 0 && sessionStartRef.current !== null) {
        persistActiveSnapshot({
          sessionStart: sessionStartRef.current,
          segments: segmentsRef.current,
          mode: modeRef.current,
          circleId: circleIdRef.current,
          circleName: circleNameRef.current,
          label: labelRef.current,
          timerState: "running",
          lastSavedAt: ts,
        });
      }
    };
    tick();
    const intervalId = window.setInterval(tick, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        tick();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [timerState]);

  const totals = useMemo(
    () => computeSegmentTotals(segments, now),
    [segments, now]
  );

  useEffect(() => {
    if (timerState === "running") {
      document.title = `${formatTimerDisplay(totals.focusDurationMs)} · Focus · Tolimorra`;
    } else if (timerState === "paused") {
      document.title = `Paused · ${formatTimerDisplay(totals.focusDurationMs)} · Tolimorra`;
    } else {
      document.title = "Dashboard | Tolimorra";
    }

    return () => {
      document.title = "Dashboard | Tolimorra";
    };
  }, [timerState, totals.focusDurationMs]);

  const start = useCallback(() => {
    const startTs = Date.now();
    sessionStartRef.current = startTs;
    const initialSegment: PresenceSegment = {
      id: crypto.randomUUID(),
      status: presenceRef.current,
      startTime: startTs,
      endTime: null,
    };
    segmentsRef.current = [initialSegment];
    setSegments([initialSegment]);
    setNow(startTs);
    setWasRestored(false);
    setTimerState("running");

    persistActiveSnapshot({
      sessionStart: startTs,
      segments: [initialSegment],
      mode: modeRef.current,
      circleId: circleIdRef.current,
      circleName: circleNameRef.current,
      label: labelRef.current,
      timerState: "running",
      lastSavedAt: startTs,
    });
  }, []);

  const pause = useCallback(() => {
    if (timerStateRef.current !== "running") return;
    const pauseTs = Date.now();
    const closed = segmentsRef.current.map((seg, idx, arr) =>
      idx === arr.length - 1 && seg.endTime === null
        ? { ...seg, endTime: pauseTs }
        : seg
    );
    segmentsRef.current = closed;
    setSegments(closed);
    setNow(pauseTs);
    setTimerState("paused");

    if (sessionStartRef.current !== null) {
      persistActiveSnapshot({
        sessionStart: sessionStartRef.current,
        segments: closed,
        mode: modeRef.current,
        circleId: circleIdRef.current,
        circleName: circleNameRef.current,
        label: labelRef.current,
        timerState: "paused",
        lastSavedAt: pauseTs,
      });
    }
  }, []);

  const resume = useCallback(() => {
    if (timerStateRef.current !== "paused") return;
    const resumeTs = Date.now();
    const nextSeg: PresenceSegment = {
      id: crypto.randomUUID(),
      status: presenceRef.current,
      startTime: resumeTs,
      endTime: null,
    };
    const updated = [...segmentsRef.current, nextSeg];
    segmentsRef.current = updated;
    setSegments(updated);
    setNow(resumeTs);
    setWasRestored(false);
    setTimerState("running");

    if (sessionStartRef.current !== null) {
      persistActiveSnapshot({
        sessionStart: sessionStartRef.current,
        segments: updated,
        mode: modeRef.current,
        circleId: circleIdRef.current,
        circleName: circleNameRef.current,
        label: labelRef.current,
        timerState: "running",
        lastSavedAt: resumeTs,
      });
    }
  }, []);

  const setPresenceStatus = useCallback((nextStatus: PresenceStatus) => {
    if (presenceRef.current === nextStatus) return;
    presenceRef.current = nextStatus;
    setPresenceStatusState(nextStatus);

    if (timerStateRef.current !== "running") return;

    const switchTs = Date.now();
    const closed = segmentsRef.current.map((seg, idx, arr) =>
      idx === arr.length - 1 && seg.endTime === null
        ? { ...seg, endTime: switchTs }
        : seg
    );
    const nextSeg: PresenceSegment = {
      id: crypto.randomUUID(),
      status: nextStatus,
      startTime: switchTs,
      endTime: null,
    };
    const updated = [...closed, nextSeg];
    segmentsRef.current = updated;
    setSegments(updated);
    setNow(switchTs);

    if (sessionStartRef.current !== null) {
      persistActiveSnapshot({
        sessionStart: sessionStartRef.current,
        segments: updated,
        mode: modeRef.current,
        circleId: circleIdRef.current,
        circleName: circleNameRef.current,
        label: labelRef.current,
        timerState: "running",
        lastSavedAt: switchTs,
      });
    }
  }, []);

  const discardSession = useCallback(() => {
    timerStateRef.current = "idle";
    sessionStartRef.current = null;
    segmentsRef.current = [];
    presenceRef.current = "present";
    setSegments([]);
    setLabel("");
    setPresenceStatusState("present");
    setWasRestored(false);
    setTimerState("idle");
    persistActiveSnapshot(null);
  }, []);

  const endSession = useCallback(async (): Promise<StudySession | null> => {
    if (
      timerStateRef.current === "idle" ||
      sessionStartRef.current === null
    ) {
      return null;
    }

    const endTs = Date.now();
    const finalizedSegments = segmentsRef.current.map((seg, idx, arr) =>
      idx === arr.length - 1 && seg.endTime === null
        ? { ...seg, endTime: endTs }
        : seg
    );

    const finalizedTotals = computeSegmentTotals(finalizedSegments, endTs);

    const session: StudySession = {
      id: crypto.randomUUID(),
      userId,
      mode: modeRef.current,
      circleId: modeRef.current === "circle" ? circleIdRef.current : null,
      circleName: modeRef.current === "circle" ? circleNameRef.current : null,
      startTime: sessionStartRef.current,
      endTime: endTs,
      sessionDurationMs: finalizedTotals.sessionDurationMs,
      focusDurationMs: finalizedTotals.focusDurationMs,
      awayDurationMs: finalizedTotals.awayDurationMs,
      segments: finalizedSegments,
      label: labelRef.current.trim(),
      synced: false,
      createdAt: endTs,
      updatedAt: endTs,
    };

    // Clear synchronously before awaiting IndexedDB to prevent duplicate saves on double-click
    timerStateRef.current = "idle";
    sessionStartRef.current = null;
    segmentsRef.current = [];
    presenceRef.current = "present";
    setSegments([]);
    setLabel("");
    setPresenceStatusState("present");
    setWasRestored(false);
    setTimerState("idle");
    persistActiveSnapshot(null);

    await saveSession(session);

    onSessionSavedRef.current?.(session);
    return session;
  }, [userId]);

  const selectCircle = useCallback((id: string | null, name: string | null) => {
    circleIdRef.current = id;
    circleNameRef.current = name;
    setCircleId(id);
    setCircleName(name);
  }, []);

  return {
    timerState,
    mode,
    setMode,
    circleId,
    circleName,
    selectCircle,
    presenceStatus,
    setPresenceStatus,
    label,
    setLabel,
    totals,
    segments,
    wasRestored,
    dismissRestored: useCallback(() => setWasRestored(false), []),
    start,
    pause,
    resume,
    endSession,
    discardSession,
  };
}
