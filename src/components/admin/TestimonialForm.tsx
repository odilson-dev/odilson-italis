"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

export type TestimonialFormValues = {
  slug: string;
  name: string;
  roleEn: string;
  roleFr: string;
  reviewEn: string;
  reviewFr: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  order: number;
  published: boolean;
};

type TestimonialFormProps = {
  mode: "create" | "edit";
  testimonialId?: Id<"testimonials">;
  initial: TestimonialFormValues;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export default function TestimonialForm({
  mode,
  testimonialId,
  initial,
}: TestimonialFormProps) {
  const router = useRouter();
  const createTestimonial = useMutation(api.testimonials.create);
  const updateTestimonial = useMutation(api.testimonials.update);

  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof TestimonialFormValues>(
    key: K,
    value: TestimonialFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setPending(true);

        const payload = {
          slug: values.slug.trim(),
          name: values.name.trim(),
          role: { en: values.roleEn.trim(), fr: values.roleFr.trim() },
          review: { en: values.reviewEn.trim(), fr: values.reviewFr.trim() },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };

        try {
          if (mode === "create") {
            await createTestimonial(payload);
          } else if (testimonialId) {
            await updateTestimonial({ id: testimonialId, ...payload });
          }
          router.push("/admin/testimonials");
          router.refresh();
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible d'enregistrer le temoignage.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Contenu</h2>

        <div>
          <label htmlFor="name">Nom</label>
          <input
            id="name"
            value={values.name}
            onChange={(event) => {
              const next = event.target.value;
              setField("name", next);
              if (!slugTouched) setField("slug", slugify(next));
            }}
            required
            disabled={pending}
          />
        </div>

        <div>
          <label htmlFor="slug">Slug</label>
          <input
            id="slug"
            value={values.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setField("slug", slugify(event.target.value));
            }}
            required
            disabled={pending}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="roleEn">Role (EN)</label>
            <input
              id="roleEn"
              value={values.roleEn}
              onChange={(event) => setField("roleEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="roleFr">Role (FR)</label>
            <input
              id="roleFr"
              value={values.roleFr}
              onChange={(event) => setField("roleFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="reviewEn">Temoignage (EN)</label>
            <textarea
              id="reviewEn"
              rows={6}
              value={values.reviewEn}
              onChange={(event) => setField("reviewEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="reviewFr">Temoignage (FR)</label>
            <textarea
              id="reviewFr"
              rows={6}
              value={values.reviewFr}
              onChange={(event) => setField("reviewFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Affichage</h2>
        <div>
          <label htmlFor="order">Ordre</label>
          <input
            id="order"
            type="number"
            min={0}
            value={values.order}
            onChange={(event) =>
              setField("order", Number(event.target.value) || 0)
            }
            disabled={pending}
          />
        </div>
        <label className="flex items-center gap-2 !mb-0">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => setField("published", event.target.checked)}
            disabled={pending}
            className="!w-auto"
          />
          <span>Publie sur le site</span>
        </label>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Photo</h2>
        <ImageUploadField
          storageId={values.imageStorageId}
          previewUrl={values.resolvedImageUrl}
          disabled={pending}
          onChange={({ storageId, previewUrl, clearStaticUrl }) => {
            setValues((prev) => ({
              ...prev,
              imageStorageId: storageId,
              resolvedImageUrl: previewUrl,
              imageUrl: clearStaticUrl ? null : prev.imageUrl,
            }));
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="admin-btn-primary" disabled={pending}>
          {pending
            ? "Enregistrement..."
            : mode === "create"
              ? "Creer le temoignage"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/testimonials")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
