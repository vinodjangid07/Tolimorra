"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Timer,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { AuthModal } from "@/components/AuthModal";

interface DashboardShellProps {
  userName: string | null;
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

export function DashboardShell({ userName, children }: DashboardShellProps) {
  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot
  );
  const [isMobileOpen, setIsMobileOpen] = useState(false);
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

  // Keyboard shortcut: Ctrl/Cmd + B to toggle sidebar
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

  const navItems = [
    {
      label: "Focus Timer",
      href: "/dashboard",
      icon: Timer,
      active: pathname === "/dashboard",
      available: true,
      tag: null,
    },
    {
      label: "Study Circles",
      href: "/dashboard/circles",
      icon: Users,
      active: pathname.startsWith("/dashboard/circles"),
      available: true,
      tag: null,
    },
    {
      label: "Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
      active: pathname.startsWith("/dashboard/analytics"),
      available: false,
      tag: "Soon",
    },
  ];

  const userInitial = userName?.[0]?.toUpperCase() ?? "U";

  return (
    <>
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Desktop Collapsible Sidebar */}
        <aside
          aria-label="Workspace navigation"
          className={`hidden md:flex flex-col justify-between shrink-0 bg-[var(--bg-surface)] transition-[width] duration-300 ease-[var(--ease-orbital)] ${
            isCollapsed ? "w-[76px]" : "w-64"
          }`}
        >
          {/* Top: Brand + Collapse Toggle */}
          <div>
            <div
              className={`flex h-16 items-center ${
                isCollapsed ? "justify-center px-2" : "justify-between px-4"
              }`}
            >
              <Link
                href="/"
                className={`flex items-center gap-3 overflow-hidden transition-opacity hover:opacity-85 ${
                  isCollapsed ? "hidden" : "flex"
                }`}
              >
                <Image
                  src="/logo.webp"
                  alt="Tolimorra"
                  width={30}
                  height={30}
                  className="h-7 w-7 shrink-0 rounded-full object-cover"
                />
                <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                  Tolimorra
                </span>
              </Link>

              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={
                  isCollapsed
                    ? "Expand sidebar (Ctrl+B)"
                    : "Collapse sidebar (Ctrl+B)"
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            {isCollapsed && (
              <div className="mb-3 flex justify-center">
                <Link
                  href="/"
                  title="Tolimorra"
                  className="rounded-full p-1 transition-transform hover:scale-105"
                >
                  <Image
                    src="/logo.webp"
                    alt="Tolimorra"
                    width={30}
                    height={30}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                </Link>
              </div>
            )}

            {/* Navigation */}
            <nav className="mt-2 space-y-1 px-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                if (!item.available) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      disabled
                      title={isCollapsed ? item.label : undefined}
                      className={`group flex w-full cursor-not-allowed items-center rounded-xl py-2.5 text-sm font-medium text-[var(--text-muted)]/45 ${
                        isCollapsed
                          ? "justify-center px-0"
                          : "justify-between px-3"
                      }`}
                    >
                      <span className="flex items-center gap-3 overflow-hidden">
                        <Icon className="h-4 w-4 shrink-0 text-current" />
                        {!isCollapsed && (
                          <span className="whitespace-nowrap">{item.label}</span>
                        )}
                      </span>
                      {!isCollapsed && item.tag && (
                        <span className="text-[11px] font-normal text-[var(--text-muted)]/60">
                          {item.tag}
                        </span>
                      )}
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={`group flex w-full items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${
                      isCollapsed
                        ? "justify-center px-0"
                        : "justify-between px-3"
                    } ${
                      item.active
                        ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-3 overflow-hidden">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          item.active
                            ? "text-[var(--accent-primary)]"
                            : "text-current"
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="whitespace-nowrap">{item.label}</span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom: Account Card  */}
          <div className="p-3">
            {userName ? (
              <div
                className={`flex items-center rounded-2xl bg-[var(--bg-canvas)] ${
                  isCollapsed
                    ? "justify-center p-2"
                    : "justify-between gap-2 px-3 py-2.5"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-xs font-semibold text-[var(--accent-hover)]">
                    {userInitial}
                  </span>
                  {!isCollapsed && (
                    <span
                      title={userName}
                      className="truncate text-xs font-medium text-[var(--text-primary)]"
                    >
                      {userName}
                    </span>
                  )}
                </div>
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    aria-label="Sign out"
                    title="Sign out"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                title={isCollapsed ? "Sign in to sync" : undefined}
                className={`group flex w-full items-center rounded-2xl bg-[var(--bg-canvas)] text-left transition-colors hover:bg-[var(--bg-surface-elevated)] ${
                  isCollapsed ? "justify-center p-2" : "gap-3 px-3 py-2.5"
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--accent-hover)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--bg-canvas)]">
                  <UserIcon className="h-3.5 w-3.5" />
                </span>
                {!isCollapsed && (
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-[var(--text-primary)]">
                      Sign in
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-muted)]">
                      Sync across devices
                    </span>
                  </div>
                )}
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Top Bar & Slide-over Drawer */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center justify-between bg-[var(--bg-surface)] px-4 md:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/logo.webp"
                alt="Tolimorra"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Tolimorra
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </header>

          {/* Mobile Drawer */}
          <div
            className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
              isMobileOpen
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <div
              onClick={() => setIsMobileOpen(false)}
              className="absolute inset-0 bg-black/60"
            />
            <div
              className={`relative flex h-full w-64 flex-col justify-between bg-[var(--bg-surface)] p-4 transition-transform duration-300 ease-[var(--ease-orbital)] ${
                isMobileOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-4">
                  <Link href="/" className="flex items-center gap-2.5">
                    <Image
                      src="/logo.webp"
                      alt="Tolimorra"
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Tolimorra
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsMobileOpen(false)}
                    aria-label="Close menu"
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-2 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    if (!item.available) {
                      return (
                        <button
                          key={item.label}
                          type="button"
                          disabled
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-muted)]/50"
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="h-4 w-4" />
                            <span>{item.label}</span>
                          </span>
                          {item.tag && (
                            <span className="text-[11px]">{item.tag}</span>
                          )}
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
                          item.active
                            ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 ${
                              item.active
                                ? "text-[var(--accent-primary)]"
                                : "text-current"
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div>
                {userName ? (
                  <div className="flex items-center justify-between rounded-2xl bg-[var(--bg-canvas)] px-3 py-2.5">
                    <span className="truncate text-xs text-[var(--text-primary)]">
                      {userName}
                    </span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      aria-label="Sign out"
                      className="p-1 text-[var(--text-muted)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileOpen(false);
                      setIsAuthOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl bg-[var(--bg-canvas)] px-3 py-2.5 text-left"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--accent-hover)]">
                      <UserIcon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-primary)]">
                        Sign in
                      </span>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        Sync across devices
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Main Workspace */}
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
