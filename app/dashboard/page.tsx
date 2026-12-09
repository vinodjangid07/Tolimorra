import { Suspense } from "react";
import type { Metadata } from "next";
import { StudyWorkspace } from "@/components/StudyWorkspace";
import { WorkspaceSkeleton } from "@/components/skeletons/DashboardSkeletons";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your offline-first study timer, on-device presence detector, and local session log.",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <StudyWorkspace />
    </Suspense>
  );
}
