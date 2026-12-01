import type { Metadata } from "next";
import HeroManager from "@/components/admin/HeroManager";

export const metadata: Metadata = {
  title: "Hero | Admin",
  robots: { index: false, follow: false },
};

export default function AdminHeroPage() {
  return <HeroManager />;
}
