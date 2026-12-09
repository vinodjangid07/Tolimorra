"use client";

import Link from "next/link";
import { LogOut, User as UserIcon } from "lucide-react";
import {
  DASHBOARD_NAV_ITEMS,
  isNavItemActive,
} from "@/components/shell/navItems";

interface MobileFloatingDockProps {
  pathname: string;
  userName: string | null;
  userInitial: string;
  isSigningOut: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function MobileFloatingDock({
  pathname,
  userName,
  userInitial,
  isSigningOut,
  onOpenAuth,
  onSignOut,
}: MobileFloatingDockProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center justify-between gap-1 rounded-2xl bg-[var(--bg-surface)]/95 p-1.5 shadow-2xl shadow-black/50 backdrop-blur-md md:hidden"
    >
      {DASHBOARD_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(item, pathname);
        const shortLabel =
          item.label === "Focus Timer"
            ? "Timer"
            : item.label === "Study Circles"
              ? "Circles"
              : "Analytics";

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors ${
              active
                ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon
              className={`h-4 w-4 ${
                active ? "text-[var(--accent-primary)]" : "text-current"
              }`}
            />
            <span>{shortLabel}</span>
          </Link>
        );
      })}

      {userName ? (
        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          title={`Signed in as ${userName} — tap to sign out`}
          aria-label="Sign out"
          className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-primary)]/25 text-[9px] font-semibold text-[var(--accent-hover)]">
            {userInitial}
          </span>
          <span className="inline-flex items-center gap-1">
            <span>Sign out</span>
            <LogOut className="h-2.5 w-2.5" />
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenAuth}
          className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-[var(--accent-hover)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
        >
          <UserIcon className="h-4 w-4" />
          <span>Sign in</span>
        </button>
      )}
    </nav>
  );
}
