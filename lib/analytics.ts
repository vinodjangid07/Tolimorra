import { createClient } from "@/utils/supabase/client";
import type { Circle, PresenceSegment, StudySession } from "@/types/study";

export interface TimeInterval {
  start: number;
  end: number;
}

export interface BuddySummary {
  userId: string;
  displayName: string;
  togetherMs: number;
}

export interface DailyPoint {
  dateKey: string;
  label: string;
  focusMinutes: number;
  awayMinutes: number;
  togetherMinutes: number;
}

export interface HourlyPoint {
  hour: number;
  label: string;
  focusMinutes: number;
}

export interface WeekdayPoint {
  day: string;
  focusMinutes: number;
}

export interface AnalyticsSummary {
  totalFocusMs: number;
  totalSessionMs: number;
  totalAwayMs: number;
  totalTogetherMs: number;
  focusEfficiencyPct: number;
  sessionCount: number;
  avgSessionMs: number;
  longestSessionMs: number;
  currentStreakDays: number;
  longestStreakDays: number;
  bestWeekday: WeekdayPoint | null;
  peakHour: HourlyPoint | null;
  dailySeries: DailyPoint[];
  hourlySeries: HourlyPoint[];
  weekdaySeries: WeekdayPoint[];
  buddiesLeaderboard: BuddySummary[];
}

export interface RemoteCircleSession {
  id: string;
  userId: string;
  circleId: string;
  startTime: number;
  endTime: number;
  segments: PresenceSegment[];
}

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon -> Sun

