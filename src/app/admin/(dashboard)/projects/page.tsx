import type { Metadata } from "next";
import ProjectsList from "@/components/admin/ProjectsList";

export const metadata: Metadata = {
  title: "Projets | Admin",
  robots: { index: false, follow: false },
};

export default function AdminProjectsPage() {
  return <ProjectsList />;
}
