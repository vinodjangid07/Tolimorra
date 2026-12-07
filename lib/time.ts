import type { PresenceSegment } from "@/types/study";

export function computeSegmentTotals(
  segments: PresenceSegment[],
  now: number = Date.now()
): {
  sessionDurationMs: number;
  focusDurationMs: number;
  awayDurationMs: number;
} {
  let focusDurationMs = 0;
  let awayDurationMs = 0;

  for (const seg of segments) {
    const end = seg.endTime ?? now;
    const duration = Math.max(0, end - seg.startTime);
    if (seg.status === "present") {
      focusDurationMs += duration;
    } else {
      awayDurationMs += duration;
    }
  }

  return {
    sessionDurationMs: focusDurationMs + awayDurationMs,
    focusDurationMs,
    awayDurationMs,
  };
}

export function formatTimerDisplay(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  if (hours > 0) {
    const hh = String(hours).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

export function formatHumanDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  const totalMinutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }
  if (minutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${minutes}m`;
}
