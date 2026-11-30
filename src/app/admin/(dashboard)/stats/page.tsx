import type { Metadata } from "next";
import StatsManager from "@/components/admin/StatsManager";

export const metadata: Metadata = {
  title: "Statistiques | Admin",
  robots: { index: false, follow: false },
};

export default function AdminStatsPage() {
  return <StatsManager />;
}
