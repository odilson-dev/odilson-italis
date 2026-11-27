"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import ProjectForm from "@/components/admin/ProjectForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const projectId = id as Id<"projects">;
  const project = useQuery(api.projects.get, { id: projectId });

  if (project === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (project === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Projet introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/projects" className="admin-btn-primary">
            Retour
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/projects"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux projets
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier le projet</h2>
      </div>
      <ProjectForm
        mode="edit"
        projectId={project._id}
        initial={{
          slug: project.slug,
          titleEn: project.title.en,
          titleFr: project.title.fr,
          descriptionEn: project.description.en,
          descriptionFr: project.description.fr,
          imageStorageId: project.imageStorageId ?? null,
          imageUrl: project.imageUrl ?? null,
          resolvedImageUrl: project.resolvedImageUrl,
          bgColor: project.bgColor ?? "",
          githubUrl: project.githubUrl,
          liveUrl: project.liveUrl ?? "",
          stars: project.stars,
          forks: project.forks,
          stack: project.stack.join(", "),
          order: project.order,
          published: project.published,
        }}
      />
    </div>
  );
}
