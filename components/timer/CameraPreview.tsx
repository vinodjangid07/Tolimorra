"use client";

import type { RefObject } from "react";
import type { CameraStatus, ModelStatus } from "@/hooks/usePresenceDetector";
import type { TimerState } from "@/types/study";

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  modelStatus: ModelStatus;
  faceDetected: boolean;
  showPreview: boolean;
  timerState: TimerState;
  onTogglePreview: () => void;
  onTurnOff: () => void;
}

export function CameraPreview({
  videoRef,
  cameraStatus,
  modelStatus,
  faceDetected,
  showPreview,
  timerState,
  onTogglePreview,
  onTurnOff,
}: CameraPreviewProps) {
  if (cameraStatus !== "active" && cameraStatus !== "initializing") {
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        className={`relative overflow-hidden rounded-2xl bg-[var(--bg-canvas)] transition-all duration-300 ${
          showPreview ? "h-32 w-48" : "h-0 w-0"
        }`}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          className="h-full w-full -scale-x-100 object-cover"
        />
        {cameraStatus === "initializing" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-canvas)]/90 text-xs text-[var(--text-muted)]">
            Starting camera...
          </div>
        )}
        {showPreview && cameraStatus === "active" && (
          <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between rounded-lg bg-[var(--bg-canvas)]/85 px-2.5 py-1 text-[11px]">
            <span className="text-[var(--text-muted)]">
              {modelStatus === "loading"
                ? "Loading model..."
                : modelStatus === "ready"
                ? faceDetected
                  ? "Face detected"
                  : "No face"
                : "Model error"}
            </span>
            <span
              className={`text-[10px] font-medium ${
                modelStatus !== "ready"
                  ? "text-[var(--text-muted)]"
                  : faceDetected
                  ? "text-[var(--accent-hover)]"
                  : "text-amber-300"
              }`}
            >
              On-device
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
        <button
          type="button"
          onClick={onTogglePreview}
          className="transition-colors hover:text-[var(--text-primary)]"
        >
          {showPreview ? "Hide preview" : "Show preview"}
        </button>
        {timerState === "idle" && (
          <button
            type="button"
            onClick={onTurnOff}
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Turn off
          </button>
        )}
      </div>
    </div>
  );
}
