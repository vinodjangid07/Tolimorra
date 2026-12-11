"use client";

import type { RefObject } from "react";
import { Eye, EyeOff, RefreshCw, VideoOff } from "lucide-react";
import type { CameraStatus, ModelStatus } from "@/hooks/usePresenceDetector";
import type { PresenceStatus, TimerState } from "@/types/study";

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraEnabled: boolean;
  cameraStatus: CameraStatus;
  modelStatus: ModelStatus;
  cameraError: string | null;
  modelError: string | null;
  faceDetected: boolean;
  awayGraceSecondsLeft: number | null;
  presenceStatus: PresenceStatus;
  showPreview: boolean;
  timerState: TimerState;
  onTogglePreview: () => void;
  onTurnOff: () => void;
  onRetry: () => void;
  onDismissError: () => void;
}

function getTelemetryDisplay(
  cameraStatus: CameraStatus,
  modelStatus: ModelStatus,
  faceDetected: boolean,
  timerState: TimerState,
  awayGraceSecondsLeft: number | null,
  presenceStatus: PresenceStatus
) {
  if (cameraStatus === "initializing") {
    return {
      label: "Starting camera...",
      textClass: "text-[var(--text-muted)]",
    };
  }

  if (modelStatus === "loading") {
    return {
      label: "Warming up detection...",
      textClass: "text-[var(--text-muted)]",
    };
  }

  if (modelStatus === "error") {
    return {
      label: "Detection unavailable",
      textClass: "text-amber-300",
    };
  }

  if (faceDetected) {
    return {
      label: "Face detected",
      textClass: "text-[var(--accent-hover)]",
    };
  }

  if (timerState === "running") {
    if (presenceStatus === "away") {
      return {
        label: "Away · clock paused",
        textClass: "text-amber-300",
      };
    }

    if (awayGraceSecondsLeft !== null && awayGraceSecondsLeft > 0) {
      return {
        label: `Away in ${awayGraceSecondsLeft}s`,
        textClass: "text-amber-300",
      };
    }
  }

  return {
    label: "No face in frame",
    textClass: "text-[var(--text-muted)]",
  };
}

export function CameraPreview({
  videoRef,
  cameraEnabled,
  cameraStatus,
  modelStatus,
  cameraError,
  modelError,
  faceDetected,
  awayGraceSecondsLeft,
  presenceStatus,
  showPreview,
  timerState,
  onTogglePreview,
  onTurnOff,
  onRetry,
  onDismissError,
}: CameraPreviewProps) {
  const hasStream =
    cameraStatus === "active" || cameraStatus === "initializing";
  const hasCameraError = cameraStatus === "error" || Boolean(cameraError);
  const isPausedStandby =
    cameraEnabled && cameraStatus === "off" && !hasCameraError;

  if (!hasStream && !hasCameraError && !isPausedStandby && !modelError) {
    return null;
  }

  if (hasCameraError) {
    return (
      <section
        aria-label="Desk Camera"
        className="shrink-0 rounded-3xl bg-[var(--bg-surface)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Desk Camera
          </h2>
          <span className="text-xs text-amber-300">Needs attention</span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
          {cameraError ?? "Camera is currently unavailable."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry camera</span>
          </button>
          <button
            type="button"
            onClick={onDismissError}
            className="rounded-xl bg-[var(--bg-surface-elevated)]/80 px-3.5 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            Keep Camera Off
          </button>
        </div>
      </section>
    );
  }

  if (isPausedStandby) {
    return (
      <section
        aria-label="Desk Camera"
        className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-3xl bg-[var(--bg-surface)] px-5 py-4 sm:px-6"
      >
        <div className="min-w-0">
          <span className="block text-sm font-semibold text-[var(--text-primary)]">
            Desk Camera paused
          </span>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {timerState === "paused"
              ? "Hardware stream off until you resume."
              : "Ready when the timer starts."}
          </p>
        </div>

        <button
          type="button"
          onClick={onTurnOff}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)]/75 px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
        >
          <VideoOff className="h-3.5 w-3.5" />
          <span>Turn off</span>
        </button>
      </section>
    );
  }

  const telemetry = getTelemetryDisplay(
    cameraStatus,
    modelStatus,
    faceDetected,
    timerState,
    awayGraceSecondsLeft,
    presenceStatus
  );

  return (
    <section
      aria-label="Desk Camera"
      className={`shrink-0 rounded-3xl bg-[var(--bg-surface)] ${
        showPreview ? "p-5 sm:p-6" : "px-5 py-4 sm:px-6"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Desk Camera
          </h2>
          <span className="text-[var(--text-muted)]/40">·</span>
          <span className={`truncate text-xs font-medium ${telemetry.textClass}`}>
            {telemetry.label}
          </span>
        </div>

        {!showPreview && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePreview}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)]/80 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Show preview</span>
            </button>
            <button
              type="button"
              onClick={onTurnOff}
              aria-label="Turn off camera"
              title="Turn off camera"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)]/60 px-3 py-1.5 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            >
              <VideoOff className="h-3.5 w-3.5" />
              <span>Turn off</span>
            </button>
          </div>
        )}
      </div>

      {/* Single <video> element preserved across preview toggles & Zen Mode */}
      <div
        className={
          showPreview
            ? "relative mt-3.5 h-48 w-full overflow-hidden rounded-2xl bg-[var(--bg-canvas)] ring-1 ring-white/[0.04]"
            : "sr-only"
        }
      >
        <video
          ref={videoRef}
          muted
          playsInline
          className="h-full w-full -scale-x-100 object-cover"
        />

        {showPreview && cameraStatus === "initializing" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-canvas)]/90 text-xs text-[var(--text-muted)]">
            Starting camera...
          </div>
        )}

        {showPreview &&
          cameraStatus === "active" &&
          timerState === "running" &&
          awayGraceSecondsLeft !== null &&
          awayGraceSecondsLeft > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-[var(--bg-canvas)]/85 via-[var(--bg-canvas)]/30 to-transparent px-3.5 pt-8 pb-2.5">
              <span className="text-xs font-medium text-amber-300">
                No face in frame — pausing clock in {awayGraceSecondsLeft}s
              </span>
            </div>
          )}
      </div>

      {modelError && (
        <p className="mt-3 text-xs text-amber-300">{modelError}</p>
      )}

      {showPreview && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--text-muted)]">
            {timerState === "running"
              ? "Auto presence active"
              : "Preview stays in your browser"}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePreview}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)]/75 px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Hide preview</span>
            </button>
            <button
              type="button"
              onClick={onTurnOff}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)]/75 px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            >
              <VideoOff className="h-3.5 w-3.5" />
              <span>Turn off</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
