import type { Metadata } from "next";
import Link from "next/link";
import ShowcaseLogoForm from "@/components/admin/ShowcaseLogoForm";

export const metadata: Metadata = {
  title: "Nouveau logo | Admin",
  robots: { index: false, follow: false },
};

export default function NewShowcaseLogoPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/logos"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux logos
        </Link>
        <h2 className="mt-2 admin-card-title">Nouveau logo</h2>
      </div>
      <ShowcaseLogoForm
        mode="create"
        initial={{
          slug: "",
          name: "",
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
