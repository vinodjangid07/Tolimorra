import { afterEach, describe, expect, it, vi } from "vitest";
import { buildSessionSyncPayload, syncWithCloud } from "@/lib/sync";
import type { StudySession } from "@/types/study";
import type { User } from "@supabase/supabase-js";

describe("buildSessionSyncPayload", () => {
  it("serializes timestamps, rounds durations, and maps open segments", () => {
    const session: StudySession = {
      id: "sess-1",
      userId: null,
      mode: "circle",
      circleId: "circle-1",
      circleName: "Library",
      startTime: 1_700_000_000_000,
      endTime: 1_700_001_800_000,
      sessionDurationMs: 1_800_000.4,
      focusDurationMs: 1_500_000.6,
      awayDurationMs: 299_999.8,
      segments: [
        {
          id: "seg-1",
          status: "present",
          startTime: 1_700_000_000_000,
          endTime: 1_700_001_500_000,
        },
        {
          id: "seg-2",
          status: "away",
          startTime: 1_700_001_500_000,
          endTime: null,
        },
      ],
      label: "Algorithms",
      synced: false,
      createdAt: 1_700_000_000_000,
      updatedAt: 1_700_001_800_000,
      deletedAt: null,
    };

    const payload = buildSessionSyncPayload(session, "user-42");

    expect(payload.study_session.user_id).toBe("user-42");
    expect(payload.study_session.session_duration_ms).toBe(1_800_000);
    expect(payload.study_session.focus_duration_ms).toBe(1_500_001);
    expect(payload.study_session.away_duration_ms).toBe(300_000);
    expect(payload.study_session.deleted_at).toBeNull();
    expect(payload.presence_segments[1].end_time).toBe(
      new Date(session.endTime).toISOString()
    );
  });
});

describe("syncWithCloud", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns offline immediately when navigator.onLine is false", async () => {
    vi.stubGlobal("navigator", { onLine: false });

    const result = await syncWithCloud({ id: "user-1" } as User);

    expect(result).toEqual({
      state: "offline",
      pushedCount: 0,
      claimedCount: 0,
      pulledCount: 0,
      message: "Offline. Changes remain queued locally in IndexedDB.",
    });
  });
});
