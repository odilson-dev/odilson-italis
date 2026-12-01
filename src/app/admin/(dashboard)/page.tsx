import type { Metadata } from "next";
import DashboardOverview from "@/components/admin/DashboardOverview";

export const metadata: Metadata = {
  title: "Tableau de bord | Admin",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <DashboardOverview />;
}
