import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)]">
      <Image
        src="/logo.webp"
        alt="Tolimorra"
        width={96}
        height={96}
        className="h-20 w-20 object-contain opacity-90"
      />
      <p className="mt-8 font-mono text-xs uppercase tracking-widest text-[var(--accent-hover)]">
        404
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight sm:text-5xl">
        Outside the orbit.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
        The page you requested does not exist. Return to the landing page or
        open your study dashboard.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="rounded-full bg-[var(--accent-primary)] px-6 py-3 text-xs font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Open Dashboard
        </Link>
        <Link
          href="/"
          className="rounded-full bg-[var(--bg-surface)] px-6 py-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
        >
          Back Home
        </Link>
      </div>
    </main>
  );
}
