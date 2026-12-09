"use client";

import type { Circle } from "@/types/study";

interface FriendOption {
  userId: string;
  displayName: string;
}

interface AnalyticsHeaderProps {
  scopeKey: string;
  rangeDays: 7 | 30 | null;
  dayStartHour: number;
  circles: Circle[];
  friends: FriendOption[];
  onChangeScope: (next: string) => void;
  onChangeRange: (next: 7 | 30 | null) => void;
  onChangeDayStartHour: (hour: number) => void;
}

const DAY_START_OPTIONS = [
  { label: "12 AM", value: 0 },
  { label: "2 AM", value: 2 },
  { label: "4 AM", value: 4 },
  { label: "5 AM", value: 5 },
  { label: "6 AM", value: 6 },
];

export function AnalyticsHeader({
  scopeKey,
  rangeDays,
  dayStartHour,
  circles,
  friends,
  onChangeScope,
  onChangeRange,
  onChangeDayStartHour,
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

        <div className="flex h-9 items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3.5">
          <label
            htmlFor="analytics-day-start"
            className="text-[var(--text-muted)]"
          >
            Day starts
          </label>
          <select
            id="analytics-day-start"
            value={dayStartHour}
            onChange={(e) => onChangeDayStartHour(Number(e.target.value))}
            className="cursor-pointer bg-transparent font-medium text-[var(--text-primary)] focus:outline-none"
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
