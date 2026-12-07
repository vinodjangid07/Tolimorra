import { createClient } from "@/utils/supabase/client";
import type { Circle, CircleMember } from "@/types/study";

interface RawMemberRow {
  user_id: string;
  role: "owner" | "member";
  joined_at: string;
  profiles: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface RawCircleRow {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  max_members: number;
  created_at: string;
  circle_members?: RawMemberRow[];
}

function mapCircleRow(row: RawCircleRow): Circle {
  const members: CircleMember[] = (row.circle_members ?? []).map((m) => ({
    userId: m.user_id,
    role: m.role,
    displayName: m.profiles?.display_name || "Study Buddy",
    avatarUrl: m.profiles?.avatar_url ?? null,
    joinedAt: m.joined_at,
  }));

  return {
    id: row.id,
    name: row.name,
    inviteCode: row.invite_code.trim(),
    ownerId: row.owner_id,
    maxMembers: row.max_members,
    createdAt: row.created_at,
    members,
  };
}

export async function fetchMyCircles(): Promise<Circle[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("circles")
    .select(
      "id, name, invite_code, owner_id, max_members, created_at, circle_members(user_id, role, joined_at, profiles(display_name, avatar_url))"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return ((data as unknown as RawCircleRow[] | null) ?? []).map(mapCircleRow);
}

export async function createCircle(name: string): Promise<Circle> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("create_circle", {
    p_name: name.trim(),
  });

  if (error) {
    throw new Error(error.message || "Could not create circle.");
  }

  const row = data as RawCircleRow;
  return mapCircleRow(row);
}

export async function joinCircleByCode(code: string): Promise<Circle> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("join_circle_by_code", {
    p_invite_code: code.trim().toUpperCase(),
  });

  if (error) {
    throw new Error(error.message || "Could not join circle.");
  }

  const row = data as RawCircleRow;
  return mapCircleRow(row);
}

export async function leaveCircle(
  circleId: string,
  userId: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("circle_members")
    .delete()
    .eq("circle_id", circleId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message || "Could not leave circle.");
  }
}

export async function deleteCircle(
  circleId: string,
  ownerId: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("circles")
    .delete()
    .eq("id", circleId)
    .eq("owner_id", ownerId);

  if (error) {
    throw new Error(error.message || "Could not delete circle.");
  }
}
