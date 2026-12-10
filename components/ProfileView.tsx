"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User as UserIcon } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useDashboardUser } from "@/components/providers/DashboardUserProvider";
import { AuthModal } from "@/components/AuthModal";
import { getAllSessions, getPreferences, savePreferences } from "@/lib/db";
import { pushDayStartPreference } from "@/lib/sync";
import { formatHumanDuration } from "@/lib/time";

const DAY_START_OPTIONS = [
  { label: "12 AM", value: 0 },
  { label: "2 AM", value: 2 },
  { label: "4 AM", value: 4 },
  { label: "5 AM", value: 5 },
  { label: "6 AM", value: 6 },
];

export function ProfileView() {
  const { user, authChecked } = useDashboardUser();
  const router = useRouter();

  const [dayStartHour, setDayStartHour] = useState<number>(0);
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [totalFocusMs, setTotalFocusMs] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([getAllSessions(), getPreferences()])
      .then(([sessions, prefs]) => {
        if (!active) return;
        setSessionCount(sessions.length);
        setTotalFocusMs(
          sessions.reduce((sum, s) => sum + s.focusDurationMs, 0)
        );
        setDayStartHour(prefs.dayStartHour);
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDayStartChange = async (hour: number) => {
    setDayStartHour(hour);
    await savePreferences({ dayStartHour: hour });
    if (user) {
      await pushDayStartPreference(user.id, hour);
    }
  };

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

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Study Account";

  const initial = displayName[0]?.toUpperCase() || "U";

  return (
    <>
      <div className="flex w-full flex-col gap-8 px-4 py-6 sm:px-6 md:px-10 lg:px-12 lg:py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Profile &amp; Preferences
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Manage your account sync, study day rollover, and all-time local
            totals.
          </p>
        </div>

        {/* Account Card */}
        <section className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-8">
          {!authChecked ? (
            <div className="h-16 animate-pulse rounded-2xl bg-[var(--bg-canvas)]" />
          ) : user ? (
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-base font-semibold text-[var(--accent-hover)]">
                  {initial}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-[var(--text-primary)]">
                    {displayName}
                  </h2>
                  {user.email && (
                    <p className="truncate text-sm text-[var(--text-muted)]">
                      {user.email}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-[var(--accent-hover)]">
                    Cloud sync enabled
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={isSigningOut}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--bg-surface-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-[var(--bg-canvas)] disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--bg-canvas)] text-[var(--accent-hover)]">
                  <UserIcon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Local-only mode
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Sessions stay on this device. Sign in to sync across devices
                    and join Study Circles.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Sign in
              </button>
            </div>
          )}
        </section>

        {/* Preferences & All-time Summary */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Study day rollover
              </h3>
              <p className="mt-1.5 max-w-xl text-sm text-[var(--text-muted)]">
                Choose when late-night sessions roll over to the next study day
                across your timer and analytics.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Study day rollover hour"
              className="mt-6 flex flex-wrap gap-2"
            >
              {DAY_START_OPTIONS.map((opt) => {
                const active = dayStartHour === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => void handleDayStartChange(opt.value)}
                    className={`rounded-xl px-4 py-2.5 font-mono text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--bg-canvas)]"
                        : "bg-[var(--bg-surface-elevated)]/65 text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                All-time ledger
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Cumulative focus stored across every recorded session.
              </p>
            </div>

            {isLoaded ? (
              <div className="mt-6 flex items-end justify-between gap-4">
                <div className="flex items-baseline gap-8">
                  <div>
                    <span className="font-mono text-3xl font-semibold text-[var(--accent-hover)] tabular-nums">
                      {formatHumanDuration(totalFocusMs)}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      All-time focus
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
                      {sessionCount}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {sessionCount === 1 ? "Session" : "Sessions"}
                    </span>
                  </div>
                </div>

                <Link
                  href="/dashboard/analytics"
                  className="text-xs font-medium text-[var(--accent-hover)] transition-colors hover:text-[var(--text-primary)]"
                >
                  View Analytics
                </Link>
              </div>
            ) : (
              <div className="mt-6 h-12 animate-pulse rounded-xl bg-[var(--bg-canvas)]" />
            )}
          </section>
        </div>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
