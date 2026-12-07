"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { User } from "@supabase/supabase-js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createClient } from "@/utils/supabase/client";
import { AuthModal } from "@/components/AuthModal";
import { GraceBufferSimulator } from "@/components/GraceBufferSimulator";

gsap.registerPlugin(ScrollTrigger);

const ARCHITECTURE_ITEMS = [
  {
    index: "01",
    title: "On-device vision",
    metric: "1 FPS · 320×240",
    summary:
      "Google MediaPipe BlazeFace runs inside browser WebAssembly using self-hosted model weights. Camera frames stay in local memory and never touch a network socket.",
  },
  {
    index: "02",
    title: "Hardware cutoff",
    metric: "0 ms linger",
    summary:
      "Pausing a timer, ending a session, or toggling camera detection off immediately stops every media stream track and shuts down your webcam indicator light.",
  },
  {
    index: "03",
    title: "Zero image storage",
    metric: "0 bytes saved",
    summary:
      "No snapshots, thumbnails, or frame buffers are ever written to IndexedDB, local storage, or remote servers. Only timestamps and presence segments exist.",
  },
  {
    index: "04",
    title: "Offline-first persistence",
    metric: "IndexedDB",
    summary:
      "Open the workspace and start studying immediately without creating an account. Sign in later with Google or Email only if you want multi-device sync.",
  },
  {
    index: "05",
    title: "Quiet study circles",
    metric: "6-char invite",
    summary:
      "Create a circle once and share a six character invite code. Friends see only a live status signal: studying, on a break, or offline.",
  },
];

