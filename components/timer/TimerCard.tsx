"use client";

import type { ReactNode } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Square,
  Video,
  VideoOff,
} from "lucide-react";
import { formatTimerDisplay } from "@/lib/time";
import type { CameraStatus } from "@/hooks/usePresenceDetector";
import type { PresenceStatus, SessionMode, TimerState } from "@/types/study";

interface TimerCardProps {
  timer: {
    state: TimerState;
    mode: SessionMode;
    presenceStatus: PresenceStatus;
    label: string;
    totals: {
      sessionDurationMs: number;
      focusDurationMs: number;
      awayDurationMs: number;
    };
    isZenMode: boolean;
    confirmShortSession: boolean;
  };
  camera: {
    enabled: boolean;
    status: CameraStatus;
    error: string | null;
    modelError: string | null;
    awayGraceSecondsLeft: number | null;
  };
  actions: {
    onSetMode: (mode: SessionMode) => void;
    onToggleCamera: () => void;
    onRetryCamera: () => void;
    onTogglePresence: () => void;
    onToggleZenMode: () => void;
    onChangeLabel: (value: string) => void;
    onStart: () => void;
    onPause: () => void;
    onResume: () => void;
    onRequestEnd: () => void;
    onFinalizeSave: () => void;
    onDiscard: () => void;
  };
  circleBar?: ReactNode;
  cameraPreview?: ReactNode;
}

