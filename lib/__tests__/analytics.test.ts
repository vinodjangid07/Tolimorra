import { describe, expect, it } from "vitest";
import {
  computeAnalytics,
  computeIntervalOverlapMs,
  extractPresentIntervals,
  getStudyDayKey,
  intersectIntervalLists,
  type RemoteCircleSession,
} from "@/lib/analytics";
import type { Circle, StudySession } from "@/types/study";

function makeSession(overrides: Partial<StudySession> = {}): StudySession {
  const start = new Date(2026, 11, 9, 10, 0, 0).getTime();
  const focusDurationMs = overrides.focusDurationMs ?? 30 * 60_000;
  const awayDurationMs = overrides.awayDurationMs ?? 0;
  const sessionDurationMs =
    overrides.sessionDurationMs ?? focusDurationMs + awayDurationMs;

  return {
    id: "s-1",
    userId: "user-1",
    mode: "solo",
    circleId: null,
    circleName: null,
    startTime: start,
    endTime: start + sessionDurationMs,
    sessionDurationMs,
    focusDurationMs,
    awayDurationMs,
    segments: [
      {
        id: "seg-1",
        status: "present",
        startTime: start,
        endTime: start + focusDurationMs,
      },
    ],
    label: "Study",
    synced: true,
    createdAt: start,
    updatedAt: start,
    deletedAt: null,
    ...overrides,
  };
}

describe("getStudyDayKey", () => {
  it("treats hours before dayStartHour as the previous study day", () => {
    const twoThirtyAm = new Date(2026, 11, 9, 2, 30, 0).getTime();
    expect(getStudyDayKey(twoThirtyAm, 0)).toBe("2026-12-09");
    expect(getStudyDayKey(twoThirtyAm, 4)).toBe("2026-12-08");
  });

  it("rolls over to the new day at dayStartHour", () => {
    const fourAm = new Date(2026, 11, 9, 4, 0, 0).getTime();
    expect(getStudyDayKey(fourAm, 4)).toBe("2026-12-09");
  });
});

describe("interval overlap helpers", () => {
  it("extracts only present segments and merges overlapping ones", () => {
    const base = new Date(2026, 11, 9, 9, 0, 0).getTime();
    const intervals = extractPresentIntervals([
      {
        startTime: base,
        focusDurationMs: 20 * 60_000,
        segments: [
          {
            id: "1",
            status: "present",
            startTime: base,
            endTime: base + 15 * 60_000,
          },
          {
            id: "2",
            status: "away",
            startTime: base + 15 * 60_000,
            endTime: base + 20 * 60_000,
          },
          {
            id: "3",
            status: "present",
            startTime: base + 10 * 60_000,
            endTime: base + 25 * 60_000,
          },
        ],
      },
    ]);

    expect(intervals).toEqual([{ start: base, end: base + 25 * 60_000 }]);
  });

  it("computes exact simultaneous overlap across two interval lists", () => {
    const t0 = new Date(2026, 11, 9, 9, 0, 0).getTime();
    const me = [{ start: t0, end: t0 + 60 * 60_000 }];
    const friend = [{ start: t0 + 20 * 60_000, end: t0 + 90 * 60_000 }];

    expect(computeIntervalOverlapMs(me, friend)).toBe(40 * 60_000);
    expect(intersectIntervalLists(me, friend)).toEqual([
      { start: t0 + 20 * 60_000, end: t0 + 60 * 60_000 },
    ]);
  });

  it("returns 0 when intervals do not overlap", () => {
    const t0 = new Date(2026, 11, 9, 9, 0, 0).getTime();
    const me = [{ start: t0, end: t0 + 30 * 60_000 }];
    const friend = [{ start: t0 + 45 * 60_000, end: t0 + 75 * 60_000 }];

    expect(computeIntervalOverlapMs(me, friend)).toBe(0);
    expect(intersectIntervalLists(me, friend)).toEqual([]);
  });
});