export function LandingExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroLogoRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [awayMinutes, setAwayMinutes] = useState<number>(5);
  const [friendOffsetMinutes, setFriendOffsetMinutes] = useState<number>(20);
  const [activeArchIndex, setActiveArchIndex] = useState<number>(0);

  const sessionMinutes = 60;
  const focusMinutes = Math.max(0, sessionMinutes - awayMinutes);
  const friendStart = friendOffsetMinutes;
  const friendEnd = friendStart + 70;
  const overlapWindow = Math.max(
    0,
    Math.min(60, friendEnd) - Math.max(0, friendStart)
  );
  const togetherMinutes = Math.max(
    0,
    Math.round(overlapWindow - (awayMinutes * overlapWindow) / 60)
  );

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (active) setUser(data.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    const cleanups: (() => void)[] = [];
    if (!prefersReducedMotion && !isTouch) {
      document.querySelectorAll<HTMLElement>("[data-flood]").forEach((btn) => {
        const fill = btn.querySelector<HTMLElement>(".cta-flood__fill");
        if (!fill) return;

        let isClosed = true;
        const coords = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          return `${e.clientX - r.left}px ${e.clientY - r.top}px`;
        };

        const onEnter = (e: PointerEvent) => {
          const at = coords(e);
          if (isClosed) gsap.set(fill, { clipPath: `circle(0% at ${at})` });
          isClosed = false;
          gsap.to(fill, {
            clipPath: `circle(150% at ${at})`,
            duration: 0.55,
            ease: "power3.out",
            overwrite: true,
          });
        };

        const onLeave = (e: PointerEvent) => {
          const at = coords(e);
          gsap.to(fill, {
            clipPath: `circle(0% at ${at})`,
            duration: 0.45,
            ease: "power3.out",
            overwrite: true,
            onComplete: () => {
              isClosed = true;
            },
          });
        };

        btn.addEventListener("pointerenter", onEnter);
        btn.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          btn.removeEventListener("pointerenter", onEnter);
          btn.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    if (prefersReducedMotion) {
      return () => cleanups.forEach((fn) => fn());
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        y: 36,
        opacity: 0,
        duration: 1.05,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      if (heroLogoRef.current) {
        gsap.to(heroLogoRef.current, {
          scale: 1.025,
          duration: 4.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(heroLogoRef.current, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-hero-section]",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-reveal-block]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        });
      });
    }, rootRef);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !heroLogoRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(heroLogoRef.current, {
        x: nx * 16,
        y: ny * 12,
        duration: 1.1,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cleanups.forEach((fn) => fn());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const userDisplayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Account";

  const userInitial = userDisplayName[0]?.toUpperCase() || "U";

  return (
    <>
      <div
        ref={rootRef}
        className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      >
        {/* Minimal Fixed Header */}
        <header className="fixed inset-x-0 top-0 z-40 bg-[var(--bg-canvas)]/88 backdrop-blur-md">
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
                priority
              />
              <span>Tolimorra</span>
            </Link>

            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[var(--bg-surface)] py-1.5 pr-4 pl-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-primary)]/25 text-[11px] font-semibold text-[var(--accent-hover)]">
                    {userInitial}
                  </span>
                  <span className="hidden max-w-[140px] truncate sm:inline">
                    {userDisplayName}
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="rounded-full bg-[var(--bg-surface)] px-5 py-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                >
                  Sign in
                </button>
              )}

              <Link
                href="/dashboard"
                data-flood
                className="cta-flood inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-[13px] font-semibold tracking-wide text-[var(--bg-canvas)]"
              >
                <span className="cta-flood__fill" aria-hidden="true" />
                <span>Open Dashboard</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="w-full">
          {/* hero */}
          <section
            data-hero-section
            className="relative flex min-h-screen w-full items-center px-6 pt-24 pb-16 md:px-12 lg:px-16 xl:px-20"
          >
            <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <h1
                  data-hero-reveal
                  className="font-[family-name:var(--font-instrument-serif)] text-[clamp(3.25rem,7.2vw,7.5rem)] leading-[0.94] tracking-tight text-[var(--text-primary)]"
                >
                  Quiet hours,{" "}
                  <span className="italic text-[var(--accent-hover)]">
                    measured
                  </span>{" "}
                  by presence.
                </h1>

                <p
                  data-hero-reveal
                  className="mt-8 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-xl"
                >
                  Start a study timer and keep your camera on your desk, not in
                  a call. Tolimorra verifies presence directly inside your
                  browser and logs honest focus minutes while friends study
                  quietly alongside you.
                </p>

                <div
                  data-hero-reveal
                  className="mt-10 flex flex-wrap items-center gap-4"
                >
                  <Link
                    href="/dashboard"
                    data-flood
                    className="cta-flood inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-9 py-4 text-sm font-semibold text-[var(--bg-canvas)]"
                  >
                    <span className="cta-flood__fill" aria-hidden="true" />
                    <span>Start Studying Now</span>
                  </Link>
                  <a
                    href="#simulator"
                    className="inline-flex items-center justify-center rounded-full bg-[var(--bg-surface)] px-8 py-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                  >
                    Try the live time ledger
                  </a>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-5">
                <div
                  ref={heroLogoRef}
                  data-hero-reveal
                  className="relative flex aspect-square w-full max-w-[360px] items-center justify-center sm:max-w-[460px] lg:max-w-[540px] will-change-transform"
                >
                  <Image
                    src="/logo.webp"
                    alt="Tolimorra sculpted accretion ring mark"
                    width={560}
                    height={560}
                    priority
                    className="h-auto w-full select-none object-contain"
                  />
                </div>
              </div>
            </div>
          </section>

          <section
            id="simulator"
            className="w-full bg-[var(--bg-surface)] px-6 py-24 md:px-12 lg:px-16 xl:px-20 sm:py-32"
          >
            <div data-reveal-block className="max-w-3xl">
              <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight text-[var(--text-primary)] sm:text-6xl">
                Test how every minute is counted.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                Experience both core mechanics live below before opening your
                workspace: the 15 second grace buffer and circle overlap math.
              </p>
            </div>

            <div className="mt-14 grid w-full gap-8 lg:grid-cols-12">
              <GraceBufferSimulator />

              <div
                data-reveal-block
                className="flex flex-col justify-between rounded-3xl bg-[var(--bg-canvas)] p-8 sm:p-10 lg:col-span-7"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      Together Time Overlap Calibrator
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      Adjust your break duration and when your friend joins the
                      circle.
                    </p>
                  </div>

                  <div className="flex items-baseline gap-6 font-mono tabular-nums">
                    <div>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        Focus
                      </span>
                      <span className="text-xl font-semibold text-[var(--text-primary)]">
                        {focusMinutes}m
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        Away
                      </span>
                      <span className="text-xl font-semibold text-[var(--text-muted)]">
                        {awayMinutes}m
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[var(--accent-hover)]">
                        Together
                      </span>
                      <span className="text-xl font-semibold text-[var(--accent-hover)]">
                        {togetherMinutes}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="my-8 space-y-6">
                  <div className="flex justify-between font-mono text-xs text-[var(--text-muted)]">
                    <span>09:00</span>
                    <span>09:30</span>
                    <span>10:00</span>
                    <span>10:30</span>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-[var(--text-primary)]">
                        You (09:00 to 10:00)
                      </span>
                      <span className="font-mono text-[var(--accent-hover)]">
                        {focusMinutes}m present
                      </span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-150"
                        style={{ width: "66.6%" }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-[var(--text-primary)]">
                        Friend in Circle (70m)
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">
                        +{friendOffsetMinutes}m offset
                      </span>
                    </div>
                    <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className="absolute top-0 h-full rounded-full bg-[var(--bg-surface-elevated)] transition-[left] duration-150"
                        style={{
                          left: `${(friendOffsetMinutes / 90) * 100}%`,
                          width: `${(70 / 90) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-[var(--accent-hover)]">
                        Simultaneous Overlap
                      </span>
                      <span className="font-mono font-semibold text-[var(--accent-hover)]">
                        {togetherMinutes}m together
                      </span>
                    </div>
                    <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className="absolute top-0 h-full rounded-full bg-[var(--accent-hover)] transition-all duration-150"
                        style={{
                          left: `${(Math.max(0, friendOffsetMinutes) / 90) * 100}%`,
                          width: `${(overlapWindow / 90) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Interactive Sliders */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block space-y-2 text-xs text-[var(--text-muted)]">
                    <div className="flex justify-between">
                      <span>Your away minutes</span>
                      <span className="font-mono text-[var(--text-primary)]">
                        {awayMinutes}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={awayMinutes}
                      onChange={(e) => setAwayMinutes(Number(e.target.value))}
                      className="w-full accent-[var(--accent-primary)] cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-2 text-xs text-[var(--text-muted)]">
                    <div className="flex justify-between">
                      <span>Friend start offset</span>
                      <span className="font-mono text-[var(--text-primary)]">
                        +{friendOffsetMinutes}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={45}
                      value={friendOffsetMinutes}
                      onChange={(e) =>
                        setFriendOffsetMinutes(Number(e.target.value))
                      }
                      className="w-full accent-[var(--accent-primary)] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* 3. PHILOSOPHY*/}
          <section
            id="philosophy"
            className="w-full px-6 py-28 md:px-12 lg:px-16 xl:px-20 sm:py-36"
          >
            <div className="grid w-full gap-12 lg:grid-cols-12">
              <div data-reveal-block className="lg:col-span-5">
                <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl leading-[1.02] tracking-tight text-[var(--text-primary)] sm:text-6xl">
                  Named for{" "}
                  <span className="italic text-[var(--accent-hover)]">
                    Toliman
                  </span>{" "}
                  and{" "}
                  <span className="italic text-[var(--accent-hover)]">
                    hora
                  </span>
                  .
                </h2>
              </div>

              <div
                data-reveal-block
                className="space-y-8 text-lg leading-relaxed text-[var(--text-muted)] sm:text-2xl lg:col-span-7"
              >
                <p className="text-[var(--text-primary)]">
                  Toliman is one of the closest stars to our sun; hora is the
                  classical word for hour. Tolimorra treats study time as an
                  unhurried, shared orbit rather than a noisy video call.
                </p>
                <p className="text-base sm:text-lg">
                  Start solo offline with zero account required, or invite close
                  friends into a circle using a six character code. Choose when
                  your study day resets, such as midnight or 4:00 AM, and edit
                  or remove any session whenever you need to adjust a record.
                </p>
              </div>
            </div>
          </section>

          <section
            id="architecture"
            className="w-full bg-[var(--bg-surface)] px-6 py-24 md:px-12 lg:px-16 xl:px-20 sm:py-32"
          >
            <div
              data-reveal-block
              className="mb-14 flex flex-wrap items-end justify-between gap-6"
            >
              <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight text-[var(--text-primary)] sm:text-6xl">
                Built for privacy at the hardware level.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
                Select or hover any layer to inspect how Tolimorra protects your
                camera stream and local study data.
              </p>
            </div>

            <div className="space-y-2">
              {ARCHITECTURE_ITEMS.map((item, idx) => {
                const isActive = activeArchIndex === idx;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onMouseEnter={() => setActiveArchIndex(idx)}
                    onFocus={() => setActiveArchIndex(idx)}
                    onClick={() => setActiveArchIndex(idx)}
                    className={`group w-full rounded-2xl px-6 py-6 text-left transition-colors duration-300 sm:px-8 ${
                      isActive
                        ? "bg-[var(--bg-canvas)]"
                        : "bg-transparent hover:bg-[var(--bg-canvas)]/55"
                    }`}
                  >
                    <div className="grid items-center gap-4 lg:grid-cols-12">
                      <div className="flex items-center gap-6 lg:col-span-5">
                        <span className="font-mono text-xs text-[var(--accent-hover)]">
                          {item.index}
                        </span>
                        <span className="text-lg font-medium text-[var(--text-primary)] sm:text-xl">
                          {item.title}
                        </span>
                      </div>

                      <div className="lg:col-span-5">
                        <p
                          className={`text-sm leading-relaxed transition-colors duration-300 ${
                            isActive
                              ? "text-[var(--text-muted)]"
                              : "text-[var(--text-muted)]/60"
                          }`}
                        >
                          {item.summary}
                        </p>
                      </div>

                      <div className="flex justify-start lg:col-span-2 lg:justify-end">
                        <span className="font-mono text-xs text-[var(--accent-hover)]">
                          {item.metric}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="w-full px-6 py-28 md:px-12 lg:px-16 xl:px-20 sm:py-36">
            <div
              data-reveal-block
              className="flex flex-col items-start justify-between gap-12 rounded-3xl bg-[var(--bg-surface)] p-10 sm:p-16 lg:flex-row lg:items-center"
            >
              <div className="max-w-2xl">
                <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight text-[var(--text-primary)] sm:text-6xl">
                  Begin your Star Hour.
                </h2>
                <p className="mt-4 text-base text-[var(--text-muted)] sm:text-lg">
                  No account wall. Open the workspace and start studying offline
                  immediately.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/dashboard"
                    data-flood
                    className="cta-flood inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-9 py-4 text-sm font-semibold text-[var(--bg-canvas)]"
                  >
                    <span className="cta-flood__fill" aria-hidden="true" />
                    <span>Open Dashboard</span>
                  </Link>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => setIsAuthOpen(true)}
                      className="inline-flex items-center justify-center rounded-full bg-[var(--bg-canvas)] px-7 py-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                    >
                      Sign in to sync
                    </button>
                  )}
                </div>
              </div>

              <Image
                src="/logo.webp"
                alt="Tolimorra sculpted mark"
                width={200}
                height={200}
                className="h-36 w-36 shrink-0 select-none object-contain sm:h-44 sm:w-44"
              />
            </div>
          </section>
        </main>

        <footer className="w-full bg-[var(--bg-surface)] px-6 py-14 md:px-12 lg:px-16 xl:px-20">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.webp"
                alt="Tolimorra"
                width={26}
                height={26}
                className="h-6 w-6 rounded-full object-cover"
              />
              <div>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Tolimorra
                </span>
                <p className="text-xs text-[var(--text-muted)]">
                  On-device study presence. Video never leaves your browser.
                </p>
              </div>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-7 text-sm text-[var(--text-muted)]"
            >
              <Link
                href="/dashboard"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Dashboard
              </Link>
              <a
                href="#simulator"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Time Ledger
              </a>
              <a
                href="#architecture"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Privacy
              </a>
              {!user && (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  Sign in
                </button>
              )}
            </nav>
          </div>
        </footer>
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
