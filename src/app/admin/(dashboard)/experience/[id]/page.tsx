"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import ExperienceForm from "@/components/admin/ExperienceForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const experienceId = id as Id<"experiences">;
  const experience = useQuery(api.experiences.get, { id: experienceId });

  if (experience === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (experience === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Expérience introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/experience" className="admin-btn-primary">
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
          href="/admin/experience"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux expériences
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier l&apos;expérience</h2>
      </div>
      <ExperienceForm
        mode="edit"
        experienceId={experience._id}
        initial={{
          slug: experience.slug,
          titleEn: experience.title.en,
          titleFr: experience.title.fr,
          dateEn: experience.date.en,
          dateFr: experience.date.fr,
          reviewEn: experience.review.en,
          reviewFr: experience.review.fr,
          responsibilitiesEn: experience.responsibilities.en.join("\n"),
          responsibilitiesFr: experience.responsibilities.fr.join("\n"),
          imageStorageId: experience.imageStorageId ?? null,
          imageUrl: experience.imageUrl ?? null,
          resolvedImageUrl: experience.resolvedImageUrl,
          logoStorageId: experience.logoStorageId ?? null,
          logoUrl: experience.logoUrl ?? null,
          resolvedLogoUrl: experience.resolvedLogoUrl,
          logoBgColor: experience.logoBgColor ?? "",
          projectUrl: experience.projectUrl ?? "",
          order: experience.order,
          published: experience.published,
        }}
      />
    </div>
  );
}
