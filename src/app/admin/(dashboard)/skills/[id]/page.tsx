"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import SkillForm from "@/components/admin/SkillForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const skillId = id as Id<"skills">;
  const skill = useQuery(api.skills.getSkill, { id: skillId });

  if (skill === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (skill === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Competence introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/skills" className="admin-btn-primary">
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
          href="/admin/skills"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux competences
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier la competence</h2>
      </div>
      <SkillForm
        mode="edit"
        skillId={skill._id}
        initial={{
          slug: skill.slug,
          nameEn: skill.name.en,
          nameFr: skill.name.fr,
          level: skill.level !== undefined ? String(skill.level) : "",
          imageStorageId: skill.imageStorageId ?? null,
          imageUrl: skill.imageUrl ?? null,
          resolvedImageUrl: skill.resolvedImageUrl,
          order: skill.order,
          published: skill.published,
        }}
      />
    </div>
  );
}
