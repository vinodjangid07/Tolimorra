export type PresenceStatus = "present" | "away";

export type SessionMode = "solo" | "circle";

export interface PresenceSegment {
  id: string;
  status: PresenceStatus;
  startTime: number;
  endTime: number | null;
}

export interface StudySession {
  id: string;
  userId: string | null; // null before sign-in
  mode: SessionMode;
  circleId: string | null;
  circleName: string | null;
  startTime: number;
  endTime: number;
  sessionDurationMs: number;
  focusDurationMs: number;
  awayDurationMs: number;
  segments: PresenceSegment[];
  label: string;
  synced: boolean;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number | null;
}

export interface UserPreferences {
  id: "default";
  dayStartHour: number; // 0-23
  updatedAt: number;
}

export type TimerState = "idle" | "running" | "paused" | "completed";

export type SyncState =
  | "local-only"
  | "idle"
  | "syncing"
  | "synced"
  | "pending"
  | "offline"
  | "schema-missing"
  | "error";

export type CircleLiveStatus = "studying" | "on_break" | "offline";

export interface CircleMember {
  userId: string;
  role: "owner" | "member";
  displayName: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export interface Circle {
  id: string;
  name: string;
  inviteCode: string;
  ownerId: string;
  maxMembers: number;
  createdAt: string;
  members: CircleMember[];
}

export interface CircleMemberPresence extends CircleMember {
  liveStatus: CircleLiveStatus;
  sessionLabel?: string;
}
