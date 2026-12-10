import type { Metadata } from "next";
import { ProfileView } from "@/components/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Manage your Tolimorra account, cloud sync status, and study-day rollover preferences.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
