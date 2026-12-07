import type { Metadata } from "next";
import { LandingExperience } from "@/components/LandingExperience";

export const metadata: Metadata = {
  title: "Tolimorra | Quiet Hours, Measured by Presence",
  description:
    "Study quietly with friends. On-device webcam presence detection records your real focus minutes while video never leaves your browser.",
};

export default function HomePage() {
  return <LandingExperience />;
}
