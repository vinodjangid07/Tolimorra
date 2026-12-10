"use client";

import { RefreshCw } from "lucide-react";
import type { SyncState } from "@/types/study";

interface TimerHeaderProps {
  isAuthenticated: boolean;
  syncState: SyncState;
  pendingCount: number;
  onOpenInspector: () => void;
  onTriggerSync: () => void;
}

export function TimerHeader({
  isAuthenticated,
  syncState,
  pendingCount,
  onOpenInspector,
  onTriggerSync,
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
      </div>
    </div>
  );
}
