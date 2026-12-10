"use client";

import { formatHumanDuration } from "@/lib/time";
import type { AnalyticsSummary } from "@/lib/analytics";

interface AnalyticsKpiGridProps {
  analytics: AnalyticsSummary;
}

export function AnalyticsKpiGrid({ analytics }: AnalyticsKpiGridProps) {
  const sessionWord = analytics.sessionCount === 1 ? "session" : "sessions";
  const longestStreakWord = analytics.longestStreakDays === 1 ? "day" : "days";

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <div className="rounded-2xl bg-[var(--bg-surface)] p-4 sm:rounded-3xl sm:p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Total Focus Time
        </span>
        <div className="mt-1.5 font-mono text-2xl font-semibold text-[var(--accent-hover)] tabular-nums sm:mt-2 sm:text-3xl">
          {formatHumanDuration(analytics.totalFocusMs)}
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)] sm:mt-1.5 sm:text-xs">
          {analytics.focusEfficiencyPct}% presence across{" "}
          {analytics.sessionCount} {sessionWord}
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--bg-surface)] p-4 sm:rounded-3xl sm:p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Study Streaks
        </span>
        <div className="mt-1.5 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums sm:mt-2 sm:text-3xl">
          {analytics.currentStreakDays}d
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)] sm:mt-1.5 sm:text-xs">
          Longest streak: {analytics.longestStreakDays} {longestStreakWord}
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--bg-surface)] p-4 sm:rounded-3xl sm:p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Average Session
        </span>
        <div className="mt-1.5 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums sm:mt-2 sm:text-3xl">
          {formatHumanDuration(analytics.avgSessionMs)}
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)] sm:mt-1.5 sm:text-xs">
          Longest: {formatHumanDuration(analytics.longestSessionMs)}
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--bg-surface)] p-4 sm:rounded-3xl sm:p-6">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          Peak Rhythm
        </span>
        <div className="mt-1.5 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums sm:mt-2 sm:text-3xl">
          {analytics.bestWeekday && analytics.bestWeekday.focusMinutes > 0
            ? analytics.bestWeekday.day
            : "—"}
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)] sm:mt-1.5 sm:text-xs">
          {analytics.peakHour && analytics.peakHour.focusMinutes > 0
            ? `Best hour: ${analytics.peakHour.label}`
            : "Record sessions to reveal peak"}
        </p>
      </div>
    </div>
  );
}
