import type { Metadata } from "next";
import Link from "next/link";
import CommunityPhotoForm from "@/components/admin/CommunityPhotoForm";

export const metadata: Metadata = {
  title: "Nouvelle photo | Admin",
  robots: { index: false, follow: false },
};

export default function NewCommunityPhotoPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/community"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour a la communaute
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvelle photo</h2>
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
