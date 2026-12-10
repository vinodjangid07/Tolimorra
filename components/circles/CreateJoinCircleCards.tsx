"use client";

import { Plus, UserPlus } from "lucide-react";

interface CreateJoinCircleCardsProps {
  newCircleName: string;
  inviteCode: string;
  isCreating: boolean;
  isJoining: boolean;
  onChangeNewCircleName: (value: string) => void;
  onChangeInviteCode: (value: string) => void;
  onCreate: (e: React.FormEvent) => void;
  onJoin: (e: React.FormEvent) => void;
}

export function CreateJoinCircleCards({
  newCircleName,
  inviteCode,
  isCreating,
  isJoining,
  onChangeNewCircleName,
  onChangeInviteCode,
  onCreate,
  onJoin,
}: CreateJoinCircleCardsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={onCreate}
        className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
      >
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Create a Circle
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Start a quiet study room and share the 6-character code.
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={newCircleName}
            onChange={(e) => onChangeNewCircleName(e.target.value)}
            placeholder="e.g., Late Night Library"
            maxLength={60}
            required
            className="min-w-0 flex-1 rounded-xl bg-[var(--bg-surface-elevated)]/75 px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:bg-[var(--bg-surface-elevated)] focus:outline-2 focus:outline-[var(--accent-primary)]"
          />
          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isCreating ? "Creating..." : "Create"}</span>
          </button>
        </div>
      </form>

      <form
        onSubmit={onJoin}
        className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
      >
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Join with Invite Code
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Enter the 6-character code shared by a friend.
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={inviteCode}
            onChange={(e) =>
              onChangeInviteCode(
                e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "")
                  .slice(0, 6)
              )
            }
            placeholder="ABC234"
            maxLength={6}
            required
            className="min-w-0 flex-1 rounded-xl bg-[var(--bg-surface-elevated)]/75 px-4 py-2.5 font-mono text-sm tracking-widest uppercase text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:bg-[var(--bg-surface-elevated)] focus:outline-2 focus:outline-[var(--accent-primary)]"
          />
          <button
            type="submit"
            disabled={isJoining || inviteCode.length !== 6}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors ${
              inviteCode.length === 6
                ? "bg-[var(--accent-primary)] text-[var(--bg-canvas)] hover:bg-[var(--accent-hover)]"
                : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]/80 disabled:opacity-65"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{isJoining ? "Joining..." : "Join"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
