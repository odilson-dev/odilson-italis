import type { Metadata } from "next";
import EditorialManager from "@/components/admin/EditorialManager";

export const metadata: Metadata = {
  title: "A propos / Hero | Admin",
  robots: { index: false, follow: false },
};

export default function AdminAboutPage() {
  return <EditorialManager />;
}
