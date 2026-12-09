"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useDashboardUser } from "@/components/providers/DashboardUserProvider";
import { AuthModal } from "@/components/AuthModal";
import { DesktopSidebar } from "@/components/shell/DesktopSidebar";
import { MobileFloatingDock } from "@/components/shell/MobileFloatingDock";

interface DashboardShellProps {
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = "tolimorra-sidebar-collapsed";
const SIDEBAR_EVENT = "tolimorra-sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot(): boolean {
  return false;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { user } = useDashboardUser();
  const userName = user
    ? (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Account"
    : null;

  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot
  );
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const toggleCollapsed = useCallback(() => {
    const next = !getSidebarSnapshot();
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCollapsed]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const userInitial = userName?.[0]?.toUpperCase() ?? "U";

  return (
    <>
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] md:h-screen md:overflow-hidden">
        <DesktopSidebar
          pathname={pathname}
          isCollapsed={isCollapsed}
          userName={userName}
          userInitial={userInitial}
          isSigningOut={isSigningOut}
          onToggleCollapsed={toggleCollapsed}
          onOpenAuth={() => setIsAuthOpen(true)}
          onSignOut={() => void handleSignOut()}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 overflow-y-auto pb-24 md:pb-0">
            {children}
          </main>
        </div>

        <MobileFloatingDock
          pathname={pathname}
          userName={userName}
          userInitial={userInitial}
          isSigningOut={isSigningOut}
          onOpenAuth={() => setIsAuthOpen(true)}
          onSignOut={() => void handleSignOut()}
        />
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
