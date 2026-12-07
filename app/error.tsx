"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Tolimorra] Unhandled boundary error:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)]">
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight">
        Something interrupted this view.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--text-muted)]">
        Your local study sessions remain safe in browser storage. Try reloading
        the view.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-[var(--accent-primary)] px-6 py-3 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Try again
        </button>
        <Link
          href="/dashboard"
          className="rounded-full bg-[var(--bg-surface)] px-6 py-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
        >
          Open Dashboard
        </Link>
      </div>
    </main>
  );
}
