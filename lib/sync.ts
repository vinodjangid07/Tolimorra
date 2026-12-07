import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import {
  claimAnonymousSessions,
  getPreferences,
  getUnsyncedSessions,
  markSessionsSynced,
  mergeRemoteSessions,
  pruneOldTombstones,
  savePreferences,
} from "@/lib/db";
import type { PresenceSegment, StudySession, SyncState } from "@/types/study";

interface RemoteSegmentRow {
  id: string;
  session_id: string;
  user_id: string;
  status: "present" | "away";
  start_time: string;
  end_time: string;
}

interface RemoteSessionRow {
  id: string;
  user_id: string;
  mode: "solo" | "circle";
  circle_id: string | null;
  circle_name: string | null;
  start_time: string;
  end_time: string;
  session_duration_ms: number;
  focus_duration_ms: number;
  away_duration_ms: number;
  label: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  presence_segments?: RemoteSegmentRow[];
}

export interface SyncResult {
  state: SyncState;
  pushedCount: number;
  claimedCount: number;
  pulledCount: number;
  message?: string;
}

function isSchemaMissingError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    Boolean(err.message?.includes("Could not find the table"))
  );
}

async function ensureUserProfile(user: User) {
  const supabase = createClient();
  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    null;

  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined) ||
    null;

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name: displayName,
      avatar_url: avatarUrl,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  if (error) {
    throw error;
  }
}

function mapRemoteRowToSession(row: RemoteSessionRow): StudySession {
  const segments: PresenceSegment[] = (row.presence_segments ?? [])
    .map((seg) => ({
      id: seg.id,
      status: seg.status,
      startTime: new Date(seg.start_time).getTime(),
      endTime: new Date(seg.end_time).getTime(),
    }))
    .sort((a, b) => a.startTime - b.startTime);

  return {
    id: row.id,
    userId: row.user_id,
    mode: row.mode,
    circleId: row.circle_id,
    circleName: row.circle_name,
    startTime: new Date(row.start_time).getTime(),
    endTime: new Date(row.end_time).getTime(),
    sessionDurationMs: Number(row.session_duration_ms),
    focusDurationMs: Number(row.focus_duration_ms),
    awayDurationMs: Number(row.away_duration_ms),
    segments,
    label: row.label ?? "",
    synced: true,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
    deletedAt: row.deleted_at ? new Date(row.deleted_at).getTime() : null,
  };
}

export function buildSessionSyncPayload(session: StudySession, userId: string) {
  return {
    study_session: {
      id: session.id,
      user_id: userId,
      mode: session.mode,
      circle_id: session.circleId,
      circle_name: session.circleName,
      start_time: new Date(session.startTime).toISOString(),
      end_time: new Date(session.endTime).toISOString(),
      session_duration_ms: Math.round(session.sessionDurationMs),
      focus_duration_ms: Math.round(session.focusDurationMs),
      away_duration_ms: Math.round(session.awayDurationMs),
      label: session.label,
      created_at: new Date(session.createdAt).toISOString(),
      updated_at: new Date(session.updatedAt).toISOString(),
      deleted_at: session.deletedAt
        ? new Date(session.deletedAt).toISOString()
        : null,
    },
    presence_segments: session.segments.map((seg) => ({
      id: seg.id,
      session_id: session.id,
      user_id: userId,
      status: seg.status,
      start_time: new Date(seg.startTime).toISOString(),
      end_time: new Date(seg.endTime ?? session.endTime).toISOString(),
    })),
  };
}

export async function syncWithCloud(user: User): Promise<SyncResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      state: "offline",
      pushedCount: 0,
      claimedCount: 0,
      pulledCount: 0,
      message: "Offline. Changes remain queued locally in IndexedDB.",
    };
  }

  const supabase = createClient();

  try {
    await ensureUserProfile(user);

    const claimedCount = await claimAnonymousSessions(user.id);
    const unsynced = await getUnsyncedSessions();
    const userUnsynced = unsynced.filter(
      (s) => s.userId === user.id || s.userId === null
    );

    const pushedIds: string[] = [];

    if (userUnsynced.length > 0) {
      const payloads = userUnsynced.map((s) =>
        buildSessionSyncPayload(s, user.id)
      );
      const sessionRows = payloads.map((p) => p.study_session);

      const { error: upsertError } = await supabase
        .from("study_sessions")
        .upsert(sessionRows, { onConflict: "id" });

      if (upsertError) {
        throw upsertError;
      }

      const nonDeletedPayloads = payloads.filter(
        (p) => !p.study_session.deleted_at
      );
      if (nonDeletedPayloads.length > 0) {
        const sessionIds = nonDeletedPayloads.map((p) => p.study_session.id);

        const { error: delSegError } = await supabase
          .from("presence_segments")
          .delete()
          .in("session_id", sessionIds)
          .eq("user_id", user.id);

        if (delSegError) throw delSegError;

        const allSegmentRows = nonDeletedPayloads.flatMap(
          (p) => p.presence_segments
        );

        if (allSegmentRows.length > 0) {
          const { error: insSegError } = await supabase
            .from("presence_segments")
            .insert(allSegmentRows);

          if (insSegError) throw insSegError;
        }
      }

      pushedIds.push(...userUnsynced.map((s) => s.id));
      await markSessionsSynced(pushedIds);
    }

    const { data: remoteRows, error: pullError } = await supabase
      .from("study_sessions")
      .select("*, presence_segments(*)")
      .eq("user_id", user.id)
      .order("start_time", { ascending: false });

    if (pullError) {
      throw pullError;
    }

    const mappedRemote = ((remoteRows as RemoteSessionRow[] | null) ?? []).map(
      mapRemoteRowToSession
    );
    await mergeRemoteSessions(mappedRemote);

    const { data: profileData } = await supabase
      .from("profiles")
      .select("day_start_hour, updated_at")
      .eq("id", user.id)
      .single();

    if (profileData && typeof profileData.day_start_hour === "number") {
      const localPrefs = await getPreferences();
      const remoteUpdatedAt = new Date(profileData.updated_at).getTime();

      if (remoteUpdatedAt > localPrefs.updatedAt) {
        await savePreferences({ dayStartHour: profileData.day_start_hour });
      } else if (localPrefs.dayStartHour !== profileData.day_start_hour) {
        await supabase
          .from("profiles")
          .update({ day_start_hour: localPrefs.dayStartHour })
          .eq("id", user.id);
      }
    }

    await pruneOldTombstones();

    return {
      state: "synced",
      pushedCount: pushedIds.length,
      claimedCount,
      pulledCount: mappedRemote.length,
    };
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (isSchemaMissingError(pgErr)) {
      return {
        state: "schema-missing",
        pushedCount: 0,
        claimedCount: 0,
        pulledCount: 0,
        message:
          "Database tables not created yet. Run supabase/migrations/0001_initial_schema.sql in Supabase SQL Editor.",
      };
    }

    console.error("[Tolimorra] Cloud sync failed:", err);
    return {
      state: "error",
      pushedCount: 0,
      claimedCount: 0,
      pulledCount: 0,
      message: pgErr?.message || "Sync failed. Data remains safe locally.",
    };
  }
}

export async function pushDayStartPreference(
  userId: string,
  dayStartHour: number
): Promise<void> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return;
  const supabase = createClient();
  await supabase
    .from("profiles")
    .update({ day_start_hour: dayStartHour })
    .eq("id", userId);
}
