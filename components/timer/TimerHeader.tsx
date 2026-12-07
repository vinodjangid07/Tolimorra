"use client";

import { RefreshCw } from "lucide-react";
import type { SyncState } from "@/types/study";

const DAY_START_OPTIONS = [
  { value: 0, label: "12:00 AM" },
  { value: 1, label: "1:00 AM" },
  { value: 2, label: "2:00 AM" },
  { value: 3, label: "3:00 AM" },
  { value: 4, label: "4:00 AM" },
  { value: 5, label: "5:00 AM" },
  { value: 6, label: "6:00 AM" },
];

interface TimerHeaderProps {
  isAuthenticated: boolean;
  syncState: SyncState;
  pendingCount: number;
  dayStartHour: number;
  onOpenInspector: () => void;
  onTriggerSync: () => void;
  onDayStartChange: (hour: number) => void;
}

export function TimerHeader({
  isAuthenticated,
  syncState,
  pendingCount,
  dayStartHour,
  onOpenInspector,
  onTriggerSync,
  onDayStartChange,
}: TimerHeaderProps) {
  const syncStatusLabel = (() => {
    switch (syncState) {
      case "local-only":
        return "Local only";
      case "syncing":
        return "Syncing...";
      case "synced":
        return pendingCount > 0 ? `${pendingCount} pending` : "Cloud synced";
      case "offline":
        return `Offline · ${pendingCount} queued`;
      case "schema-missing":
        return "Database setup pending";
      case "error":
        return "Sync paused";
      default:
        return pendingCount > 0 ? `${pendingCount} pending` : "Ready";
    }
  })();

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Focus Dashboard
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Stored locally in your browser first. Camera never leaves your device.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
        <div className="flex h-9 items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3.5">
          <button
            type="button"
            onClick={onOpenInspector}
            title="Inspect synced JSON payload"
            className="text-[var(--text-primary)] transition-colors hover:text-[var(--accent-hover)]"
          >
            {syncStatusLabel}
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={onTriggerSync}
              disabled={syncState === "syncing"}
              aria-label="Sync now"
              title="Sync sessions with Supabase"
              className="text-[var(--accent-hover)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  syncState === "syncing" ? "animate-spin" : ""
                }`}
              />
            </button>
          )}
        </div>

        <div className="flex h-9 items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3.5">
          <label htmlFor="day-start-select">Day rollover</label>
          <select
            id="day-start-select"
            value={dayStartHour}
            onChange={(e) => onDayStartChange(Number(e.target.value))}
            className="cursor-pointer bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none"
          >
            {DAY_START_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-[var(--bg-surface)]"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
