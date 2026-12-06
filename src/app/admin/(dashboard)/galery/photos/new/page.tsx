import type { Metadata } from "next";
import Link from "next/link";
import CommunityPhotoForm from "@/components/admin/CommunityPhotoForm";

export const metadata: Metadata = {
  title: "Nouvelles photos | Admin",
  robots: { index: false, follow: false },
};

export default function NewGalleryPhotoPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/galery"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour à la galerie
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvelles photos</h2>
        <p className="admin-muted">
          Ajoutez une ou plusieurs images. Légende et texte alternatif sont
          optionnels.
        </p>
      </div>
      <CommunityPhotoForm
        mode="create"
        initial={{
          altEn: "",
          altFr: "",
          captionEn: "",
          captionFr: "",
          imageStorageId: null,
          imageUrl: null,
          resolvedImageUrl: null,
          featured: false,
          order: 0,
          published: true,
        }}
      />
    </div>
  );
}