export function getStudyDayKey(timestampMs: number, dayStartHour: number): string {
  const shifted = new Date(timestampMs - dayStartHour * 3600_000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, "0");
  const d = String(shifted.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDay(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatHourLabel(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return "12 PM";
  return `${hour - 12} PM`;
}

export function extractPresentIntervals(sessions: Pick<StudySession, "startTime" | "focusDurationMs" | "segments">[]): TimeInterval[] {
  const raw: TimeInterval[] = [];

  for (const s of sessions) {
    if (s.segments.length > 0) {
      for (const seg of s.segments) {
        if (seg.status === "present" && seg.endTime !== null && seg.endTime > seg.startTime) {
          raw.push({ start: seg.startTime, end: seg.endTime });
        }
      }
    } else if (s.focusDurationMs > 0) {
      raw.push({ start: s.startTime, end: s.startTime + s.focusDurationMs });
    }
  }

  raw.sort((a, b) => a.start - b.start);

  // Merge any overlapping intervals from the same user
  const merged: TimeInterval[] = [];
  for (const iv of raw) {
    const last = merged[merged.length - 1];
    if (last && iv.start <= last.end) {
      last.end = Math.max(last.end, iv.end);
    } else {
      merged.push({ ...iv });
    }
  }
  return merged;
}

export function computeIntervalOverlapMs(
  aList: TimeInterval[],
  bList: TimeInterval[]
): number {
  let i = 0;
  let j = 0;
  let total = 0;

  while (i < aList.length && j < bList.length) {
    const a = aList[i];
    const b = bList[j];
    const overlapStart = Math.max(a.start, b.start);
    const overlapEnd = Math.min(a.end, b.end);

    if (overlapEnd > overlapStart) {
      total += overlapEnd - overlapStart;
    }

    if (a.end < b.end) {
      i += 1;
    } else {
      j += 1;
    }
  }

  return total;
}

export function intersectIntervalLists(
  aList: TimeInterval[],
  bList: TimeInterval[]
): TimeInterval[] {
  let i = 0;
  let j = 0;
  const out: TimeInterval[] = [];

  while (i < aList.length && j < bList.length) {
    const a = aList[i];
    const b = bList[j];
    const start = Math.max(a.start, b.start);
    const end = Math.min(a.end, b.end);
    if (end > start) {
      out.push({ start, end });
    }
    if (a.end < b.end) i += 1;
    else j += 1;
  }

  return out;
}

function mergeIntervals(intervals: TimeInterval[]): TimeInterval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged: TimeInterval[] = [{ ...sorted[0] }];
  for (let idx = 1; idx < sorted.length; idx += 1) {
    const curr = sorted[idx];
    const last = merged[merged.length - 1];
    if (curr.start <= last.end) {
      last.end = Math.max(last.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

function computeStreaks(dayKeys: Set<string>, nowMs: number, dayStartHour: number) {
  if (dayKeys.size === 0) {
    return { currentStreakDays: 0, longestStreakDays: 0 };
  }

  const sortedDays = [...dayKeys].sort();
  let longest = 1;
  let run = 1;

  for (let i = 1; i < sortedDays.length; i += 1) {
    const prev = new Date(`${sortedDays[i - 1]}T12:00:00`);
    const curr = new Date(`${sortedDays[i]}T12:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }

  // Current streak counts backward from today (or yesterday if today hasn't started yet)
  const todayKey = getStudyDayKey(nowMs, dayStartHour);
  const yesterdayKey = getStudyDayKey(nowMs - 86_400_000, dayStartHour);

  let anchorKey: string | null = null;
  if (dayKeys.has(todayKey)) anchorKey = todayKey;
  else if (dayKeys.has(yesterdayKey)) anchorKey = yesterdayKey;

  let current = 0;
  if (anchorKey) {
    let cursor = new Date(`${anchorKey}T12:00:00`);
    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      const key = `${y}-${m}-${d}`;
      if (!dayKeys.has(key)) break;
      current += 1;
      cursor = new Date(cursor.getTime() - 86_400_000);
    }
  }

  return { currentStreakDays: current, longestStreakDays: longest };
}

export async function fetchCircleBuddySessions(
  myUserId: string,
  circleIds: string[]
): Promise<RemoteCircleSession[]> {
  if (circleIds.length === 0) return [];
  const supabase = createClient();

  const { data, error } = await supabase
    .from("study_sessions")
    .select("id, user_id, circle_id, start_time, end_time, presence_segments(*)")
    .in("circle_id", circleIds)
    .neq("user_id", myUserId)
    .is("deleted_at", null);

  if (error || !data) return [];

  interface RawRow {
    id: string;
    user_id: string;
    circle_id: string | null;
    start_time: string;
    end_time: string;
    presence_segments?: {
      id: string;
      status: "present" | "away";
      start_time: string;
      end_time: string;
    }[];
  }

  return (data as unknown as RawRow[])
    .filter((r) => r.circle_id !== null)
    .map((r) => ({
      id: r.id,
      userId: r.user_id,
      circleId: r.circle_id as string,
      startTime: new Date(r.start_time).getTime(),
      endTime: new Date(r.end_time).getTime(),
      segments: (r.presence_segments ?? []).map((seg) => ({
        id: seg.id,
        status: seg.status,
        startTime: new Date(seg.start_time).getTime(),
        endTime: new Date(seg.end_time).getTime(),
      })),
    }));
}

export type AnalyticsScope =
  | { type: "all" }
  | { type: "solo" }
  | { type: "circle"; circleId: string }
  | { type: "friend"; friendId: string };

export function computeAnalytics({
  mySessions,
  buddySessions,
  circles,
  scope,
  rangeDays,
  dayStartHour,
  nowMs,
}: {
  mySessions: StudySession[];
  buddySessions: RemoteCircleSession[];
  circles: Circle[];
  scope: AnalyticsScope;
  rangeDays: 7 | 30 | null;
  dayStartHour: number;
  nowMs: number;
}): AnalyticsSummary {
  const cutoffMs =
    rangeDays !== null ? nowMs - rangeDays * 86_400_000 : -Infinity;

  // Map friendId -> displayName from circles
  const friendNames = new Map<string, string>();
  for (const c of circles) {
    for (const m of c.members) {
      if (!friendNames.has(m.userId)) {
        friendNames.set(m.userId, m.displayName);
      }
    }
  }

  // Filter by scope across all time first so streaks aren't clamped by 7D/30D chart range
  const scopeSessions = mySessions.filter((s) => {
    if (s.deletedAt != null) return false;
    if (scope.type === "all") return true;
    if (scope.type === "solo") return s.mode === "solo";
    if (scope.type === "circle") return s.circleId === scope.circleId;
    if (scope.type === "friend") {
      return (
        s.mode === "circle" &&
        s.circleId !== null &&
        circles.some(
          (c) =>
            c.id === s.circleId &&
            c.members.some((m) => m.userId === scope.friendId)
        )
      );
    }
    return true;
  });

  const streakDays = new Set<string>();
  for (const s of scopeSessions) {
    if (s.focusDurationMs > 0) {
      streakDays.add(getStudyDayKey(s.startTime, dayStartHour));
    }
  }

  const filteredSessions = scopeSessions.filter(
    (s) => s.startTime >= cutoffMs
  );

  let totalFocusMs = 0;
  let totalSessionMs = 0;
  let totalAwayMs = 0;
  let longestSessionMs = 0;

  const dailyFocusMap = new Map<string, number>();
  const dailyAwayMap = new Map<string, number>();
  const dailyTogetherMap = new Map<string, number>();
  const hourlyMs = new Array<number>(24).fill(0);
  const weekdayMs = new Array<number>(7).fill(0);

  for (const s of filteredSessions) {
    totalFocusMs += s.focusDurationMs;
    totalSessionMs += s.sessionDurationMs;
    totalAwayMs += s.awayDurationMs;
    if (s.focusDurationMs > longestSessionMs) {
      longestSessionMs = s.focusDurationMs;
    }

    const dayKey = getStudyDayKey(s.startTime, dayStartHour);

    dailyFocusMap.set(dayKey, (dailyFocusMap.get(dayKey) ?? 0) + s.focusDurationMs);
    dailyAwayMap.set(dayKey, (dailyAwayMap.get(dayKey) ?? 0) + s.awayDurationMs);

    const [yy, mm, dd] = dayKey.split("-").map(Number);
    const weekdayIdx = new Date(yy, mm - 1, dd).getDay();
    weekdayMs[weekdayIdx] += s.focusDurationMs;

    // Distribute present intervals across exact clock hours
    const presentIvs = extractPresentIntervals([s]);
    for (const iv of presentIvs) {
      let cursor = iv.start;
      while (cursor < iv.end) {
        const dt = new Date(cursor);
        const nextHour = new Date(dt);
        nextHour.setMinutes(0, 0, 0);
        nextHour.setHours(dt.getHours() + 1);
        const sliceEnd = Math.min(iv.end, nextHour.getTime());
        hourlyMs[dt.getHours()] += sliceEnd - cursor;
        cursor = sliceEnd;
      }
    }
  }

  // Compute Together Time per circle & per buddy
  const rangedBuddySessions = buddySessions.filter(
    (b) => b.startTime >= cutoffMs
  );
  const buddiesTogetherMs = new Map<string, number>();
  const allTogetherIntervals: TimeInterval[] = [];

  if (scope.type !== "solo") {
    const relevantCircles =
      scope.type === "circle" ? [scope.circleId] : circles.map((c) => c.id);

    for (const cid of relevantCircles) {
      const myCircleIvs = extractPresentIntervals(
        filteredSessions.filter((s) => s.circleId === cid)
      );
      if (myCircleIvs.length === 0) continue;

      const circleBuddies = rangedBuddySessions.filter((b) => {
        if (b.circleId !== cid) return false;
        if (scope.type === "friend") return b.userId === scope.friendId;
        return true;
      });

      const byBuddy = new Map<string, RemoteCircleSession[]>();
      for (const bs of circleBuddies) {
        const arr = byBuddy.get(bs.userId) ?? [];
        arr.push(bs);
        byBuddy.set(bs.userId, arr);
      }

      for (const [buddyId, bSessions] of byBuddy.entries()) {
        const buddyIvs = extractPresentIntervals(
          bSessions.map((b) => ({
            startTime: b.startTime,
            focusDurationMs: b.endTime - b.startTime,
            segments: b.segments,
          }))
        );

        const overlaps = intersectIntervalLists(myCircleIvs, buddyIvs);
        const overlapSum = overlaps.reduce((acc, o) => acc + (o.end - o.start), 0);

        if (overlapSum > 0) {
          buddiesTogetherMs.set(
            buddyId,
            (buddiesTogetherMs.get(buddyId) ?? 0) + overlapSum
          );
          allTogetherIntervals.push(...overlaps);
        }
      }
    }
  }

  // Merge simultaneous intervals across multiple buddies so totalTogetherMs isn't double-counted
  const mergedTogether = mergeIntervals(allTogetherIntervals);
  let totalTogetherMs = 0;
  for (const iv of mergedTogether) {
    totalTogetherMs += iv.end - iv.start;
    const key = getStudyDayKey(iv.start, dayStartHour);
    dailyTogetherMap.set(
      key,
      (dailyTogetherMap.get(key) ?? 0) + (iv.end - iv.start)
    );
  }

  // Build daily series
  const allDayKeys = new Set([
    ...dailyFocusMap.keys(),
    ...dailyAwayMap.keys(),
    ...dailyTogetherMap.keys(),
  ]);

  if (rangeDays !== null) {
    for (let d = 0; d < rangeDays; d += 1) {
      allDayKeys.add(getStudyDayKey(nowMs - d * 86_400_000, dayStartHour));
    }
  }

  const toMinutes = (ms: number) => Math.round((ms / 60_000) * 100) / 100;

  const dailySeries: DailyPoint[] = [...allDayKeys]
    .sort()
    .map((dateKey) => ({
      dateKey,
      label: formatShortDay(dateKey),
      focusMinutes: toMinutes(dailyFocusMap.get(dateKey) ?? 0),
      awayMinutes: toMinutes(dailyAwayMap.get(dateKey) ?? 0),
      togetherMinutes: toMinutes(dailyTogetherMap.get(dateKey) ?? 0),
    }));

  const hourlySeries: HourlyPoint[] = hourlyMs.map((ms, hour) => ({
    hour,
    label: formatHourLabel(hour),
    focusMinutes: toMinutes(ms),
  }));

  const weekdaySeries: WeekdayPoint[] = WEEKDAY_ORDER.map((idx) => ({
    day: WEEKDAY_NAMES[idx],
    focusMinutes: toMinutes(weekdayMs[idx]),
  }));

  const bestWeekday =
    weekdaySeries.reduce<WeekdayPoint | null>(
      (best, cur) =>
        cur.focusMinutes > (best?.focusMinutes ?? 0) ? cur : best,
      null
    ) ?? null;

  const peakHour =
    hourlySeries.reduce<HourlyPoint | null>(
      (best, cur) =>
        cur.focusMinutes > (best?.focusMinutes ?? 0) ? cur : best,
      null
    ) ?? null;

  const buddiesLeaderboard: BuddySummary[] = [...buddiesTogetherMs.entries()]
    .map(([userId, togetherMs]) => ({
      userId,
      displayName: friendNames.get(userId) ?? "Study Buddy",
      togetherMs,
    }))
    .sort((a, b) => b.togetherMs - a.togetherMs);

  const { currentStreakDays, longestStreakDays } = computeStreaks(
    streakDays,
    nowMs,
    dayStartHour
  );

  const sessionCount = filteredSessions.length;
  const avgSessionMs = sessionCount > 0 ? totalFocusMs / sessionCount : 0;
  const focusEfficiencyPct =
    totalSessionMs > 0 ? Math.round((totalFocusMs / totalSessionMs) * 100) : 0;

  return {
    totalFocusMs,
    totalSessionMs,
    totalAwayMs,
    totalTogetherMs,
    focusEfficiencyPct,
    sessionCount,
    avgSessionMs,
    longestSessionMs,
    currentStreakDays,
    longestStreakDays,
    bestWeekday,
    peakHour,
    dailySeries,
    hourlySeries,
    weekdaySeries,
    buddiesLeaderboard,
  };
}
