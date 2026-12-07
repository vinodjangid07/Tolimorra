import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import { StudyWorkspace } from "@/components/StudyWorkspace";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your offline-first study timer, on-device presence detector, and local session log.",
};

async function DashboardWithAuth() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userName = user
    ? (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Account"
    : null;

  return (
    <DashboardShell userName={userName}>
      <StudyWorkspace />
    </DashboardShell>
  );
}

function DashboardFallback() {
  return (
    <DashboardShell userName={null}>
      <div className="p-10 text-center text-xs text-[var(--text-muted)]">
        Loading focus dashboard...
      </div>
    </DashboardShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardWithAuth />
    </Suspense>
  );
}
