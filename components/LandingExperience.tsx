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
import { LandingHeader } from "@/components/landing/LandingHeader";
import { ProductShowcaseSection } from "@/components/landing/ProductShowcaseSection";
import { PrivacySection } from "@/components/landing/PrivacySection";
import { LandingFooter } from "@/components/landing/LandingFooter";

gsap.registerPlugin(ScrollTrigger);

export function LandingExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroLogoRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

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
  const isAuthenticated = Boolean(user);

  return (
    <>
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
                  Keep your camera on your desk, not in a call. Tolimorra tracks
                  honest study time privately on your screen and lets friends
                  work quietly alongside you.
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
                    <span>Start studying</span>
                  </Link>
                  <a
                    href="#overview"
                    className="inline-flex items-center justify-center rounded-full bg-[var(--bg-surface)] px-8 py-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                  >
                    How it works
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
                    alt="Tolimorra mark"
                    width={560}
                    height={560}
                    priority
                    className="h-auto w-full select-none object-contain"
                  />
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
