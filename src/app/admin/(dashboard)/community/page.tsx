import type { Metadata } from "next";
import CommunityManager from "@/components/admin/CommunityManager";

export const metadata: Metadata = {
  title: "Communauté | Admin",
  robots: { index: false, follow: false },
};

export default function AdminCommunityPage() {
  return <CommunityManager />;
}
