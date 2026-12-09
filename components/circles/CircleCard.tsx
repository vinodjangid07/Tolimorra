"use client";

import Link from "next/link";
import { ArrowRight, Check, Copy, Link2, LogOut, Trash2 } from "lucide-react";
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
  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/dashboard/circles?code=${circle.inviteCode}`
      : `/dashboard/circles?code=${circle.inviteCode}`;

  return (
    <div className="flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {circle.name}
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
              {circle.members.length} / {circle.maxMembers} members
            </p>
          </div>

          <button
            type="button"
            onClick={() => onLeaveOrDelete(circle)}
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
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--bg-canvas)] p-3">
          <span className="px-2 font-mono text-sm font-semibold tracking-widest text-[var(--accent-hover)]">
            {circle.inviteCode}
          </span>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCopy(`code-${circle.id}`, circle.inviteCode)}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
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
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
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

        <div className="mt-4 flex flex-wrap gap-2">
          {circle.members.map((m) => (
            <span
              key={m.userId}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] py-1 pr-3 pl-1.5 text-xs text-[var(--text-muted)]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-[10px] font-semibold text-[var(--accent-hover)]">
                {m.displayName[0]?.toUpperCase() || "S"}
              </span>
              <span className="text-[var(--text-primary)]">{m.displayName}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <Link
          href={`/dashboard?circle=${circle.id}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          <span>Study in this Circle</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
