"use client";

import { useEffect, useRef, useState } from "react";

export function GraceBufferSimulator() {
  const [simState, setSimState] = useState<"present" | "grace" | "away">(
    "present"
  );
  const [graceRemainingMs, setGraceRemainingMs] = useState<number>(15000);
  const graceStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (simState !== "grace") return;
    graceStartRef.current = performance.now();

    const intervalId = window.setInterval(() => {
      if (graceStartRef.current === null) return;
      const elapsed = performance.now() - graceStartRef.current;
      const remaining = Math.max(0, 15000 - elapsed);
      setGraceRemainingMs(remaining);
      if (remaining === 0) {
        setSimState("away");
      }
    }, 50);

    return () => window.clearInterval(intervalId);
  }, [simState]);

  const handleStepAway = () => {
    setGraceRemainingMs(15000);
    setSimState("grace");
  };

  const handleReturnToDesk = () => {
    setGraceRemainingMs(15000);
    setSimState("present");
  };

  return (
    <div
      data-reveal-block
      className="flex flex-col justify-between rounded-3xl bg-[var(--bg-canvas)] p-8 sm:p-10 lg:col-span-5"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            15-Second Grace Buffer
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              simState === "present"
                ? "bg-[var(--accent-primary)]/20 text-[var(--accent-hover)]"
                : simState === "grace"
                ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
            }`}
          >
            {simState === "present"
              ? "Present at desk"
              : simState === "grace"
              ? "Grace countdown"
              : "Marked Away"}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          Reach for water or glance down at a book. You have 15 full seconds
          before focus pauses and away time begins recording.
        </p>
      </div>

      <div className="my-10">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-5xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {(graceRemainingMs / 1000).toFixed(1)}s
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            Hardcoded buffer
          </span>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-75"
            style={{
              width: `${(graceRemainingMs / 15000) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleStepAway}
          disabled={simState === "grace"}
          className="rounded-full bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)] disabled:opacity-50"
        >
          Simulate stepping away
        </button>
        <button
          type="button"
          onClick={handleReturnToDesk}
          className="rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Return to desk
        </button>
      </div>
    </div>
  );
}
