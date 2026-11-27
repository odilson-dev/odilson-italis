"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import CommunityPhotoForm from "@/components/admin/CommunityPhotoForm";
import { api } from "../../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../../convex/_generated/dataModel";

export default function EditCommunityPhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const photoId = id as Id<"communityPhotos">;
  const photo = useQuery(api.community.getPhoto, { id: photoId });

  if (photo === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (photo === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Photo introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/community" className="admin-btn-primary">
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
          href="/admin/community"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour a la communaute
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier la photo</h2>
      </div>
      <CommunityPhotoForm
        mode="edit"
        photoId={photo._id}
        initial={{
          altEn: photo.alt.en,
          altFr: photo.alt.fr,
          captionEn: photo.caption.en,
          captionFr: photo.caption.fr,
          imageStorageId: photo.imageStorageId ?? null,
          imageUrl: photo.imageUrl ?? null,
          resolvedImageUrl: photo.resolvedImageUrl,
          featured: photo.featured,
          order: photo.order,
          published: photo.published,
        }}
      />
    </div>
  );
}
