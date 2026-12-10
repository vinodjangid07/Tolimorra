"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetAndClose = useCallback(() => {
    setEmail("");
    setEmailSent(false);
    setErrorMessage(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        resetAndClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [isOpen, resetAndClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsLoadingGoogle(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) {
        setErrorMessage(error.message);
        setIsLoadingGoogle(false);
      }
    } catch {
      setErrorMessage("Could not initiate Google sign-in. Please try again.");
      setIsLoadingGoogle(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setErrorMessage(null);
    setIsLoadingEmail(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        setEmailSent(true);
      }
    } catch {
      setErrorMessage("Could not send magic link. Please try again.");
    } finally {
      setIsLoadingEmail(false);
    }
  };

  return createPortal(
    <div
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          resetAndClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[var(--bg-surface)] p-7 shadow-2xl shadow-black/70 sm:p-8">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          aria-label="Close sign in dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-7 pr-8">
          <h2
            id="auth-modal-title"
            className="font-[family-name:var(--font-instrument-serif)] text-3xl tracking-tight text-[var(--text-primary)]"
          >
            Sign in to Tolimorra
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Sync your study history across devices and unlock Study Circles.
            Solo mode always works offline without an account.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-2xl bg-[var(--bg-surface-elevated)] px-4 py-3 text-xs text-amber-200"
          >
            {errorMessage}
          </div>
        )}

        {emailSent ? (
          <div className="rounded-2xl bg-[var(--bg-surface-elevated)] p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[var(--accent-hover)]" />
            <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Check your inbox
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              We sent a sign-in link to{" "}
              <span className="font-medium text-[var(--text-primary)]">
                {email}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-5 w-full rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoadingGoogle || isLoadingEmail}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {isLoadingGoogle ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--bg-canvas)]" />
              <span>or with email</span>
              <span className="h-px flex-1 bg-[var(--bg-canvas)]" />
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <div>
                <label htmlFor="auth-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl bg-[var(--bg-surface-elevated)]/80 px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:bg-[var(--bg-surface-elevated)] focus:outline-2 focus:outline-[var(--accent-primary)]"
                />
              </div>
              <button
                type="submit"
                disabled={isLoadingEmail || isLoadingGoogle}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--bg-surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-[var(--bg-canvas)] disabled:opacity-60"
              >
                {isLoadingEmail ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                <span>Send Magic Link</span>
              </button>
            </form>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          Only study timestamps sync. Camera video never leaves your browser.
        </p>
      </div>
    </div>,
    document.body
  );
}
