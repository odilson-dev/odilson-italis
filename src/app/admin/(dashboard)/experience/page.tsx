import type { Metadata } from "next";
import ExperiencesList from "@/components/admin/ExperiencesList";

export const metadata: Metadata = {
  title: "Expérience | Admin",
  robots: { index: false, follow: false },
};

export default function AdminExperiencePage() {
  return <ExperiencesList />;
}