describe("computeAnalytics", () => {
  it("preserves streaks beyond rangeDays when filtering charts to 7D", () => {
    const nowMs = new Date(2026, 11, 10, 15, 0, 0).getTime();
    const sessions: StudySession[] = Array.from({ length: 10 }, (_, idx) => {
      const day = 10 - idx;
      const start = new Date(2026, 11, day, 10, 0, 0).getTime();
      return makeSession({
        id: `streak-${idx}`,
        startTime: start,
        segments: [
          {
            id: `seg-${idx}`,
            status: "present",
            startTime: start,
            endTime: start + 25 * 60_000,
          },
        ],
        focusDurationMs: 25 * 60_000,
      });
    });

    const summary = computeAnalytics({
      mySessions: sessions,
      buddySessions: [],
      circles: [],
      scope: { type: "all" },
      rangeDays: 7,
      dayStartHour: 0,
      nowMs,
    });

    expect(summary.sessionCount).toBe(7);
    expect(summary.currentStreakDays).toBe(10);
    expect(summary.longestStreakDays).toBe(10);
  });

  it("ignores deleted sessions and filters by scope", () => {
    const nowMs = new Date(2026, 11, 9, 15, 0, 0).getTime();
    const start = new Date(2026, 11, 9, 10, 0, 0).getTime();

    const sessions = [
      makeSession({ id: "solo-1", mode: "solo", focusDurationMs: 20 * 60_000 }),
      makeSession({
        id: "circle-1",
        mode: "circle",
        circleId: "c-1",
        circleName: "Library",
        startTime: start + 3600_000,
        focusDurationMs: 40 * 60_000,
      }),
      makeSession({
        id: "deleted-1",
        mode: "solo",
        deletedAt: nowMs,
        focusDurationMs: 60 * 60_000,
      }),
    ];

    const soloSummary = computeAnalytics({
      mySessions: sessions,
      buddySessions: [],
      circles: [],
      scope: { type: "solo" },
      rangeDays: null,
      dayStartHour: 0,
      nowMs,
    });

    expect(soloSummary.sessionCount).toBe(1);
    expect(soloSummary.totalFocusMs).toBe(20 * 60_000);
  });

  it("calculates buddy Together Time and leaderboard without double-counting overlapping buddies", () => {
    const t0 = new Date(2026, 11, 9, 10, 0, 0).getTime();
    const t0Iso = new Date(t0).toISOString();
    const nowMs = t0 + 3 * 3600_000;

    const circles: Circle[] = [
      {
        id: "c-1",
        name: "Night Owls",
        inviteCode: "ABC123",
        ownerId: "user-1",
        maxMembers: 12,
        createdAt: t0Iso,
        members: [
          {
            userId: "user-1",
            displayName: "Me",
            avatarUrl: null,
            role: "owner",
            joinedAt: t0Iso,
          },
          {
            userId: "friend-a",
            displayName: "Ana",
            avatarUrl: null,
            role: "member",
            joinedAt: t0Iso,
          },
          {
            userId: "friend-b",
            displayName: "Ben",
            avatarUrl: null,
            role: "member",
            joinedAt: t0Iso,
          },
        ],
      },
    ];

    const mySessions = [
      makeSession({
        id: "my-1",
        mode: "circle",
        circleId: "c-1",
        circleName: "Night Owls",
        startTime: t0,
        focusDurationMs: 60 * 60_000,
        segments: [
          { id: "m1", status: "present", startTime: t0, endTime: t0 + 60 * 60_000 },
        ],
      }),
    ];

    const buddySessions: RemoteCircleSession[] = [
      {
        id: "b-1",
        userId: "friend-a",
        circleId: "c-1",
        startTime: t0,
        endTime: t0 + 40 * 60_000,
        segments: [
          { id: "ba", status: "present", startTime: t0, endTime: t0 + 40 * 60_000 },
        ],
      },
      {
        id: "b-2",
        userId: "friend-b",
        circleId: "c-1",
        startTime: t0,
        endTime: t0 + 30 * 60_000,
        segments: [
          { id: "bb", status: "present", startTime: t0, endTime: t0 + 30 * 60_000 },
        ],
      },
    ];

    const summary = computeAnalytics({
      mySessions,
      buddySessions,
      circles,
      scope: { type: "all" },
      rangeDays: null,
      dayStartHour: 0,
      nowMs,
    });

    // Union of Ana (40m) and Ben (30m) overlapping my 60m is 40m, not 70m
    expect(summary.totalTogetherMs).toBe(40 * 60_000);
    expect(summary.buddiesLeaderboard).toEqual([
      { userId: "friend-a", displayName: "Ana", togetherMs: 40 * 60_000 },
      { userId: "friend-b", displayName: "Ben", togetherMs: 30 * 60_000 },
    ]);
  });

  it("preserves sub-minute sessions as fractional minutes on charts", () => {
    const start = new Date(2026, 11, 9, 14, 0, 0).getTime();
    const summary = computeAnalytics({
      mySessions: [
        makeSession({
          id: "short-20s",
          startTime: start,
          focusDurationMs: 20_000,
          segments: [
            {
              id: "seg-20s",
              status: "present",
              startTime: start,
              endTime: start + 20_000,
            },
          ],
        }),
      ],
      buddySessions: [],
      circles: [],
      scope: { type: "all" },
      rangeDays: 7,
      dayStartHour: 0,
      nowMs: start + 60_000,
    });

    const todayPoint = summary.dailySeries.find(
      (d) => d.dateKey === "2026-12-09"
    );
    expect(todayPoint?.focusMinutes).toBe(0.33);
    expect(summary.hourlySeries[14].focusMinutes).toBe(0.33);
  });

  it("includes sessions where deletedAt is undefined", () => {
    const start = new Date(2026, 11, 9, 14, 0, 0).getTime();
    const legacySession = makeSession({ id: "legacy-1", startTime: start });
    delete (legacySession as Partial<StudySession>).deletedAt;

    const summary = computeAnalytics({
      mySessions: [legacySession],
      buddySessions: [],
      circles: [],
      scope: { type: "all" },
      rangeDays: 7,
      dayStartHour: 0,
      nowMs: start + 60_000,
    });

    expect(summary.sessionCount).toBe(1);
  });
});
