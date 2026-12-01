import type { Metadata } from "next";
import Link from "next/link";
import SkillForm from "@/components/admin/SkillForm";

export const metadata: Metadata = {
  title: "Nouvelle compétence | Admin",
  robots: { index: false, follow: false },
};

export default function NewSkillPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/skills"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux compétences
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvelle compétence</h2>
      </div>
      <SkillForm
        mode="create"
        initial={{
          slug: "",
          nameEn: "",
          nameFr: "",
          level: "",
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
