"use client";

import { memo, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { formatHumanDuration } from "@/lib/time";
import type { StudySession } from "@/types/study";

interface SessionHistoryPanelProps {
  sessions: StudySession[];
  isLoaded: boolean;
  isRunning: boolean;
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
  todayFocusMs,
  todayCount,
  totalFocusMs,
  onSaveEdit,
  onDelete,
}: SessionHistoryPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [editingFocusSeconds, setEditingFocusSeconds] = useState<number>(0);

  const startEditing = (session: StudySession) => {
    setEditingId(session.id);
    setEditingLabel(session.label);
    setEditingFocusSeconds(Math.round(session.focusDurationMs / 1000));
  };

  const handleSave = async (session: StudySession) => {
    await onSaveEdit(session, editingLabel, editingFocusSeconds);
    setEditingId(null);
  };

  return (
    <div
      className={`flex flex-col gap-6 lg:col-span-5 transition-opacity duration-500 ${
        isRunning ? "opacity-55 hover:opacity-100" : "opacity-100"
      }`}
    >
      {/* Bento Box 1: Focus Momentum Summary */}
      <section
        aria-label="Focus Summary"
        className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
      >
        <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Study Momentum
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <span className="block text-[11px] text-[var(--text-muted)]">
              Today
            </span>
            <span className="mt-1.5 block font-mono text-xl font-semibold text-[var(--accent-hover)] tabular-nums">
              {formatHumanDuration(todayFocusMs)}
            </span>
          </div>

          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <span className="block text-[11px] text-[var(--text-muted)]">
              Sessions
            </span>
            <span className="mt-1.5 block font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {todayCount}
            </span>
          </div>

          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <span className="block text-[11px] text-[var(--text-muted)]">
              All-time
            </span>
            <span className="mt-1.5 block font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {formatHumanDuration(totalFocusMs)}
            </span>
          </div>
        </div>
      </section>

      {/* Bento Box 2: Recent Sessions Log */}
      <section
        aria-label="Session History"
        className="flex flex-1 flex-col rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Recent Sessions
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {sessions.length} total
          </span>
        </div>

        {!isLoaded ? (
          <div className="flex flex-1 items-center justify-center py-10 text-xs text-[var(--text-muted)]">
            Loading sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <p className="text-sm text-[var(--text-primary)]">
              No sessions recorded yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
              Start a focus timer on the left. Sessions save offline in your
              browser first.
            </p>
          </div>
        ) : (
          <ul className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
            {sessions.map((session) => {
              const isEditing = editingId === session.id;
              const totalSeconds = Math.max(
                0,
                Math.round(session.sessionDurationMs / 1000)
              );

              return (
                <li
                  key={session.id}
                  className="rounded-2xl bg-[var(--bg-canvas)] px-4 py-3.5"
                >
                  {isEditing ? (
                    <div className="space-y-3">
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
                          className="w-full max-w-[200px] rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-2 focus:outline-[var(--accent-primary)]"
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
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {totalSeconds > 0 && (
                        <div className="rounded-xl bg-[var(--bg-surface)] p-3">
                          <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span>Adjust Focus</span>
                            <span className="font-mono text-[var(--text-primary)]">
                              {formatHumanDuration(editingFocusSeconds * 1000)}{" "}
                              focus ·{" "}
                              {formatHumanDuration(
                                Math.max(
                                  0,
                                  totalSeconds - editingFocusSeconds
                                ) * 1000
                              )}{" "}
                              away
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={totalSeconds}
                            value={editingFocusSeconds}
                            onChange={(e) =>
                              setEditingFocusSeconds(Number(e.target.value))
                            }
                            className="w-full cursor-pointer accent-[var(--accent-primary)]"
                          />
                        </div>
                      )}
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
                          {" focus · "}
                          <span className="font-mono">
                            {formatHumanDuration(session.awayDurationMs)}
                          </span>
                          {" away"}
                        </p>
                      </div>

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
                          onClick={() => void onDelete(session.id)}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-red-500/15 hover:text-red-300"
                          aria-label="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
});