export function TimerCard({
  timer,
  camera,
  actions,
  circleBar,
  cameraPreview,
}: TimerCardProps) {
  const { state, mode, presenceStatus, label, totals, isZenMode, confirmShortSession } =
    timer;

  return (
    <section
      aria-label="Study Timer"
      className={
        isZenMode
          ? "fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg-canvas)] p-6 sm:p-10"
          : "flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-7 sm:p-10 lg:col-span-7"
      }
    >
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {isZenMode ? (
          <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
            <span
              className={`h-2 w-2 rounded-full ${
                presenceStatus === "present"
                  ? "bg-[var(--accent-hover)]"
                  : "bg-[var(--text-muted)]/50"
              }`}
            />
            <span>
              {presenceStatus === "present"
                ? camera.awayGraceSecondsLeft !== null &&
                  camera.awayGraceSecondsLeft > 0
                  ? `Away in ${camera.awayGraceSecondsLeft}s`
                  : "Present at desk"
                : "Away"}
            </span>
          </div>
        ) : (
          <div className="inline-flex rounded-xl bg-[var(--bg-canvas)] p-1">
            <button
              type="button"
              disabled={state !== "idle"}
              onClick={() => actions.onSetMode("solo")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "solo"
                  ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              } disabled:cursor-not-allowed`}
            >
              Solo
            </button>
            <button
              type="button"
              disabled={state !== "idle"}
              onClick={() => actions.onSetMode("circle")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "circle"
                  ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              } disabled:cursor-not-allowed`}
            >
              Circles
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!isZenMode && (
            <>
              <button
                type="button"
                onClick={actions.onToggleCamera}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  camera.enabled
                    ? "bg-[var(--accent-primary)]/20 text-[var(--accent-hover)]"
                    : "bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {camera.enabled ? (
                  <Video className="h-3.5 w-3.5" />
                ) : (
                  <VideoOff className="h-3.5 w-3.5" />
                )}
                <span>{camera.enabled ? "Camera On" : "Camera Off"}</span>
              </button>

              {(state !== "idle" || camera.status === "active") && (
                <button
                  type="button"
                  onClick={actions.onTogglePresence}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    presenceStatus === "present"
                      ? "bg-[var(--bg-surface-elevated)] text-[var(--accent-hover)]"
                      : "bg-[var(--bg-canvas)] text-[var(--text-muted)]"
                  }`}
                  title={
                    camera.enabled && camera.status === "active"
                      ? "Driven automatically by on-device MediaPipe (15s grace)"
                      : "Click to toggle presence manually"
                  }
                >
                  {presenceStatus === "present"
                    ? camera.awayGraceSecondsLeft !== null &&
                      camera.awayGraceSecondsLeft > 0
                      ? `Away in ${camera.awayGraceSecondsLeft}s`
                      : "Present at desk"
                    : "Away"}
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={actions.onToggleZenMode}
            title={isZenMode ? "Exit Zen Mode (Esc)" : "Zen Mode (Z)"}
            aria-label={isZenMode ? "Exit Zen Mode" : "Enter Zen Mode"}
            className={`inline-flex items-center justify-center rounded-xl transition-colors ${
              isZenMode
                ? "gap-1.5 bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                : "h-8 w-8 bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {isZenMode ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit Zen</span>
              </>
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {(camera.error || camera.modelError) && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-canvas)] px-4 py-3 text-xs text-amber-200"
        >
          <span>{camera.error || camera.modelError}</span>
          {camera.error && (
            <button
              type="button"
              onClick={actions.onRetryCamera}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--bg-canvas)]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {!isZenMode && circleBar}

      {/* Center Readout & Preview */}
      <div className="my-8 flex flex-col items-center gap-7 sm:my-10">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-[var(--text-muted)]">
            {state === "idle" ? (
              <>
                Ready when you are
                <span className="hidden sm:inline"> · Press Space to start</span>
              </>
            ) : state === "paused" ? (
              "Session paused"
            ) : (
              "Active focus"
            )}
          </p>
          <div
            className={`mt-3 font-mono font-light tracking-tight text-[var(--text-primary)] tabular-nums ${
              isZenMode
                ? "text-7xl sm:text-9xl"
                : "text-7xl sm:text-8xl"
            }`}
          >
            {formatTimerDisplay(totals.focusDurationMs)}
          </div>

          {state !== "idle" && (
            <div className="mt-5 flex items-center justify-center gap-8 text-xs text-[var(--text-muted)]">
              <span>
                Elapsed{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {formatTimerDisplay(totals.sessionDurationMs)}
                </strong>
              </span>
              <span>
                Away{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {formatTimerDisplay(totals.awayDurationMs)}
                </strong>
              </span>
            </div>
          )}
        </div>

        <div className={isZenMode ? "sr-only" : undefined}>
          {cameraPreview}
        </div>
      </div>

      {/* Bottom Objective Input & Primary Action */}
      <div className="space-y-5">
        {isZenMode ? (
          label.trim() ? (
            <p className="text-center text-sm text-[var(--text-muted)]">
              {label}
            </p>
          ) : null
        ) : (
          <div className="mx-auto max-w-sm">
            <label htmlFor="session-label" className="sr-only">
              Session label
            </label>
            <input
              id="session-label"
              type="text"
              value={label}
              onChange={(e) => actions.onChangeLabel(e.target.value)}
              placeholder="Session objective (optional)"
              maxLength={60}
              className="w-full rounded-xl bg-[var(--bg-surface-elevated)]/75 px-4 py-3 text-center text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:bg-[var(--bg-surface-elevated)] focus:outline-2 focus:outline-[var(--accent-primary)]"
            />
          </div>
        )}

        {confirmShortSession ? (
          <div className="mx-auto flex max-w-md flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 text-xs">
            <span className="text-[var(--text-muted)]">
              Session is under 10 seconds. Save or discard?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={actions.onDiscard}
                className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:bg-red-500/20 hover:text-red-300"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={actions.onFinalizeSave}
                className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 font-semibold text-[var(--bg-canvas)] hover:bg-[var(--accent-hover)]"
              >
                Save anyway
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {state === "idle" && (
              <button
                type="button"
                onClick={actions.onStart}
                className="flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-7 py-3 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Session</span>
              </button>
            )}

            {state === "running" && (
              <>
                <button
                  type="button"
                  onClick={actions.onPause}
                  className="flex items-center gap-2 rounded-xl bg-[var(--bg-canvas)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                >
                  <Pause className="h-4 w-4" />
                  <span>Pause</span>
                </button>
                <button
                  type="button"
                  onClick={actions.onRequestEnd}
                  className="flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>End &amp; Save</span>
                </button>
              </>
            )}

            {state === "paused" && (
              <>
                <button
                  type="button"
                  onClick={actions.onResume}
                  className="flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={actions.onRequestEnd}
                  className="flex items-center gap-2 rounded-xl bg-[var(--bg-canvas)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>End &amp; Save</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
