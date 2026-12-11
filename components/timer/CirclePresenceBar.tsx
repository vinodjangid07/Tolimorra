"use client";

import Link from "next/link";
import type { Circle, CircleMemberPresence, TimerState } from "@/types/study";

interface CirclePresenceBarProps {
  isAuthenticated: boolean;
  circles: Circle[];
  selectedCircleId: string | null;
  timerState: TimerState;
  membersWithPresence: CircleMemberPresence[];
  onSelectCircle: (id: string | null, name: string | null) => void;
}

export function CirclePresenceBar({
  isAuthenticated,
  circles,
  selectedCircleId,
  timerState,
  membersWithPresence,
  onSelectCircle,
}: CirclePresenceBarProps) {
  return (
    <div className="mt-5 shrink-0 border-y border-[var(--border-muted)]/55 py-4">
      {!isAuthenticated ? (
        <p className="text-center text-xs text-[var(--text-muted)]">
          Sign in from the sidebar to study in shared Circles with friends.
        </p>
      ) : circles.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--text-muted)]">
            You haven&apos;t joined any circles yet.
          </span>
          <Link
            href="/dashboard/circles"
            className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Create or Join Circle
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="circle-select"
              className="text-xs font-medium text-[var(--text-muted)]"
            >
              Studying with
            </label>
            <select
              id="circle-select"
              disabled={timerState !== "idle"}
              value={selectedCircleId ?? ""}
              onChange={(e) => {
                const selected = circles.find((c) => c.id === e.target.value);
                onSelectCircle(selected?.id ?? null, selected?.name ?? null);
              }}
              className="cursor-pointer rounded-xl bg-[var(--bg-surface-elevated)]/80 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] ring-1 ring-white/[0.05] transition-colors hover:bg-[var(--bg-surface-elevated)] focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.members.length})
                </option>
              ))}
            </select>
          </div>

          {membersWithPresence.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {membersWithPresence.map((member) => {
                const statusClass =
                  member.liveStatus === "studying"
                    ? "text-[var(--accent-hover)]"
                    : member.liveStatus === "on_break"
                    ? "text-amber-300"
                    : "text-[var(--text-muted)]/70";

                const statusLabel =
                  member.liveStatus === "studying"
                    ? "Studying"
                    : member.liveStatus === "on_break"
                    ? "Break"
                    : "Offline";

                return (
                  <div
                    key={member.userId}
                    className="inline-flex items-center gap-1.5 text-xs"
                  >
                    <span className="font-medium text-[var(--text-primary)]">
                      {member.displayName}
                    </span>
                    <span className="text-[var(--text-muted)]/40">·</span>
                    <span className={statusClass}>{statusLabel}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
