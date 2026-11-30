import type { Metadata } from "next";
import AboutManager from "@/components/admin/AboutManager";

export const metadata: Metadata = {
  title: "À propos | Admin",
  robots: { index: false, follow: false },
};

export default function AdminAboutPage() {
  return <AboutManager />;
}
