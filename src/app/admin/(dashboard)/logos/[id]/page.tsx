"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import ShowcaseLogoForm from "@/components/admin/ShowcaseLogoForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditShowcaseLogoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const logoId = id as Id<"showcaseLogos">;
  const logo = useQuery(api.showcaseLogos.get, { id: logoId });

  if (logo === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (logo === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Logo introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/logos" className="admin-btn-primary">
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
          href="/admin/logos"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux logos
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier le logo</h2>
      </div>
      <ShowcaseLogoForm
        mode="edit"
        logoId={logo._id}
        initial={{
          slug: logo.slug,
          name: logo.name,
          imageStorageId: logo.imageStorageId ?? null,
          imageUrl: logo.imageUrl ?? null,
          resolvedImageUrl: logo.resolvedImageUrl,
          order: logo.order,
          published: logo.published,
        }}
      />
    </div>
  );
}
