"use client";

import { formatHumanDuration } from "@/lib/time";
import type { AnalyticsSummary } from "@/lib/analytics";

interface AnalyticsKpiGridProps {
  analytics: AnalyticsSummary;
}

export function AnalyticsKpiGrid({ analytics }: AnalyticsKpiGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-3xl bg-[var(--bg-surface)] p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Total Focus Time
        </span>
        <div className="mt-2 font-mono text-3xl font-semibold text-[var(--accent-hover)] tabular-nums">
          {formatHumanDuration(analytics.totalFocusMs)}
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          {analytics.focusEfficiencyPct}% presence across{" "}
          {analytics.sessionCount} sessions
        </p>
      </div>

      <div className="rounded-3xl bg-[var(--bg-surface)] p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Study Streaks
        </span>
        <div className="mt-2 font-mono text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
          {analytics.currentStreakDays}d
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          Longest streak: {analytics.longestStreakDays} days
        </p>
      </div>

      <div className="rounded-3xl bg-[var(--bg-surface)] p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Session Length
        </span>
        <div className="mt-2 font-mono text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
          {formatHumanDuration(analytics.avgSessionMs)}
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          Average · Longest {formatHumanDuration(analytics.longestSessionMs)}
        </p>
      </div>

      <div className="rounded-3xl bg-[var(--bg-surface)] p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Peak Rhythm
        </span>
        <div className="mt-2 font-mono text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
          {analytics.bestWeekday && analytics.bestWeekday.focusMinutes > 0
            ? analytics.bestWeekday.day
            : "—"}
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          {analytics.peakHour && analytics.peakHour.focusMinutes > 0
            ? `Best hour: ${analytics.peakHour.label}`
            : "Record sessions to reveal peak"}
        </p>
      </div>
    </div>
  );
}
