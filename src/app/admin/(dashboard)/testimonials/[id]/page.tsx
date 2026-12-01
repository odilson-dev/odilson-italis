"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { use } from "react";
import TestimonialForm from "@/components/admin/TestimonialForm";
import { api } from "../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../convex/_generated/dataModel";

export default function EditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const testimonialId = id as Id<"testimonials">;
  const testimonial = useQuery(api.testimonials.get, { id: testimonialId });

  if (testimonial === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  if (testimonial === null) {
    return (
      <div className="admin-card">
        <p className="admin-card-copy">Témoignage introuvable.</p>
        <div className="admin-card-actions">
          <Link href="/admin/testimonials" className="admin-btn-primary">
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
          href="/admin/testimonials"
          className="text-sm font-medium text-[var(--admin-muted)] underline-offset-2 hover:underline"
        >
          Retour aux témoignages
        </Link>
        <h2 className="mt-2 admin-card-title">Modifier le témoignage</h2>
      </div>
      <TestimonialForm
        mode="edit"
        testimonialId={testimonial._id}
        initial={{
          slug: testimonial.slug,
          name: testimonial.name,
          roleEn: testimonial.role.en,
          roleFr: testimonial.role.fr,
          reviewEn: testimonial.review.en,
          reviewFr: testimonial.review.fr,
          imageStorageId: testimonial.imageStorageId ?? null,
          imageUrl: testimonial.imageUrl ?? null,
          resolvedImageUrl: testimonial.resolvedImageUrl,
          order: testimonial.order,
          published: testimonial.published,
        }}
      />
    </div>
  );
}
