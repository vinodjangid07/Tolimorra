"use client";

import type { Circle } from "@/types/study";

interface FriendOption {
  userId: string;
  displayName: string;
}

interface AnalyticsHeaderProps {
  scopeKey: string;
  rangeDays: 7 | 30 | null;
  circles: Circle[];
  friends: FriendOption[];
  onChangeScope: (next: string) => void;
  onChangeRange: (next: 7 | 30 | null) => void;
}

export function AnalyticsHeader({
  scopeKey,
  rangeDays,
  circles,
  friends,
  onChangeScope,
  onChangeRange,
}: AnalyticsHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Focus rhythm, streaks, and simultaneous Together Time.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <div className="flex h-9 items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3.5">
          <label htmlFor="analytics-scope" className="text-[var(--text-muted)]">
            Filter
          </label>
          <select
            id="analytics-scope"
            value={scopeKey}
            onChange={(e) => onChangeScope(e.target.value)}
            className="cursor-pointer bg-transparent font-medium text-[var(--text-primary)] focus:outline-none"
          >
            <option value="all" className="bg-[var(--bg-surface)]">
              All Sessions
            </option>
            <option value="solo" className="bg-[var(--bg-surface)]">
              Solo Only
            </option>
            {circles.length > 0 && (
              <optgroup label="Circles" className="bg-[var(--bg-surface)]">
                {circles.map((c) => (
                  <option
                    key={c.id}
                    value={`circle:${c.id}`}
                    className="bg-[var(--bg-surface)]"
                  >
                    Circle: {c.name}
                  </option>
                ))}
              </optgroup>
            )}
            {friends.length > 0 && (
              <optgroup label="Friends" className="bg-[var(--bg-surface)]">
                {friends.map((f) => (
                  <option
                    key={f.userId}
                    value={`friend:${f.userId}`}
                    className="bg-[var(--bg-surface)]"
                  >
                    Friend: {f.displayName}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div className="inline-flex h-9 items-center rounded-xl bg-[var(--bg-surface)] p-1">
          {[
            { label: "7D", value: 7 as const },
            { label: "30D", value: 30 as const },
            { label: "All", value: null },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onChangeRange(opt.value)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                rangeDays === opt.value
                  ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
