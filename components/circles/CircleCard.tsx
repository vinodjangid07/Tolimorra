"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Link2, LogOut, Trash2, X } from "lucide-react";
import type { Circle } from "@/types/study";

interface CircleCardProps {
  circle: Circle;
  isOwner: boolean;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
  onLeaveOrDelete: (circle: Circle) => void;
}

export function CircleCard({
  circle,
  isOwner,
  copiedKey,
  onCopy,
  onLeaveOrDelete,
}: CircleCardProps) {
  const [confirmAction, setConfirmAction] = useState(false);

  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/dashboard/circles?code=${circle.inviteCode}`
      : `/dashboard/circles?code=${circle.inviteCode}`;

  return (
    <div className="flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7">
      <div className="divide-y divide-[var(--bg-canvas)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-[var(--text-primary)]">
              {circle.name}
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
              {circle.members.length} / {circle.maxMembers} members
            </p>
          </div>

          {confirmAction ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmAction(false);
                  onLeaveOrDelete(circle);
                }}
                className="rounded-lg bg-red-500/20 px-2.5 py-1.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/30"
              >
                {isOwner ? "Delete" : "Leave"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(false)}
                aria-label="Cancel action"
                className="rounded-lg bg-[var(--bg-surface-elevated)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmAction(true)}
              title={isOwner ? "Delete circle" : "Leave circle"}
              aria-label={isOwner ? "Delete circle" : "Leave circle"}
              className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-red-500/15 hover:text-red-300"
            >
              {isOwner ? (
                <Trash2 className="h-4 w-4" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Flat Invite Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div>
            <span className="block text-[11px] text-[var(--text-muted)]">
              Invite code
            </span>
            <span className="font-mono text-sm font-semibold tracking-widest text-[var(--accent-hover)]">
              {circle.inviteCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCopy(`code-${circle.id}`, circle.inviteCode)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--bg-canvas)]"
            >
              {copiedKey === `code-${circle.id}` ? (
                <Check className="h-3 w-3 text-[var(--accent-hover)]" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>Code</span>
            </button>
            <button
              type="button"
              onClick={() => onCopy(`link-${circle.id}`, inviteUrl)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--bg-canvas)]"
            >
              {copiedKey === `link-${circle.id}` ? (
                <Check className="h-3 w-3 text-[var(--accent-hover)]" />
              ) : (
                <Link2 className="h-3 w-3" />
              )}
              <span>Link</span>
            </button>
          </div>
        </div>

        {/* Inline Members Row */}
        <div className="flex flex-wrap gap-x-4 gap-y-2.5 pt-4">
          {circle.members.map((m) => (
            <span
              key={m.userId}
              className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary)]/18 text-[10px] font-semibold text-[var(--accent-hover)]">
                {m.displayName[0]?.toUpperCase() || "S"}
              </span>
              <span>{m.displayName}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 pt-3">
        <span className="text-xs text-[var(--text-muted)]">
          Live status ready
        </span>
        <Link
          href={`/dashboard?circle=${circle.id}`}
          className="inline-flex items-center justify-center rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Study in Circle
        </Link>
      </div>
    </div>
  );
}
