import type { Metadata } from "next";
import EditorialManager from "@/components/admin/EditorialManager";

export const metadata: Metadata = {
  title: "Hero / À propos / Stats | Admin",
  robots: { index: false, follow: false },
};

export default function AdminAboutPage() {
  return <EditorialManager />;
}
