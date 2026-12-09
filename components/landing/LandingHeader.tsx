"use client";

import Link from "next/link";
import Image from "next/image";

interface LandingHeaderProps {
  isAuthenticated: boolean;
  userDisplayName: string;
  userInitial: string;
  onOpenAuth: () => void;
}

export function LandingHeader({
  isAuthenticated,
  userDisplayName,
  userInitial,
  onOpenAuth,
}: LandingHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-[var(--bg-canvas)]/88 backdrop-blur-md">
      <div className="flex h-20 w-full items-center justify-between px-6 md:px-12 lg:px-16 xl:px-20">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-80"
        >
          <Image
            src="/logo.webp"
            alt="Tolimorra"
            width={30}
            height={30}
            className="h-7 w-7 rounded-full object-cover"
            priority
          />
          <span>Tolimorra</span>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--bg-surface)] py-1.5 pr-4 pl-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary)]/25 text-xs font-semibold text-[var(--accent-hover)]">
                {userInitial}
              </span>
              <span className="hidden max-w-[140px] truncate sm:inline">
                {userDisplayName}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-full bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              Sign in
            </button>
          )}

          <Link
            href="/dashboard"
            data-flood
            className="cta-flood inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--bg-canvas)]"
          >
            <span className="cta-flood__fill" aria-hidden="true" />
            <span>Start studying</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
