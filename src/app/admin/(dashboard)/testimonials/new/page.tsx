import type { Metadata } from "next";
import Link from "next/link";
import TestimonialForm from "@/components/admin/TestimonialForm";

export const metadata: Metadata = {
  title: "Nouveau témoignage | Admin",
  robots: { index: false, follow: false },
};

export default function NewTestimonialPage() {
  return (
    <div className="admin-stack">
      <div>
        <Link
          href="/admin/testimonials"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux témoignages
        </Link>
        <h2 className="mt-2 admin-card-title">Nouveau témoignage</h2>
      </div>
      <TestimonialForm
        mode="create"
        initial={{
          slug: "",
          name: "",
          roleEn: "",
          roleFr: "",
          reviewEn: "",
          reviewFr: "",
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
