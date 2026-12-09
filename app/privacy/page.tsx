import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader } from "@/components/landing/LegalHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Tolimorra keeps your webcam stream private on your device and handles optional account sync data.",
};

const SECTIONS = [
  {
    title: "1. Camera and presence detection",
    body: "Camera mode is strictly optional. When enabled, presence checks run entirely inside your browser. Video frames are never recorded, stored on disk, or sent to Tolimorra or any external server. Pausing the timer, ending a session, or turning camera mode off immediately stops camera hardware access.",
  },
  {
    title: "2. Local storage without an account",
    body: "Solo mode works without signing in. Your study sessions, session labels, and study-day preferences are stored locally in your browser so your history remains available offline.",
  },
  {
    title: "3. Optional account sync and Study Circles",
    body: "If you choose to sign in with Google or Email, Tolimorra stores your account identifier, display name, session timestamps, durations, and Study Circle memberships in our cloud database so you can sync across devices and share live study status with circle members.",
  },
  {
    title: "4. What Study Circle members see",
    body: "Circle members only see your display name, your current session title (if provided), whether you are studying, on a break, or offline, and simultaneous study overlap time. They never see your camera or screen.",
  },
  {
    title: "5. Deleting your data",
    body: "You can delete individual study sessions directly inside the Focus Dashboard, leave or delete Study Circles at any time, or clear browser storage to remove local data.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <LegalHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16 md:px-10 md:py-24">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            Back to home
          </Link>
          <h1 className="font-[family-name:var(--font-instrument-serif)] text-5xl tracking-tight text-[var(--text-primary)] sm:text-6xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Last updated: December 9, 2026
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="rounded-3xl bg-[var(--bg-surface)] p-7 sm:p-9"
            >
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
