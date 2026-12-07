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
    <div className="mt-5 rounded-2xl bg-[var(--bg-canvas)] p-4">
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
            className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 font-semibold text-[var(--bg-canvas)] hover:bg-[var(--accent-hover)]"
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
              className="cursor-pointer rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.members.length})
                </option>
              ))}
            </select>
          </div>

          {membersWithPresence.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {membersWithPresence.map((member) => (
                <div
                  key={member.userId}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
                >
                  <span className="font-medium text-[var(--text-primary)]">
                    {member.displayName}
                  </span>
                  <span
                    className={
                      member.liveStatus === "studying"
                        ? "text-[var(--accent-hover)]"
                        : member.liveStatus === "on_break"
                        ? "text-amber-300"
                        : "text-[var(--text-muted)]/60"
                    }
                  >
                    {member.liveStatus === "studying"
                      ? "Studying"
                      : member.liveStatus === "on_break"
                      ? "On a break"
                      : "Offline"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
