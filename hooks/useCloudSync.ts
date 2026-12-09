"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useDashboardUser } from "@/components/providers/DashboardUserProvider";
import { getUnsyncedSessions } from "@/lib/db";
import { syncWithCloud, type SyncResult } from "@/lib/sync";
import type { SyncState } from "@/types/study";

interface UseCloudSyncOptions {
  onSynced?: () => void | Promise<void>;
}

const AUTO_SYNC_STALE_MS = 60_000;

let lastAutoSyncedUserId: string | null = null;
let lastAutoSyncedAt = 0;
let lastSyncResult: SyncResult | null = null;
let inflightSync: Promise<SyncResult> | null = null;

export function useCloudSync({ onSynced }: UseCloudSyncOptions = {}) {
  const { user } = useDashboardUser();
  const [syncState, setSyncState] = useState<SyncState>("local-only");
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number>(0);

  const pendingResyncRef = useRef(false);
  const userRef = useRef<User | null>(user);
  const onSyncedRef = useRef(onSynced);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    onSyncedRef.current = onSynced;
  }, [onSynced]);

  const refreshPendingCount = useCallback(async () => {
    const unsynced = await getUnsyncedSessions();
    setPendingCount(unsynced.length);
    return unsynced.length;
  }, []);

  const triggerSync = useCallback(
    async (explicitUser?: User | null) => {
      const targetUser =
        explicitUser !== undefined ? explicitUser : userRef.current;

      if (!targetUser) {
        setSyncState("local-only");
        setSyncMessage(null);
        await refreshPendingCount();
        return;
      }

      if (inflightSync) {
        pendingResyncRef.current = true;
        return;
      }

      setSyncState("syncing");
      setSyncMessage(null);

      try {
        do {
          pendingResyncRef.current = false;
          const activeUser = userRef.current ?? targetUser;
          const promise = syncWithCloud(activeUser);
          inflightSync = promise;

          const result = await promise.finally(() => {
            if (inflightSync === promise) {
              inflightSync = null;
            }
          });

          lastSyncResult = result;
          setSyncState(result.state);
          setSyncMessage(result.message ?? null);
          await refreshPendingCount();

          if (result.state === "synced") {
            lastAutoSyncedUserId = activeUser.id;
            lastAutoSyncedAt = Date.now();
            await onSyncedRef.current?.();
          }
        } while (pendingResyncRef.current && userRef.current);
      } finally {
        inflightSync = null;
      }
    },
    [refreshPendingCount]
  );

  const userId = user?.id ?? null;

  useEffect(() => {
    let active = true;

    void Promise.resolve().then(() => {
      if (!active) return;

      const currentUser = userRef.current;
      if (!currentUser || !userId) {
        lastAutoSyncedUserId = null;
        lastAutoSyncedAt = 0;
        lastSyncResult = null;
        setSyncState("local-only");
        setSyncMessage(null);
        void refreshPendingCount();
        return;
      }

      const isSameUser = lastAutoSyncedUserId === userId;
      const isFresh = Date.now() - lastAutoSyncedAt < AUTO_SYNC_STALE_MS;

      if (isSameUser && isFresh) {
        void refreshPendingCount().then((pending) => {
          if (!active) return;
          if (pending > 0) {
            void triggerSync(currentUser);
          } else if (lastSyncResult) {
            setSyncState(
              typeof navigator !== "undefined" && !navigator.onLine
                ? "offline"
                : lastSyncResult.state
            );
            setSyncMessage(lastSyncResult.message ?? null);
          }
        });
        return;
      }

      void triggerSync(currentUser);
    });

    return () => {
      active = false;
    };
  }, [userId, refreshPendingCount, triggerSync]);

  useEffect(() => {
    const handleOnline = () => {
      if (userRef.current) {
        void triggerSync(userRef.current);
      }
    };

    const handleOffline = () => {
      if (userRef.current) {
        setSyncState("offline");
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [triggerSync]);

  return {
    user,
    syncState,
    syncMessage,
    pendingCount,
    triggerSync,
    refreshPendingCount,
  };
}
