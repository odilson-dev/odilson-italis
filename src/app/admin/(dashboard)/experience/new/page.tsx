import type { Metadata } from "next";
import Link from "next/link";
import ExperienceForm from "@/components/admin/ExperienceForm";

export const metadata: Metadata = {
  title: "Nouvelle expérience | Admin",
  robots: { index: false, follow: false },
};

export default function NewExperiencePage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/experience"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux expériences
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvelle expérience</h2>
      </div>
      <ExperienceForm
        mode="create"
        initial={{
          slug: "",
          titleEn: "",
          titleFr: "",
          dateEn: "",
          dateFr: "",
          reviewEn: "",
          reviewFr: "",
          responsibilitiesEn: "",
          responsibilitiesFr: "",
          imageStorageId: null,
          imageUrl: null,
          resolvedImageUrl: null,
          logoStorageId: null,
          logoUrl: null,
          resolvedLogoUrl: null,
          logoBgColor: "",
          projectUrl: "",
          order: 0,
          published: true,
        }}
      />
    </div>
  );
}
