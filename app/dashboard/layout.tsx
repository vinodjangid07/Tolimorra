import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import { DashboardUserProvider } from "@/components/providers/DashboardUserProvider";

async function DashboardLayoutWithAuth({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <DashboardUserProvider initialUser={user}>
      <DashboardShell>{children}</DashboardShell>
    </DashboardUserProvider>
  );
}

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <DashboardUserProvider initialUser={null}>
          <DashboardShell>{children}</DashboardShell>
        </DashboardUserProvider>
      }
    >
      <DashboardLayoutWithAuth>{children}</DashboardLayoutWithAuth>
    </Suspense>
  );
}
