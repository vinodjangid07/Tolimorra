import Link from "next/link";
import Image from "next/image";

export function LegalHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="flex h-20 w-full items-center justify-between px-6 md:px-12 lg:px-16 xl:px-20">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-80"
        >
          <Image
            src="/logo.webp"
            alt="Tolimorra"
            width={30}
            height={30}
            className="h-7 w-7 rounded-full object-cover"
          />
          <span>Tolimorra</span>
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Start studying
        </Link>
      </div>
    </header>
  );
}
