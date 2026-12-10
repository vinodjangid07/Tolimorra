"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createClient } from "@/utils/supabase/client";
import { AuthModal } from "@/components/AuthModal";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingPreloader } from "@/components/landing/LandingPreloader";
import { HeroBlackHole } from "@/components/landing/black-hole/HeroBlackHole";
import { ProductShowcaseSection } from "@/components/landing/ProductShowcaseSection";
import { PrivacySection } from "@/components/landing/PrivacySection";
import { LandingFooter } from "@/components/landing/LandingFooter";

gsap.registerPlugin(ScrollTrigger);

export function LandingExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isStageReady, setIsStageReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (active) setUser(data.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        const nextUser = session?.user ?? null;
        setUser((prev) =>
          (prev?.id ?? null) === (nextUser?.id ?? null) ? prev : nextUser
        );
      }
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
        y: 32,
        opacity: 0,
        duration: 1.05,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });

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

    return () => {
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
  const isAuthenticated = Boolean(user);

  return (
    <>
      <LandingPreloader ready={isStageReady} />
      <div
        ref={rootRef}
        className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      >
        <LandingHeader
          isAuthenticated={isAuthenticated}
          userDisplayName={userDisplayName}
          userInitial={userInitial}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <main className="w-full">
          {/* Full-bleed WebGPU Black Hole Stage */}
          <section
            ref={heroSectionRef}
            data-hero-section
            className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-4 pt-28 pb-12 sm:px-6 sm:pt-32 sm:pb-14 md:px-12 lg:px-16 xl:px-20"
          >
            <HeroBlackHole
              interactionRef={heroSectionRef}
              onStageReady={() => setIsStageReady(true)}
            />

            <div className="relative z-10 max-w-4xl pt-2 lg:pt-8">
              <h1
                data-hero-reveal
                className="font-[family-name:var(--font-instrument-serif)] text-[clamp(3.25rem,7.8vw,7.4rem)] leading-[0.92] tracking-[-0.025em] text-[var(--text-primary)]"
              >
                Quiet hours,{" "}
                <span className="italic text-[var(--accent-hover)]">
                  measured
                </span>{" "}
                <br className="hidden sm:inline" />
                by presence.
              </h1>
            </div>

            <div className="relative z-10 mt-auto flex flex-col justify-between gap-8 pt-36 sm:pt-44 lg:flex-row lg:items-end lg:pt-20">
              <div data-hero-reveal className="max-w-md space-y-6">
                <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                  Keep your camera on your desk, not in a call. Tolimorra
                  tracks honest focus time privately on your screen while
                  friends study alongside you.
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/dashboard"
                    data-flood
                    className="cta-flood inline-flex items-center justify-center rounded-full bg-[var(--accent-primary)] px-8 py-3.5 text-sm font-semibold text-[var(--bg-canvas)]"
                  >
                    <span className="cta-flood__fill" aria-hidden="true" />
                    <span>Start studying</span>
                  </Link>
                  <a
                    href="#overview"
                    className="inline-flex items-center justify-center rounded-full bg-[var(--bg-surface)]/85 px-7 py-3.5 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:bg-[var(--bg-surface-elevated)]"
                  >
                    How it works
                  </a>
                </div>
              </div>
            </div>
          </section>

          <ProductShowcaseSection />

          <PrivacySection />

          <section className="w-full px-6 pt-8 pb-24 md:px-12 lg:px-16 xl:px-20">
            <div
              data-reveal-block
              className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-[var(--bg-surface)] p-10 sm:p-16 lg:flex-row lg:items-center"
            >
              <div className="max-w-2xl">
                <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl tracking-tight text-[var(--text-primary)] sm:text-6xl">
                  Ready for your next quiet hour?
                </h2>
                <p className="mt-4 text-base text-[var(--text-muted)] sm:text-lg">
                  Start immediately with no signup required, or invite close
                  friends when you want company.
                </p>
              </div>

              <Link
                href="/dashboard"
                data-flood
                className="cta-flood inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] px-9 py-4 text-sm font-semibold text-[var(--bg-canvas)]"
              >
                <span className="cta-flood__fill" aria-hidden="true" />
                <span>Start studying</span>
              </Link>
            </div>
          </section>
        </main>

        <LandingFooter />
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
