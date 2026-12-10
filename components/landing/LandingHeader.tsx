"use client";

import { useEffect, useState } from "react";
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
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? "bg-[var(--bg-canvas)]/88 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 md:px-12 lg:px-16 xl:px-20">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-80 sm:gap-3"
        >
          <Image
            src="/logo.webp"
            alt="Tolimorra"
            width={30}
            height={30}
            className="h-7 w-7 shrink-0 rounded-full object-cover"
            priority
          />
          <span>Tolimorra</span>
        </Link>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              aria-label={`${userDisplayName}: Open Dashboard`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)] sm:h-10 sm:w-auto sm:gap-2.5 sm:pr-4 sm:pl-2 sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)]/25 text-xs font-semibold text-[var(--accent-hover)]">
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
              className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)] sm:h-10 sm:px-5 sm:text-sm"
            >
              Sign in
            </button>
          )}

          <Link
            href="/dashboard"
            data-flood
            className="cta-flood inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] sm:h-10 sm:px-6 sm:text-sm"
          >
            <span className="cta-flood__fill" aria-hidden="true" />
            <span>Start studying</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
