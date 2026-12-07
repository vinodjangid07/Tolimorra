"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  Check,
  Copy,
  Link2,
  LogOut,
  Plus,
  Trash2,
  UserPlus,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  createCircle,
  deleteCircle,
  fetchMyCircles,
  joinCircleByCode,
  leaveCircle,
} from "@/lib/circles";
import { AuthModal } from "@/components/AuthModal";
import type { Circle } from "@/types/study";

export function CirclesManager() {
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [newCircleName, setNewCircleName] = useState("");
  const [inviteCode, setInviteCode] = useState(initialCode);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const loadCircles = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchMyCircles();
      setCircles(list);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not load study circles.";
      if (msg.includes("Could not find") || msg.includes("42P01")) {
        setErrorMsg(
          "Database functions not found. Run supabase/migrations/0002_circles_rpc.sql in Supabase SQL Editor."
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthChecked(true);
      if (nextUser) {
        void loadCircles();
      } else {
        setCircles([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadCircles]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCircleName.trim()) return;
    setErrorMsg(null);
    setIsCreating(true);
    try {
      await createCircle(newCircleName);
      setNewCircleName("");
      await loadCircles();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create circle."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteCode.trim().length !== 6) {
      setErrorMsg("Invite code must be 6 characters.");
      return;
    }
    setErrorMsg(null);
    setIsJoining(true);
    try {
      await joinCircleByCode(inviteCode);
      setInviteCode("");
      await loadCircles();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not join circle."
      );
    } finally {
      setIsJoining(false);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleLeaveOrDelete = async (circle: Circle) => {
    if (!user) return;
    setErrorMsg(null);
    try {
      if (circle.ownerId === user.id) {
        await deleteCircle(circle.id, user.id);
      } else {
        await leaveCircle(circle.id, user.id);
      }
      setCircles((prev) => prev.filter((c) => c.id !== circle.id));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Action could not be completed."
      );
    }
  };

  return (
    <>
      <div className="flex w-full flex-col gap-8 px-6 py-8 md:px-10 lg:px-12 lg:py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Study Circles
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Small groups of friends (up to 12) sharing live study status without
            video.
          </p>
        </div>

        {!authChecked ? (
          <div className="rounded-3xl bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--text-muted)]">
            Checking session...
          </div>
        ) : !user ? (
          <div className="rounded-3xl bg-[var(--bg-surface)] p-10 text-center">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Sign in to use Study Circles
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
              Solo mode works offline with no account. Sign in with Google or
              Email to create circles or join friends with a 6-character code.
            </p>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="mt-6 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Sign in
            </button>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl bg-[var(--bg-surface)] px-5 py-3.5 text-xs text-amber-200"
              >
                {errorMsg}
              </div>
            )}

            {/* Create & Join Row */}
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={(e) => void handleCreate(e)}
                className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
              >
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Create a Circle
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Start a quiet study room and share the 6-character code.
                </p>
                <div className="mt-4 flex gap-2.5">
                  <input
                    type="text"
                    value={newCircleName}
                    onChange={(e) => setNewCircleName(e.target.value)}
                    placeholder="e.g., Late Night Library"
                    maxLength={60}
                    required
                    className="flex-1 rounded-xl bg-[var(--bg-canvas)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-2 focus:outline-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{isCreating ? "Creating..." : "Create"}</span>
                  </button>
                </div>
              </form>

              <form
                onSubmit={(e) => void handleJoin(e)}
                className="rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
              >
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Join with Invite Code
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Enter the 6-character code shared by a friend.
                </p>
                <div className="mt-4 flex gap-2.5">
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) =>
                      setInviteCode(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, "")
                          .slice(0, 6)
                      )
                    }
                    placeholder="ABC234"
                    maxLength={6}
                    required
                    className="flex-1 rounded-xl bg-[var(--bg-canvas)] px-4 py-2.5 font-mono text-sm tracking-widest uppercase text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-2 focus:outline-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    disabled={isJoining || inviteCode.length !== 6}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--bg-canvas)] disabled:opacity-50"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{isJoining ? "Joining..." : "Join"}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Circles List */}
            <section aria-label="Your Circles" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Your Circles
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {circles.length} joined
                </span>
              </div>

              {isLoading ? (
                <div className="rounded-3xl bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-muted)]">
                  Loading circles...
                </div>
              ) : circles.length === 0 ? (
                <div className="rounded-3xl bg-[var(--bg-surface)] p-10 text-center">
                  <p className="text-sm text-[var(--text-primary)]">
                    No circles yet
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Create a circle above or enter a friend&apos;s 6-character
                    invite code.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {circles.map((circle) => {
                    const isOwner = circle.ownerId === user.id;
                    const inviteUrl =
                      typeof window !== "undefined"
                        ? `${window.location.origin}/dashboard/circles?code=${circle.inviteCode}`
                        : `/dashboard/circles?code=${circle.inviteCode}`;

                    return (
                      <div
                        key={circle.id}
                        className="flex flex-col justify-between rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-7"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                                {circle.name}
                              </h3>
                              <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                                {circle.members.length} / {circle.maxMembers}{" "}
                                members
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => void handleLeaveOrDelete(circle)}
                              title={isOwner ? "Delete circle" : "Leave circle"}
                              aria-label={
                                isOwner ? "Delete circle" : "Leave circle"
                              }
                              className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-red-500/15 hover:text-red-300"
                            >
                              {isOwner ? (
                                <Trash2 className="h-4 w-4" />
                              ) : (
                                <LogOut className="h-4 w-4" />
                              )}
                            </button>
                          </div>

                          {/* Invite Code & Share Link */}
                          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--bg-canvas)] p-3">
                            <span className="px-2 font-mono text-sm font-semibold tracking-widest text-[var(--accent-hover)]">
                              {circle.inviteCode}
                            </span>

                            <div className="ml-auto flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopy(
                                    `code-${circle.id}`,
                                    circle.inviteCode
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
                              >
                                {copiedKey === `code-${circle.id}` ? (
                                  <Check className="h-3 w-3 text-[var(--accent-hover)]" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                <span>Code</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopy(`link-${circle.id}`, inviteUrl)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
                              >
                                {copiedKey === `link-${circle.id}` ? (
                                  <Check className="h-3 w-3 text-[var(--accent-hover)]" />
                                ) : (
                                  <Link2 className="h-3 w-3" />
                                )}
                                <span>Link</span>
                              </button>
                            </div>
                          </div>

                          {/* Member Chips */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {circle.members.map((m) => (
                              <span
                                key={m.userId}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] py-1 pr-3 pl-1.5 text-xs text-[var(--text-muted)]"
                              >
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-[10px] font-semibold text-[var(--accent-hover)]">
                                  {m.displayName[0]?.toUpperCase() || "S"}
                                </span>
                                <span className="text-[var(--text-primary)]">
                                  {m.displayName}
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6">
                          <Link
                            href={`/dashboard?circle=${circle.id}`}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
                          >
                            <span>Study in this Circle</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
