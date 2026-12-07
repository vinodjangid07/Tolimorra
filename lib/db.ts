import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { StudySession, UserPreferences } from "@/types/study";

const DB_NAME = "tolimorra-db";
const DB_VERSION = 1;

interface TolimorraDBSchema extends DBSchema {
  sessions: {
    key: string;
    value: StudySession;
    indexes: {
      "by-start-time": number;
    };
  };
  preferences: {
    key: string;
    value: UserPreferences;
  };
}

let dbPromise: Promise<IDBPDatabase<TolimorraDBSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<TolimorraDBSchema>> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("IndexedDB is only available in the browser.")
    );
  }

  if (!dbPromise) {
    dbPromise = openDB<TolimorraDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("sessions")) {
          const sessionStore = db.createObjectStore("sessions", {
            keyPath: "id",
          });
          sessionStore.createIndex("by-start-time", "startTime");
        }
        if (!db.objectStoreNames.contains("preferences")) {
          db.createObjectStore("preferences", {
            keyPath: "id",
          });
        }
      },
    });
  }

  return dbPromise;
}

export async function saveSession(session: StudySession): Promise<void> {
  const db = await getDb();
  await db.put("sessions", session);
}

export async function getAllSessionsIncludingDeleted(): Promise<
  StudySession[]
> {
  const db = await getDb();
  const sessions = await db.getAllFromIndex("sessions", "by-start-time");
  return sessions.reverse();
}

export async function getAllSessions(): Promise<StudySession[]> {
  const all = await getAllSessionsIncludingDeleted();
  return all.filter((s) => !s.deletedAt);
}

export async function getUnsyncedSessions(): Promise<StudySession[]> {
  const all = await getAllSessionsIncludingDeleted();
  return all.filter((s) => !s.synced);
}

export async function updateSession(
  id: string,
  patch: Partial<Omit<StudySession, "id" | "createdAt">>
): Promise<StudySession | null> {
  const db = await getDb();
  const existing = await db.get("sessions", id);
  if (!existing) return null;

  const updated: StudySession = {
    ...existing,
    ...patch,
    synced: patch.synced ?? false,
    updatedAt: Date.now(),
  };
  await db.put("sessions", updated);
  return updated;
}

// Keep a tombstone on synced deletes so offline removals propagate across devices
export async function deleteSession(id: string): Promise<void> {
  const db = await getDb();
  const existing = await db.get("sessions", id);
  if (!existing) return;

  if (!existing.synced && existing.userId === null) {
    await db.delete("sessions", id);
    return;
  }

  const now = Date.now();
  await db.put("sessions", {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    synced: false,
  });
}

export async function claimAnonymousSessions(userId: string): Promise<number> {
  const db = await getDb();
  const all = await db.getAll("sessions");
  let claimed = 0;

  const tx = db.transaction("sessions", "readwrite");
  for (const session of all) {
    if (session.userId === null) {
      await tx.store.put({
        ...session,
        userId,
        synced: false,
      });
      claimed += 1;
    }
  }
  await tx.done;
  return claimed;
}

export async function markSessionsSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  const tx = db.transaction("sessions", "readwrite");
  for (const id of ids) {
    const existing = await tx.store.get(id);
    if (existing) {
      await tx.store.put({ ...existing, synced: true });
    }
  }
  await tx.done;
}

export async function mergeRemoteSessions(
  remoteSessions: StudySession[]
): Promise<void> {
  if (remoteSessions.length === 0) return;
  const db = await getDb();
  const tx = db.transaction("sessions", "readwrite");

  for (const remote of remoteSessions) {
    const local = await tx.store.get(remote.id);
    if (!local || remote.updatedAt > local.updatedAt) {
      await tx.store.put({ ...remote, synced: true });
    }
  }

  await tx.done;
}

export async function pruneOldTombstones(
  maxAgeMs: number = 30 * 24 * 60 * 60 * 1000
): Promise<number> {
  const db = await getDb();
  const cutoff = Date.now() - maxAgeMs;
  const all = await db.getAll("sessions");
  let pruned = 0;

  const tx = db.transaction("sessions", "readwrite");
  for (const session of all) {
    if (session.synced && session.deletedAt && session.deletedAt < cutoff) {
      await tx.store.delete(session.id);
      pruned += 1;
    }
  }
  await tx.done;
  return pruned;
}

export async function getPreferences(): Promise<UserPreferences> {
  const db = await getDb();
  const existing = await db.get("preferences", "default");
  if (existing) return existing;

  const defaults: UserPreferences = {
    id: "default",
    dayStartHour: 0,
    updatedAt: 0,
  };
  await db.put("preferences", defaults);
  return defaults;
}

export async function savePreferences(
  patch: Partial<Omit<UserPreferences, "id">>
): Promise<UserPreferences> {
  const current = await getPreferences();
  const updated: UserPreferences = {
    ...current,
    ...patch,
    updatedAt: Date.now(),
  };
  const db = await getDb();
  await db.put("preferences", updated);
  return updated;
}
