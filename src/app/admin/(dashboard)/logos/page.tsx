import type { Metadata } from "next";
import ShowcaseLogosList from "@/components/admin/ShowcaseLogosList";

export const metadata: Metadata = {
  title: "Logos | Admin",
  robots: { index: false, follow: false },
};

export default function AdminLogosPage() {
  return <ShowcaseLogosList />;
}
