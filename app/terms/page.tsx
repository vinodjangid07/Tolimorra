import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader } from "@/components/landing/LegalHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing your use of the Tolimorra focus timer, analytics dashboard, and Study Circles.",
};

const SECTIONS = [
  {
    title: "1. Using Tolimorra",
    body: "Tolimorra is a personal study timer and focus companion. By accessing or using the application, you agree to use it for lawful personal or educational study tracking.",
  },
  {
    title: "2. Local data and cloud sync",
    body: "Solo sessions saved without an account live solely in your browser storage. Clearing your browser data will remove unsynced local records. If you sign in, we take care to keep synced data available, though you remain responsible for keeping your account credentials secure.",
  },
  {
    title: "3. Study Circles",
    body: "Study Circles are intended for small private groups of up to 12 members. Only share invite codes with people you trust. Circle owners may delete a circle or manage group membership at any time, and members may leave whenever they choose.",
  },
  {
    title: "4. Service availability",
    body: "Tolimorra is provided on an as-available basis. Core local timer functionality continues to work offline even if cloud sync or realtime circle presence is temporarily unreachable.",
  },
  {
    title: "5. Updates to these terms",
    body: "We may refine these terms as Tolimorra evolves. Continued use after an update means you accept the revised terms.",
  },
];

export default function TermsPage() {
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
            Terms of Service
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
