import { Suspense } from "react";
import type { Metadata } from "next";
import { CirclesManager } from "@/components/CirclesManager";
import { CirclesSkeleton } from "@/components/skeletons/DashboardSkeletons";

export const metadata: Metadata = {
  title: "Study Circles",
  description:
    "Create or join quiet study circles with a 6-character invite code and see real-time presence.",
};

export default function CirclesPage() {
  return (
    <Suspense fallback={<CirclesSkeleton />}>
      <CirclesManager />
    </Suspense>
  );
}
