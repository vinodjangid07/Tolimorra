"use client";

import { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { buildSessionSyncPayload } from "@/lib/sync";
import type { StudySession } from "@/types/study";

interface SyncInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  latestSession: StudySession | null;
}

export function SyncInspectorModal({
  isOpen,
  onClose,
  userId,
  latestSession,
}: SyncInspectorModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const payload =
    latestSession && userId
      ? buildSessionSyncPayload(latestSession, userId)
      : latestSession
      ? buildSessionSyncPayload(latestSession, "local-preview")
      : null;

  const jsonText = payload ? JSON.stringify(payload, null, 2) : null;

  const handleCopy = async () => {
    if (!jsonText) return;
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-inspector-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl rounded-3xl bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sync inspector"
          className="absolute top-5 right-5 rounded-xl p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="sync-inspector-title"
          className="text-lg font-semibold text-[var(--text-primary)]"
        >
          Synced Data Payload
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
          {userId
            ? "Exact JSON structure synced to Supabase for your most recent session."
            : "You are in local-only mode. Below is the exact JSON structure that would sync if you sign in."}
        </p>

        {jsonText ? (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>study_session + presence_segments</span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent-hover)]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-2xl bg-[var(--bg-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{jsonText}</code>
            </pre>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-[var(--bg-canvas)] p-6 text-center text-xs text-[var(--text-muted)]">
            Record a focus session to inspect its payload here.
          </div>
        )}
      </div>
    </div>
  );
}
