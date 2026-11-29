"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import CertificationForm from "@/components/admin/CertificationForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditCertificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const certificationId = id as Id<"certifications">;
  const certification = useQuery(api.certifications.get, {
    id: certificationId,
  });

  if (certification === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (certification === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Certification introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/certifications" className="admin-btn-primary">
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
          href="/admin/certifications"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux certifications
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier la certification</h2>
      </div>
      <CertificationForm
        mode="edit"
        certificationId={certification._id}
        initial={{
          slug: certification.slug,
          titleEn: certification.title.en,
          titleFr: certification.title.fr,
          issuerEn: certification.issuer.en,
          issuerFr: certification.issuer.fr,
          date: certification.date,
          link: certification.link ?? "",
          imageStorageId: certification.imageStorageId ?? null,
          imageUrl: certification.imageUrl ?? null,
          resolvedImageUrl: certification.resolvedImageUrl,
          order: certification.order,
          published: certification.published,
        }}
      />
    </div>
  );
}
