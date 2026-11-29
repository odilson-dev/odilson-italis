"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

export type CertificationFormValues = {
  slug: string;
  titleEn: string;
  titleFr: string;
  issuerEn: string;
  issuerFr: string;
  date: string;
  link: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  order: number;
  published: boolean;
};

type CertificationFormProps = {
  mode: "create" | "edit";
  certificationId?: Id<"certifications">;
  initial: CertificationFormValues;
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

export default function CertificationForm({
  mode,
  certificationId,
  initial,
}: CertificationFormProps) {
  const router = useRouter();
  const createCertification = useMutation(api.certifications.create);
  const updateCertification = useMutation(api.certifications.update);

  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof CertificationFormValues>(
    key: K,
    value: CertificationFormValues[K],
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
          title: { en: values.titleEn.trim(), fr: values.titleFr.trim() },
          issuer: { en: values.issuerEn.trim(), fr: values.issuerFr.trim() },
          date: values.date.trim(),
          link: values.link.trim() || undefined,
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };

        try {
          if (mode === "create") {
            await createCertification(payload);
          } else if (certificationId) {
            await updateCertification({ id: certificationId, ...payload });
          }
          router.push("/admin/certifications");
          router.refresh();
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible d'enregistrer la certification.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Contenu</h2>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="titleEn">Titre (EN)</label>
            <input
              id="titleEn"
              value={values.titleEn}
              onChange={(event) => {
                const next = event.target.value;
                setField("titleEn", next);
                if (!slugTouched) setField("slug", slugify(next));
              }}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="titleFr">Titre (FR)</label>
            <input
              id="titleFr"
              value={values.titleFr}
              onChange={(event) => setField("titleFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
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
            <label htmlFor="issuerEn">Organisme (EN)</label>
            <input
              id="issuerEn"
              value={values.issuerEn}
              onChange={(event) => setField("issuerEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="issuerFr">Organisme (FR)</label>
            <input
              id="issuerFr"
              value={values.issuerFr}
              onChange={(event) => setField("issuerFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="date">Date</label>
            <input
              id="date"
              value={values.date}
              onChange={(event) => setField("date", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="link">Lien (optionnel)</label>
            <input
              id="link"
              type="url"
              value={values.link}
              onChange={(event) => setField("link", event.target.value)}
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
        <h2 className="admin-card-title">Image</h2>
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
              ? "Creer la certification"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/certifications")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
