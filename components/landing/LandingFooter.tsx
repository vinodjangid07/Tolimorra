"use client";

import Link from "next/link";
import Image from "next/image";

export function LandingFooter() {
  return (
    <footer className="w-full bg-[var(--bg-surface)] px-6 py-14 md:px-12 lg:px-16 xl:px-20">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="space-y-3 md:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3">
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
          <p className="max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
            A calm study timer with private desk presence and quiet focus
            circles. Video never leaves your browser.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Product
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Focus Timer
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/circles"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Study Circles
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/analytics"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Analytics
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Project
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Home
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/vinodjangid07/Tolimorra"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col justify-between gap-4 pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
        <p>© 2026 Tolimorra. All rights reserved.</p>
        <p>
          Designed and built by{" "}
          <a
            href="https://github.com/vinodjangid07"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--text-primary)] underline underline-offset-4 transition-colors hover:text-[var(--accent-hover)]"
          >
            Vinod Jangid
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
