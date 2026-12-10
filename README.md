<p align="center">
  <img src="./public/logo.webp" width="64" height="64" alt="Tolimorra logo" />
</p>

<h1 align="center">Tolimorra</h1>

<p align="center">
  Quiet hours, measured by presence.<br />
  <a href="https://tolimorra.vinodjangid.site"><strong>tolimorra.vinodjangid.site</strong></a>
</p>

<p align="center">
  <img src="./public/og-image.webp" width="100%" alt="Tolimorra preview" />
</p>

Tolimorra is a calm, offline-first study timer built to help you track real desk hours and study alongside friends without turning on a video call.

---

## Why it exists

Most study rooms either turn into distracting group video calls or timers that keep counting long after you leave your desk. Tolimorra keeps your camera private on your desk, handles storage offline first, and shares only your live study status with your circle.

## What it does

- **Offline-first solo timer:** Start a session right away without an account. Records save locally in your browser and persist across reloads.
- **Private desk presence:** Optional camera mode checks presence locally in WebAssembly using self-hosted model files. No frames are stored or uploaded, and pausing or ending a session shuts off camera access immediately.
- **Quiet study circles:** Create or join small groups (up to 12 people) with a 6-character invite code. Friends see whether you are studying, on a break, or offline, never your video or screen.
- **Honest analytics:** Track daily focus, simultaneous overlap time with friends, streaks, peak focus hours, and custom study-day rollover (midnight to 6 AM).
- **Cross-device sync:** Sign in with Google or Email anytime to back up sessions and claim earlier offline work.

## Under the hood

Built as a fast, client-first web app with a focus on privacy and smooth rendering:

- **Framework:** Next.js 16 (App Router, Turbopack), React 19 with React Compiler enabled, TypeScript, Tailwind CSS v4
- **Hero visual:** Custom 4-pass WebGPU raymarched black-hole and HDR bloom shader written in WGSL (`vgpu`), dynamically scaled and paused offscreen with `IntersectionObserver`
- **On-device vision:** Dynamically loaded `@mediapipe/tasks-vision` (BlazeFace) running at 1 FPS with direct hardware track shutdown on pause/exit
- **Storage & sync:** IndexedDB (`idb`) paired with Supabase Postgres, Realtime Presence, tombstone deletes, and deduplicated background sync
- **Charts & testing:** Dynamically imported Recharts (`ssr: false`), GSAP + Lenis smooth scrolling, and Vitest unit coverage for interval overlap math and offline sync

---

Built by [Vinod Jangid](https://github.com/vinodjangid07).
