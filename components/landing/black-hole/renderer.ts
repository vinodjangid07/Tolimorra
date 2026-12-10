import {
  clock,
  frameLoop,
  surface,
  type FrameLoopHandle,
  type Gpu,
  type Surface,
} from "vgpu";

import {
  createEffects,
  createTargets,
  destroyTargets,
  prewarm,
  renderChain,
  setBindings,
  type Orbit,
} from "./pipeline";

interface RendererOptions {
  canvas: HTMLCanvasElement;
  interactionTarget?: HTMLElement | null;
  onReady?: () => void;
}

interface RenderSize {
  width: number;
  height: number;
  dpr: number;
}

export function createRenderer(options: RendererOptions) {
  let disposed = false;
  let isHeroVisible = true;
  let isTabVisible =
    typeof document === "undefined" ? true : !document.hidden;
  let gpu: Gpu | undefined;
  let loop: FrameLoopHandle | undefined;
  let canvasSurface: Surface | undefined;
  let effects: ReturnType<typeof createEffects> | undefined;
  let targets: ReturnType<typeof createTargets> | undefined;
  let input: ReturnType<typeof installOrbitInput> | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let intersectionObserver: IntersectionObserver | undefined;
  let resizeFrame = 0;
  let pendingSize: RenderSize | undefined;
  let lastDpr = typeof window === "undefined" ? 1 : window.devicePixelRatio;

  const applyResize = () => {
    resizeFrame = 0;
    const size = pendingSize;
    pendingSize = undefined;
    if (
      disposed ||
      !size ||
      !gpu ||
      !effects ||
      !targets ||
      !canvasSurface
    ) {
      return;
    }

    try {
      const previousTargets = targets;
      const nextTargets = createTargets(gpu, [
        Math.max(1, Math.round(size.width * size.dpr)),
        Math.max(1, Math.round(size.height * size.dpr)),
      ]);

      try {
        setBindings(effects, nextTargets);
      } catch (error) {
        destroyTargets(nextTargets);
        throw error;
      }

      targets = nextTargets;
      destroyTargets(previousTargets);
    } catch (error) {
      fail(error);
    }
  };

  const resize = (size: RenderSize) => {
    if (disposed || size.width <= 0 || size.height <= 0) return;
    pendingSize = size;
    if (!resizeFrame) resizeFrame = requestAnimationFrame(applyResize);
  };

  const measure = () => {
    const rect = options.canvas.getBoundingClientRect();
    resize({
      width: rect.width,
      height: rect.height,
      dpr: Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
    });
  };

  const onWindowResize = () => {
    if (window.devicePixelRatio === lastDpr) return;
    lastDpr = window.devicePixelRatio;
    measure();
  };

  const onVisibilityChange = () => {
    isTabVisible = !document.hidden;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", onWindowResize);
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
    loop?.stop();
    input?.dispose();
    if (targets) {
      destroyTargets(targets);
      targets = undefined;
    }
    gpu?.dispose();
  };

  const initialize = async () => {
    const { init } = await import("vgpu");
    if (disposed) return;

    const nextGpu = await init();
    if (disposed) {
      nextGpu.dispose();
      return;
    }

    gpu = nextGpu;
    canvasSurface = surface(gpu, options.canvas, { dpr: [1, 1.5] });
    targets = createTargets(gpu, canvasSurface.size);
    effects = createEffects(gpu, targets);
    setBindings(effects, targets);
    await prewarm(effects, targets, canvasSurface);
    if (disposed) return;

    input = installOrbitInput(options.interactionTarget ?? options.canvas);
    resizeObserver =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    resizeObserver?.observe(options.canvas);

    intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) isHeroVisible = entry.isIntersecting;
            },
            { threshold: 0.02 }
          );
    intersectionObserver?.observe(options.canvas);

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    measure();

    const gpuClock = clock(gpu);
    let renderedFirstFrame = false;

    loop = frameLoop(gpu, (currentFrame) => {
      if (disposed || !effects || !targets || !canvasSurface || !input) return;
      if (renderedFirstFrame && (!isHeroVisible || !isTabVisible)) return;

      effects.scene.set({
        params: { pointer: input.update(gpuClock.time), time: gpuClock.time },
      });
      renderChain(currentFrame, effects, targets, canvasSurface);
      if (!renderedFirstFrame) {
        renderedFirstFrame = true;
        options.onReady?.();
      }
    });
  };

  function fail(error: unknown): never {
    dispose();
    throw error;
  }

  const ready = initialize().catch((error: unknown) => {
    if (disposed) return;
    fail(error);
  });

  return { ready, resize, dispose };
}

function installOrbitInput(targetEl: HTMLElement) {
  let yaw = 0;
  let pitch = 0.08;
  let targetYaw = 0;
  let targetPitch = 0.08;
  let hasPointer = false;

  const move = (event: PointerEvent) => {
    if (!event.isPrimary || event.pointerType === "touch") return;
    hasPointer = true;
    const rect = targetEl.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width))
    );
    const y = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height))
    );
    targetYaw = (0.5 - x) * Math.PI * 0.5;
    targetPitch = Math.max(
      -Math.PI * 0.22,
      Math.min(Math.PI * 0.3, 0.08 + (y - 0.5) * Math.PI * 0.3)
    );
  };

  const leave = () => {
    hasPointer = false;
  };

  targetEl.addEventListener("pointermove", move, { passive: true });
  targetEl.addEventListener("pointerleave", leave, { passive: true });

  return {
    update(timeSec: number): Orbit {
      if (!hasPointer) {
        targetYaw = Math.sin(timeSec * 0.24) * 0.07;
        targetPitch = 0.08 + Math.cos(timeSec * 0.18) * 0.025;
      }
      yaw += (targetYaw - yaw) * 0.06;
      pitch += (targetPitch - pitch) * 0.06;
      return [yaw, pitch];
    },
    dispose() {
      targetEl.removeEventListener("pointermove", move);
      targetEl.removeEventListener("pointerleave", leave);
    },
  };
}
