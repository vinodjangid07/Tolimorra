"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDashboardUser } from "@/components/providers/DashboardUserProvider";
import {
  createCircle,
  deleteCircle,
  fetchMyCircles,
  joinCircleByCode,
  leaveCircle,
} from "@/lib/circles";
import { AuthModal } from "@/components/AuthModal";
import { CreateJoinCircleCards } from "@/components/circles/CreateJoinCircleCards";
import { CircleCard } from "@/components/circles/CircleCard";
import type { Circle } from "@/types/study";

export function CirclesManager() {
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

  const { user, authChecked } = useDashboardUser();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loadedForUserId, setLoadedForUserId] = useState<string | null>(null);

  const [newCircleName, setNewCircleName] = useState("");
  const [inviteCode, setInviteCode] = useState(initialCode);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const loadCircles = useCallback(async () => {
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
    }
  }, []);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;

    let active = true;
    void fetchMyCircles()
      .then((list) => {
        if (active) {
          setCircles(list);
          setErrorMsg(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Could not load study circles.";
        if (msg.includes("Could not find") || msg.includes("42P01")) {
          setErrorMsg(
            "Database functions not found. Run supabase/migrations/0002_circles_rpc.sql in Supabase SQL Editor."
          );
        } else {
          setErrorMsg(msg);
        }
      })
      .finally(() => {
        if (active) setLoadedForUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const visibleCircles = userId ? circles : [];
  const isLoadingCircles = Boolean(userId) && loadedForUserId !== userId;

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
      // Ignore clipboard permission errors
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
      <div className="flex w-full flex-col gap-8 px-4 py-6 sm:px-6 md:px-10 lg:px-12 lg:py-10">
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

            <CreateJoinCircleCards
              newCircleName={newCircleName}
              inviteCode={inviteCode}
              isCreating={isCreating}
              isJoining={isJoining}
              onChangeNewCircleName={setNewCircleName}
              onChangeInviteCode={setInviteCode}
              onCreate={(e) => void handleCreate(e)}
              onJoin={(e) => void handleJoin(e)}
            />

            <section aria-label="Your Circles" className="space-y-4">
              <div className="flex items-baseline gap-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Your Circles
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {visibleCircles.length}{" "}
                  {visibleCircles.length === 1 ? "circle" : "circles"}
                </span>
              </div>

              {isLoadingCircles ? (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="h-56 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
                  <div className="h-56 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
                </div>
              ) : visibleCircles.length === 0 ? (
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
                <div
                  className={
                    visibleCircles.length === 1
                      ? "grid max-w-xl gap-6"
                      : "grid gap-6 md:grid-cols-2"
                  }
                >
                  {visibleCircles.map((circle) => (
                    <CircleCard
                      key={circle.id}
                      circle={circle}
                      isOwner={circle.ownerId === user.id}
                      copiedKey={copiedKey}
                      onCopy={(key, text) => void handleCopy(key, text)}
                      onLeaveOrDelete={(c) => void handleLeaveOrDelete(c)}
                    />
                  ))}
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
