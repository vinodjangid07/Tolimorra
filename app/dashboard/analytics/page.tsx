import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Analytics",
  description:
    "Explore daily focus time, peak hours, streaks, and simultaneous Together Time with friends.",
};

export default function AnalyticsPage() {
  return <AnalyticsDashboard />;
}
