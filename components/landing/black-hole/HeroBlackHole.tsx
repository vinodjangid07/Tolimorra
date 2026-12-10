"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "./renderer";

interface HeroBlackHoleProps {
  interactionRef: React.RefObject<HTMLElement | null>;
  onStageReady?: () => void;
}

export function HeroBlackHole({
  interactionRef,
  onStageReady,
}: HeroBlackHoleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onStageReadyRef = useRef(onStageReady);
  const [webGpuReady, setWebGpuReady] = useState(false);
  const [useAmbientFallback, setUseAmbientFallback] = useState(false);

  useEffect(() => {
    onStageReadyRef.current = onStageReady;
  }, [onStageReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;

    if (prefersReducedMotion || !hasWebGpu) {
      const id = window.requestAnimationFrame(() => {
        setUseAmbientFallback(true);
        onStageReadyRef.current?.();
      });
      return () => window.cancelAnimationFrame(id);
    }

    const renderer = createRenderer({
      canvas,
      interactionTarget: interactionRef.current,
      onReady: () => {
        setWebGpuReady(true);
        onStageReadyRef.current?.();
      },
    });

    void renderer.ready.catch(() => {
      setUseAmbientFallback(true);
      onStageReadyRef.current?.();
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
      {useAmbientFallback ? (
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse 46% 32% at 62% 52%, rgba(94, 140, 122, 0.16), rgba(94, 140, 122, 0.04) 45%, transparent 72%)",
          }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          className={`block h-full w-full transition-opacity duration-500 ${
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
