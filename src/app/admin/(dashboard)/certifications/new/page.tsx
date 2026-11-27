import type { Metadata } from "next";
import Link from "next/link";
import CertificationForm from "@/components/admin/CertificationForm";

export const metadata: Metadata = {
  title: "Nouvelle certification | Admin",
  robots: { index: false, follow: false },
};

export default function NewCertificationPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/certifications"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux certifications
        </Link>
        <h2 className="mt-2 admin-card-title">Nouvelle certification</h2>
      </div>
      <CertificationForm
        mode="create"
        initial={{
          slug: "",
          titleEn: "",
          titleFr: "",
          issuerEn: "",
          issuerFr: "",
          date: "",
          link: "",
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
