"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

export type AbilityFormValues = {
  slug: string;
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  order: number;
  published: boolean;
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

export default function AbilityForm({
  mode,
  abilityId,
  initial,
}: {
  mode: "create" | "edit";
  abilityId?: Id<"abilities">;
  initial: AbilityFormValues;
}) {
  const router = useRouter();
  const createAbility = useMutation(api.skills.createAbility);
  const updateAbility = useMutation(api.skills.updateAbility);
  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof AbilityFormValues>(
    key: K,
    value: AbilityFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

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
          description: {
            en: values.descriptionEn.trim(),
            fr: values.descriptionFr.trim(),
          },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };
        try {
          if (mode === "create") await createAbility(payload);
          else if (abilityId) await updateAbility({ id: abilityId, ...payload });
          router.push("/admin/skills");
          router.refresh();
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible d'enregistrer l'atout.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Atout</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="titleEn">Titre (EN)</label>
            <input
              id="titleEn"
              value={values.titleEn}
              onChange={(event) => {
                setField("titleEn", event.target.value);
                if (!slugTouched) setField("slug", slugify(event.target.value));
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
            <label htmlFor="descriptionEn">Description (EN)</label>
            <textarea
              id="descriptionEn"
              rows={4}
              value={values.descriptionEn}
              onChange={(event) =>
                setField("descriptionEn", event.target.value)
              }
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="descriptionFr">Description (FR)</label>
            <textarea
              id="descriptionFr"
              rows={4}
              value={values.descriptionFr}
              onChange={(event) =>
                setField("descriptionFr", event.target.value)
              }
              required
              disabled={pending}
            />
          </div>
        </div>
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
        <h2 className="admin-card-title">Icone</h2>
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
              ? "Creer l'atout"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/skills")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
