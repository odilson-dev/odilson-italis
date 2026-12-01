import type { Metadata } from "next";
import Link from "next/link";
import AbilityForm from "@/components/admin/AbilityForm";

export const metadata: Metadata = {
  title: "Nouvel atout | Admin",
  robots: { index: false, follow: false },
};

export default function NewAbilityPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/skills"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux compétences
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvel atout</h2>
      </div>
      <AbilityForm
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
          order: 0,
          published: true,
        }}
      />
    </div>
  );
}
