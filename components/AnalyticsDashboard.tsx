"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getAllSessions, getPreferences, savePreferences } from "@/lib/db";
import { fetchMyCircles } from "@/lib/circles";
import { pushDayStartPreference } from "@/lib/sync";
import {
  computeAnalytics,
  fetchCircleBuddySessions,
  type AnalyticsScope,
  type RemoteCircleSession,
} from "@/lib/analytics";
import { useCloudSync } from "@/hooks/useCloudSync";
import { AnalyticsHeader } from "@/components/analytics/AnalyticsHeader";
import { AnalyticsKpiGrid } from "@/components/analytics/AnalyticsKpiGrid";
import { StudyBuddiesCard } from "@/components/analytics/StudyBuddiesCard";
import { AnalyticsChartsSkeleton } from "@/components/skeletons/DashboardSkeletons";
import type { Circle, StudySession } from "@/types/study";

const DailyAndHourlyCharts = dynamic(
  () =>
    import("@/components/analytics/AnalyticsCharts").then(
      (mod) => mod.DailyAndHourlyCharts
    ),
  { ssr: false, loading: () => <AnalyticsChartsSkeleton /> }
);

const WeekdayBarChart = dynamic(
  () =>
    import("@/components/analytics/AnalyticsCharts").then(
      (mod) => mod.WeekdayBarChart
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-6" />
    ),
  }
);

export function AnalyticsDashboard() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [buddySessions, setBuddySessions] = useState<RemoteCircleSession[]>([]);
  const [dayStartHour, setDayStartHour] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const [scopeKey, setScopeKey] = useState<string>("all");
  const [rangeDays, setRangeDays] = useState<7 | 30 | null>(7);

  const loadLocalData = useCallback(async () => {
    const [loadedSessions, prefs] = await Promise.all([
      getAllSessions(),
      getPreferences(),
    ]);
    setSessions(loadedSessions);
    setDayStartHour(prefs.dayStartHour);
    setNowMs(Date.now());
  }, []);

  const { user } = useCloudSync({ onSynced: loadLocalData });

  useEffect(() => {
    let active = true;
    void Promise.all([getAllSessions(), getPreferences()])
      .then(([loadedSessions, prefs]) => {
        if (!active) return;
        setSessions(loadedSessions);
        setDayStartHour(prefs.dayStartHour);
        setNowMs(Date.now());
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;

    let active = true;
    void fetchMyCircles()
      .then(async (loadedCircles) => {
        if (!active) return;
        setCircles(loadedCircles);
        const remote = await fetchCircleBuddySessions(
          userId,
          loadedCircles.map((c) => c.id)
        );
        if (active) setBuddySessions(remote);
      })
      .catch(() => {
        // Offline fallback: local solo analytics still render
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const visibleCircles = userId ? circles : [];
  const visibleBuddySessions = userId ? buddySessions : [];

  const friendMap = new Map<string, string>();
  for (const c of visibleCircles) {
    for (const m of c.members) {
      if (m.userId !== userId && !friendMap.has(m.userId)) {
        friendMap.set(m.userId, m.displayName);
      }
    }
  }
  const friends = [...friendMap.entries()].map(([id, displayName]) => ({
    userId: id,
    displayName,
  }));

  let scope: AnalyticsScope = { type: "all" };
  if (scopeKey === "solo") scope = { type: "solo" };
  else if (scopeKey.startsWith("circle:")) {
    scope = { type: "circle", circleId: scopeKey.slice(7) };
  } else if (scopeKey.startsWith("friend:")) {
    scope = { type: "friend", friendId: scopeKey.slice(7) };
  }

  const handleChangeDayStartHour = useCallback(
    (nextHour: number) => {
      setDayStartHour(nextHour);
      void savePreferences({ dayStartHour: nextHour }).then(() => {
        if (userId) {
          void pushDayStartPreference(userId, nextHour);
        }
      });
    },
    [userId]
  );

  const analytics =
    isLoaded && nowMs > 0
      ? computeAnalytics({
          mySessions: sessions,
          buddySessions: visibleBuddySessions,
          circles: visibleCircles,
          scope,
          rangeDays,
          dayStartHour,
          nowMs,
        })
      : null;

  return (
    <div className="flex w-full flex-col gap-8 px-6 py-8 md:px-10 lg:px-12 lg:py-10">
      <AnalyticsHeader
        scopeKey={scopeKey}
        rangeDays={rangeDays}
        dayStartHour={dayStartHour}
        circles={visibleCircles}
        friends={friends}
        onChangeScope={setScopeKey}
        onChangeRange={setRangeDays}
        onChangeDayStartHour={handleChangeDayStartHour}
      />

      {!analytics ? (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
          </div>
          <AnalyticsChartsSkeleton />
        </div>
      ) : (
        <>
          <AnalyticsKpiGrid analytics={analytics} />

          <DailyAndHourlyCharts
            dailySeries={analytics.dailySeries}
            hourlySeries={analytics.hourlySeries}
            dayStartHour={dayStartHour}
          />

          <div className="grid gap-6 lg:grid-cols-12">
            <WeekdayBarChart weekdaySeries={analytics.weekdaySeries} />
            <StudyBuddiesCard
              buddies={analytics.buddiesLeaderboard}
              totalTogetherMs={analytics.totalTogetherMs}
            />
          </div>
        </>
      )}
    </div>
  );
}
