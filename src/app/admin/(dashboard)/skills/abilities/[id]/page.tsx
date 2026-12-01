"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import AbilityForm from "@/components/admin/AbilityForm";
import { api } from "../../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../../convex/_generated/dataModel";

export default function EditAbilityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const abilityId = id as Id<"abilities">;
  const ability = useQuery(api.skills.getAbility, { id: abilityId });

  if (ability === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (ability === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Atout introuvable.</p>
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
          Retour aux compétences
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier l&apos;atout</h2>
      </div>
      <AbilityForm
        mode="edit"
        abilityId={ability._id}
        initial={{
          slug: ability.slug,
          titleEn: ability.title.en,
          titleFr: ability.title.fr,
          descriptionEn: ability.description.en,
          descriptionFr: ability.description.fr,
          imageStorageId: ability.imageStorageId ?? null,
          imageUrl: ability.imageUrl ?? null,
          resolvedImageUrl: ability.resolvedImageUrl,
          order: ability.order,
          published: ability.published,
        }}
      />
    </div>
  );
}
