"use client";

import { useCallback, useEffect, useState } from "react";
import { X, Mail, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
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
      if (e.key === "Escape") resetAndClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, resetAndClose]);

  if (!isOpen) return null;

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

  return (
    <div
      onClick={resetAndClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-ash bg-basalt p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-stone transition-colors hover:bg-ash/50 hover:text-chalk"
          aria-label="Close sign in dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6">
          <h2 id="auth-modal-title" className="text-lg font-semibold text-chalk">
            Sync your Star Hours
          </h2>
          <p className="mt-1.5 text-sm text-stone leading-relaxed">
            Sign in to back up your local sessions across devices and join study
            circles. Solo mode always works without an account.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {errorMessage}
          </div>
        )}

        {emailSent ? (
          <div className="rounded-xl border border-sage/30 bg-sage/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-seafoam" />
            <h3 className="mt-3 text-sm font-medium text-chalk">
              Check your inbox
            </h3>
            <p className="mt-1 text-xs text-stone">
              We sent a sign-in link to{" "}
              <span className="font-medium text-chalk">{email}</span>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-4 w-full rounded-xl bg-ash px-4 py-2 text-xs font-medium text-chalk transition-colors hover:bg-ash/80"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoadingGoogle || isLoadingEmail}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-obsidian transition-colors hover:bg-seafoam disabled:opacity-60"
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
              Continue with Google
            </button>

            <div className="relative flex items-center py-1">
              <div className="grow border-t border-ash" />
              <span className="mx-3 shrink text-xs text-stone">or</span>
              <div className="grow border-t border-ash" />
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
                  className="w-full rounded-xl border border-ash bg-obsidian px-3.5 py-2.5 text-sm text-chalk placeholder:text-stone/60 focus:border-sage focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isLoadingEmail || isLoadingGoogle}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-ash bg-obsidian px-4 py-2.5 text-sm font-medium text-chalk transition-colors hover:border-sage/60 hover:bg-ash/40 disabled:opacity-60"
              >
                {isLoadingEmail ? (
                  <Loader2 className="h-4 w-4 animate-spin text-sage" />
                ) : (
                  <Mail className="h-4 w-4 text-sage" />
                )}
                Send Magic Link
              </button>
            </form>
          </div>
        )}

        <div className="mt-5 flex items-center gap-2 border-t border-ash pt-4 text-xs text-stone">
          <ShieldCheck className="h-4 w-4 shrink-0 text-sage" />
          <span>Only timestamps and presence segments sync. Video never leaves your device.</span>
        </div>
      </div>
    </div>
  );
}
