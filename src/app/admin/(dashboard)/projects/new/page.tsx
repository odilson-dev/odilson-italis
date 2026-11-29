import type { Metadata } from "next";
import Link from "next/link";
import ProjectForm from "@/components/admin/ProjectForm";

export const metadata: Metadata = {
  title: "Nouveau projet | Admin",
  robots: { index: false, follow: false },
};

export default function NewProjectPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/projects"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux projets
        </Link>
        <h2 className="mt-2 admin-card-title">Nouveau projet</h2>
      </div>
      <ProjectForm
        mode="create"
        initial={{
          slug: "",
          titleEn: "",
          titleFr: "",
          descriptionEn: "",
          descriptionFr: "",
          imageStorageId: null,
          imageUrl: null,
          resolvedImageUrl: null,
          bgColor: "",
          githubUrl: "",
          liveUrl: "",
          stars: 0,
          forks: 0,
          stack: "",
          order: 0,
          published: true,
        }}
      />
    </div>
  );
}
