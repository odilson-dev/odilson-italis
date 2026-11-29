"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

export type CommunityPhotoFormValues = {
  altEn: string;
  altFr: string;
  captionEn: string;
  captionFr: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  featured: boolean;
  order: number;
  published: boolean;
};

export default function CommunityPhotoForm({
  mode,
  photoId,
  initial,
}: {
  mode: "create" | "edit";
  photoId?: Id<"communityPhotos">;
  initial: CommunityPhotoFormValues;
}) {
  const router = useRouter();
  const createPhoto = useMutation(api.community.createPhoto);
  const updatePhoto = useMutation(api.community.updatePhoto);
  const [values, setValues] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof CommunityPhotoFormValues>(
    key: K,
    value: CommunityPhotoFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setPending(true);
        const payload = {
          alt: { en: values.altEn.trim(), fr: values.altFr.trim() },
          caption: {
            en: values.captionEn.trim(),
            fr: values.captionFr.trim(),
          },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          featured: values.featured,
          order: Number(values.order) || 0,
          published: values.published,
        };
        try {
          if (mode === "create") await createPhoto(payload);
          else if (photoId) await updatePhoto({ id: photoId, ...payload });
          router.push("/admin/community");
          router.refresh();
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible d'enregistrer la photo.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Photo</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="captionEn">Legende (EN)</label>
            <input
              id="captionEn"
              value={values.captionEn}
              onChange={(event) => setField("captionEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="captionFr">Legende (FR)</label>
            <input
              id="captionFr"
              value={values.captionFr}
              onChange={(event) => setField("captionFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="altEn">Texte alternatif (EN)</label>
            <textarea
              id="altEn"
              rows={3}
              value={values.altEn}
              onChange={(event) => setField("altEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="altFr">Texte alternatif (FR)</label>
            <textarea
              id="altFr"
              rows={3}
              value={values.altFr}
              onChange={(event) => setField("altFr", event.target.value)}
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
            checked={values.featured}
            onChange={(event) => setField("featured", event.target.checked)}
            disabled={pending}
            className="!w-auto"
          />
          <span>Photo mise en avant</span>
        </label>
        <label className="flex items-center gap-2 !mb-0">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => setField("published", event.target.checked)}
            disabled={pending}
            className="!w-auto"
          />
          <span>Publiee sur le site</span>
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
              ? "Ajouter la photo"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/community")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
