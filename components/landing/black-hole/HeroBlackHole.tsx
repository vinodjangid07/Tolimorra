"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createRenderer } from "./renderer";

interface HeroBlackHoleProps {
  interactionRef: React.RefObject<HTMLElement | null>;
}

export function HeroBlackHole({ interactionRef }: HeroBlackHoleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webGpuReady, setWebGpuReady] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;

    if (prefersReducedMotion || !hasWebGpu) {
      const id = window.requestAnimationFrame(() => setShowFallback(true));
      return () => window.cancelAnimationFrame(id);
    }

    const renderer = createRenderer({
      canvas,
      interactionTarget: interactionRef.current,
      onReady: () => setWebGpuReady(true),
    });

    void renderer.ready.catch(() => {
      setShowFallback(true);
    });

    return () => {
      renderer.dispose();
    };
  }, [interactionRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#020303]"
    >
      {showFallback ? (
        <div className="flex h-full w-full items-center justify-center lg:justify-end lg:pr-[10%]">
          <Image
            src="/logo.webp"
            alt=""
            width={520}
            height={520}
            priority
            className="h-auto w-[65%] max-w-[440px] select-none object-contain opacity-90"
          />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className={`block h-full w-full transition-opacity duration-700 ${
            webGpuReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Subtle left contrast vignette so hero typography stays sharp */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#020303]/75 via-[#020303]/20 to-transparent" />

      {/* Seamless melt from deep space black hole stage into --bg-canvas */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-[var(--bg-canvas)]" />
    </div>
  );
}
