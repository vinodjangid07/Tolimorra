"use client";

import { formatHumanDuration } from "@/lib/time";
import type { BuddySummary } from "@/lib/analytics";

interface StudyBuddiesCardProps {
  buddies: BuddySummary[];
  totalTogetherMs: number;
}

export function StudyBuddiesCard({
  buddies,
  totalTogetherMs,
}: StudyBuddiesCardProps) {
  return (
    <section
      aria-label="Study Buddies Leaderboard"
      className="flex flex-col rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-6"
    >
      <div className="flex items-baseline justify-between pb-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Study Buddies
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Ranked by simultaneous Together Time in shared circles
          </p>
        </div>
        <span className="font-mono text-xs text-[var(--accent-hover)]">
          {formatHumanDuration(totalTogetherMs)} total
        </span>
      </div>

      {buddies.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-[var(--text-primary)]">
            No shared Together Time yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
            Study in a Circle at the same time as friends to see your
            overlapping focus minutes ranked here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--bg-canvas)]">
          {buddies.map((buddy, idx) => (
            <li
              key={buddy.userId}
              className="flex items-center justify-between py-3.5 transition-colors hover:bg-[var(--bg-surface-elevated)]/35"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-xs font-semibold text-[var(--accent-hover)]">
                  {buddy.displayName[0]?.toUpperCase() || "S"}
                </span>
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {buddy.displayName}
                </span>
              </div>
              <span className="font-mono text-sm font-semibold text-[var(--accent-hover)]">
                {formatHumanDuration(buddy.togetherMs)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
