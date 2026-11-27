import type { Metadata } from "next";
import SkillsManager from "@/components/admin/SkillsManager";

export const metadata: Metadata = {
  title: "Competences | Admin",
  robots: { index: false, follow: false },
};

export default function AdminSkillsPage() {
  return <SkillsManager />;
}
