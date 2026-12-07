import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import { CirclesManager } from "@/components/CirclesManager";

export const metadata: Metadata = {
  title: "Study Circles",
  description:
    "Create or join quiet study circles with a 6-character invite code and see real-time presence.",
};

async function CirclesWithAuth() {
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
      <CirclesManager />
    </DashboardShell>
  );
}

function CirclesFallback() {
  return (
    <DashboardShell userName={null}>
      <div className="p-10 text-center text-xs text-[var(--text-muted)]">
        Loading circles...
      </div>
    </DashboardShell>
  );
}

export default function CirclesPage() {
  return (
    <Suspense fallback={<CirclesFallback />}>
      <CirclesWithAuth />
    </Suspense>
  );
}
