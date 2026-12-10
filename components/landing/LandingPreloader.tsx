"use client";

import { useEffect, useState } from "react";

interface LandingPreloaderProps {
  ready: boolean;
}

export function LandingPreloader({ ready }: LandingPreloaderProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const id = window.requestAnimationFrame(() => setDismissed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const safetyTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 1600);

    return () => window.clearTimeout(safetyTimer);
  }, []);

  const isDone = ready || dismissed;

  return (
    <div
      aria-hidden={isDone}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060808] transition-opacity duration-500 ease-[var(--ease-orbital)] ${
        isDone ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span className="font-[family-name:var(--font-instrument-serif)] text-3xl tracking-tight text-[var(--text-primary)]">
        Tolimorra
      </span>
      <div className="mt-5 h-0.5 w-28 overflow-hidden rounded-full bg-[var(--bg-surface)]">
        <div
          className={`h-full rounded-full bg-[var(--accent-primary)] transition-all duration-700 ease-[var(--ease-orbital)] ${
            isDone ? "w-full" : "w-3/5 animate-pulse"
          }`}
        />
      </div>
    </div>
  );
}
