"use client";

import { memo, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { formatHumanDuration } from "@/lib/time";
import type { StudySession } from "@/types/study";

interface SessionHistoryPanelProps {
  sessions: StudySession[];
  isLoaded: boolean;
  isRunning: boolean;
  isCompact?: boolean;
  todayFocusMs: number;
  todayCount: number;
  totalFocusMs: number;
  onSaveEdit: (
    session: StudySession,
    nextLabel: string,
    nextFocusSeconds: number
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const SessionHistoryPanel = memo(function SessionHistoryPanel({
  sessions,
  isLoaded,
  isRunning,
  isCompact = false,
  todayFocusMs,
  todayCount,
  totalFocusMs,
  onSaveEdit,
  onDelete,
}: SessionHistoryPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startEditing = (session: StudySession) => {
    setConfirmDeleteId(null);
    setEditingId(session.id);
    setEditingLabel(session.label);
  };

  const handleSave = async (session: StudySession) => {
    await onSaveEdit(
      session,
      editingLabel,
      Math.round(session.focusDurationMs / 1000)
    );
    setEditingId(null);
  };

  const momentumGrid = (
    <div className="grid grid-cols-3 divide-x divide-[var(--border-muted)]/50">
      <div className="pr-4">
        <span className="block text-xs text-[var(--text-muted)]">Today</span>
        <span
          className={`mt-1.5 block font-mono font-semibold text-[var(--accent-hover)] tabular-nums ${
            isCompact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          }`}
        >
          {formatHumanDuration(todayFocusMs)}
        </span>
      </div>

      <div className="px-4">
        <span className="block text-xs text-[var(--text-muted)]">Sessions</span>
        <span
          className={`mt-1.5 block font-mono font-semibold text-[var(--text-primary)] tabular-nums ${
            isCompact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          }`}
        >
          {todayCount}
        </span>
      </div>

      <div className="pl-4">
        <span className="block text-xs text-[var(--text-muted)]">All-time</span>
        <span
          className={`mt-1.5 block font-mono font-semibold text-[var(--text-primary)] tabular-nums ${
            isCompact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          }`}
        >
          {formatHumanDuration(totalFocusMs)}
        </span>
      </div>
    </div>
  );

  const sessionsHeader = (
    <div
      className={`flex shrink-0 items-center justify-between px-6 pb-3.5 sm:px-7 ${
        isCompact ? "pt-4" : "pt-6"
      }`}
    >
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        Recent Sessions
      </h2>
      <span className="font-mono text-xs text-[var(--text-muted)]">
        {sessions.length} total
      </span>
    </div>
  );

  const sessionsBody = !isLoaded ? (
    <div className="flex flex-1 items-center justify-center px-6 py-10 text-xs text-[var(--text-muted)]">
      Loading sessions...
    </div>
  ) : sessions.length === 0 ? (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <p className="text-sm text-[var(--text-primary)]">
        No sessions recorded yet
      </p>
      <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
        Start a focus timer on the left. Sessions save offline in your browser
        first.
      </p>
    </div>
  ) : (
    <ul className="max-h-[360px] min-h-[140px] flex-1 divide-y divide-[var(--border-muted)]/45 overflow-y-auto lg:max-h-none">
      {sessions.map((session) => {
        const isEditing = editingId === session.id;

        return (
          <li
            key={session.id}
            className="px-6 py-3.5 transition-colors hover:bg-[var(--bg-surface-elevated)]/40 sm:px-7"
          >
            {isEditing ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={editingLabel}
                  onChange={(e) => setEditingLabel(e.target.value)}
                  placeholder="Session objective"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleSave(session);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-2 focus:outline-[var(--accent-primary)]"
                />

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handleSave(session)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--bg-canvas)] hover:bg-[var(--accent-hover)]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {session.label || "Untitled Focus Session"}
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                      {session.synced ? "Synced" : "Local"}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {new Date(session.startTime).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" · "}
                    <span className="font-mono text-[var(--accent-hover)]">
                      {formatHumanDuration(session.focusDurationMs)}
                    </span>
                    {" focus"}
                    {Math.round(session.awayDurationMs / 1000) > 0 && (
                      <>
                        {" · "}
                        <span className="font-mono">
                          {formatHumanDuration(session.awayDurationMs)}
                        </span>
                        {" away"}
                      </>
                    )}
                  </p>
                </div>

                {confirmDeleteId === session.id ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        void onDelete(session.id);
                      }}
                      className="rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      aria-label="Cancel delete"
                      className="rounded-lg bg-[var(--bg-surface-elevated)] p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditing(session)}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                      aria-label="Edit session"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(session.id)}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-rose-300"
                      aria-label="Delete session"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  const dimmingClass = `transition-opacity duration-500 ${
    isRunning ? "opacity-60 hover:opacity-100" : "opacity-100"
  }`;

  if (isCompact) {
    return (
      <section
        aria-label="Study Activity"
        className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl bg-[var(--bg-surface)] ${dimmingClass}`}
      >
        <div className="shrink-0 px-6 py-4.5 sm:px-7">
          <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            Study Momentum
          </h2>
          {momentumGrid}
        </div>

        <div className="flex min-h-0 flex-1 flex-col border-t border-[var(--border-muted)]/50">
          {sessionsHeader}
          {sessionsBody}
        </div>
      </section>
    );
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col gap-5 ${dimmingClass}`}>
      <section
        aria-label="Focus Summary"
        className="shrink-0 rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
      >
        <h2 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
          Study Momentum
        </h2>
        {momentumGrid}
      </section>

      <section
        aria-label="Session History"
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl bg-[var(--bg-surface)]"
      >
        {sessionsHeader}
        {sessionsBody}
      </section>
    </div>
  );
});
