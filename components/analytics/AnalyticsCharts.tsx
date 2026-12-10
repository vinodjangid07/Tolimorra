"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyPoint, HourlyPoint, WeekdayPoint } from "@/lib/analytics";

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
}

function formatChartMinutes(minutes: number): string {
  if (minutes <= 0) return "0m";
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))}s`;
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return minutes < 10 && minutes % 1 !== 0
    ? `${minutes.toFixed(1)}m`
    : `${Math.round(minutes)}m`;
}

function formatAxisTick(minutes: number): string {
  if (minutes <= 0) return "0";
  if (minutes < 1) return `${Math.round(minutes * 60)}s`;
  if (minutes >= 60) return `${Number((minutes / 60).toFixed(1))}h`;
  return `${Number(minutes.toFixed(1))}m`;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs">
      <p className="font-medium text-[var(--text-primary)]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name}-${idx}`}
            className="flex items-center justify-between gap-4 font-mono"
          >
            <span className="text-[var(--text-muted)]">{entry.name}</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {formatChartMinutes(entry.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DailyAndHourlyCharts({
  dailySeries,
  hourlySeries,
  dayStartHour,
}: {
  dailySeries: DailyPoint[];
  hourlySeries: HourlyPoint[];
  dayStartHour: number;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section
        aria-label="Daily Focus Time"
        className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-7"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Daily Focus &amp; Together Time
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Focus duration per study day (rollover at{" "}
              {dayStartHour === 0 ? "12 AM" : `${dayStartHour} AM`})
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#5e8c7a]" />
              Focus
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#d4a373]" />
              Together
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dailySeries}
              margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#2c3332"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke="#949e9a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#949e9a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatAxisTick}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "rgba(94, 140, 122, 0.08)" }}
              />
              <Bar
                dataKey="focusMinutes"
                name="Focus"
                fill="#5e8c7a"
                maxBarSize={36}
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="togetherMinutes"
                name="Together"
                fill="#d4a373"
                maxBarSize={36}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section
        aria-label="Peak Focus Hours"
        className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-5"
      >
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Peak Focus Hours
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Distribution across the 24-hour clock
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={hourlySeries}
              margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#2c3332"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke="#949e9a"
                fontSize={11}
                interval={3}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#949e9a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatAxisTick}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "rgba(94, 140, 122, 0.08)" }}
              />
              <Bar
                dataKey="focusMinutes"
                name="Focus"
                fill="#7aa896"
                maxBarSize={24}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export function WeekdayBarChart({
  weekdaySeries,
}: {
  weekdaySeries: WeekdayPoint[];
}) {
  return (
    <section
      aria-label="Best Weekdays"
      className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-6"
    >
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Focus by Weekday
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Cumulative focus across Monday through Sunday
        </p>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weekdaySeries}
            margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#2c3332"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              stroke="#949e9a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#949e9a"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisTick}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ fill: "rgba(94, 140, 122, 0.08)" }}
            />
            <Bar
              dataKey="focusMinutes"
              name="Focus"
              fill="#5e8c7a"
              maxBarSize={36}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
