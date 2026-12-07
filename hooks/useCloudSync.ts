"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { getUnsyncedSessions } from "@/lib/db";
import { syncWithCloud } from "@/lib/sync";
import type { SyncState } from "@/types/study";

interface UseCloudSyncOptions {
  onSynced?: () => void | Promise<void>;
}

export function useCloudSync({ onSynced }: UseCloudSyncOptions = {}) {
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("local-only");
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number>(0);

  const isSyncingRef = useRef(false);
  const pendingResyncRef = useRef(false);
  const userRef = useRef<User | null>(null);
  const onSyncedRef = useRef(onSynced);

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

      if (isSyncingRef.current) {
        pendingResyncRef.current = true;
        return;
      }

      isSyncingRef.current = true;
      setSyncState("syncing");
      setSyncMessage(null);

      try {
        do {
          pendingResyncRef.current = false;
          const activeUser = userRef.current ?? targetUser;
          const result = await syncWithCloud(activeUser);
          setSyncState(result.state);
          setSyncMessage(result.message ?? null);
          await refreshPendingCount();
          if (result.state === "synced") {
            await onSyncedRef.current?.();
          }
        } while (pendingResyncRef.current && userRef.current);
      } finally {
        isSyncingRef.current = false;
      }
    },
    [refreshPendingCount]
  );

  useEffect(() => {
    const supabase = createClient();
    let lastSyncedUserId: string | null = null;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      userRef.current = nextUser;
      setUser(nextUser);

      if (nextUser) {
        if (event === "INITIAL_SESSION" && lastSyncedUserId === nextUser.id) {
          return;
        }
        lastSyncedUserId = nextUser.id;
        void triggerSync(nextUser);
      } else {
        lastSyncedUserId = null;
        setSyncState("local-only");
        setSyncMessage(null);
        void refreshPendingCount();
      }
    });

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
      subscription.unsubscribe();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [refreshPendingCount, triggerSync]);

  return {
    user,
    syncState,
    syncMessage,
    pendingCount,
    triggerSync,
    refreshPendingCount,
  };
}
