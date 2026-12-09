"use client";

import Link from "next/link";
import Image from "next/image";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
} from "lucide-react";
import {
  DASHBOARD_NAV_ITEMS,
  isNavItemActive,
} from "@/components/shell/navItems";

interface DesktopSidebarProps {
  pathname: string;
  isCollapsed: boolean;
  userName: string | null;
  userInitial: string;
  isSigningOut: boolean;
  onToggleCollapsed: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function DesktopSidebar({
  pathname,
  isCollapsed,
  userName,
  userInitial,
  isSigningOut,
  onToggleCollapsed,
  onOpenAuth,
  onSignOut,
}: DesktopSidebarProps) {
  return (
    <aside
      aria-label="Workspace navigation"
      className={`hidden md:flex flex-col justify-between shrink-0 bg-[var(--bg-surface)] transition-[width] duration-300 ease-[var(--ease-orbital)] ${
        isCollapsed ? "w-[76px]" : "w-64"
      }`}
    >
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
            <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Tolimorra
            </span>
          </Link>

          <button
            type="button"
            onClick={onToggleCollapsed}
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

        <nav className="mt-2 space-y-1 px-3">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, pathname);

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
                  active
                    ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="flex items-center gap-3 overflow-hidden">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-[var(--accent-primary)]" : "text-current"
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
                onClick={onSignOut}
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
            onClick={onOpenAuth}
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
  );
}
