"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import { uploadImage } from "@/lib/uploadImage";
import ImageUploadField from "./ImageUploadField";

const MAX_BATCH = 20;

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

type PendingUpload = {
  key: string;
  fileName: string;
  previewUrl: string;
  storageId: Id<"_storage">;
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
  const createPhotos = useMutation(api.community.createPhotos);
  const updatePhoto = useMutation(api.community.updatePhoto);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(initial);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    done: number;
    total: number;
    fileName: string;
  } | null>(null);

  const setField = <K extends keyof CommunityPhotoFormValues>(
    key: K,
    value: CommunityPhotoFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const onPickFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (files.length === 0) {
      adminToastError(
        "Sélectionnez des fichiers image.",
        "Sélectionnez des fichiers image.",
      );
      return;
    }

    const remaining = MAX_BATCH - pendingUploads.length;
    if (remaining <= 0) {
      adminToastError(
        `Maximum ${MAX_BATCH} photos par lot.`,
        `Maximum ${MAX_BATCH} photos par lot.`,
      );
      return;
    }

    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      adminToastError(
        `Seules ${remaining} image(s) ont été ajoutées (limite ${MAX_BATCH}).`,
        `Seules ${remaining} image(s) ont été ajoutées (limite ${MAX_BATCH}).`,
      );
    }

    setUploading(true);
    setUploadProgress({
      done: 0,
      total: toUpload.length,
      fileName: toUpload[0]?.name ?? "",
    });
    try {
      const next: PendingUpload[] = [];
      for (let index = 0; index < toUpload.length; index += 1) {
        const file = toUpload[index];
        setUploadProgress({
          done: index,
          total: toUpload.length,
          fileName: file.name,
        });
        const storageId = await uploadImage(() => generateUploadUrl({}), file);
        next.push({
          key: `${storageId}-${file.name}-${file.lastModified}`,
          fileName: file.name,
          previewUrl: URL.createObjectURL(file),
          storageId,
        });
        setUploadProgress({
          done: index + 1,
          total: toUpload.length,
          fileName: file.name,
        });
      }
      setPendingUploads((prev) => [...prev, ...next]);
      adminToastSuccess(
        next.length === 1
          ? "Image téléversée."
          : `${next.length} images téléversées.`,
      );
    } catch (err) {
      adminToastError(err, "Impossible de téléverser les images.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const removePending = (key: string) => {
    setPendingUploads((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.key !== key);
    });
  };

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        const alt = { en: values.altEn.trim(), fr: values.altFr.trim() };
        const caption = {
          en: values.captionEn.trim(),
          fr: values.captionFr.trim(),
        };
        try {
          if (mode === "create") {
            if (pendingUploads.length === 0) {
              adminToastError(
                "Ajoutez au moins une image.",
                "Ajoutez au moins une image.",
              );
              return;
            }
            const result = await createPhotos({
              photos: pendingUploads.map((item) => ({
                imageStorageId: item.storageId,
                alt,
                caption,
                featured: false,
                published: values.published,
              })),
            });
            adminToastSuccess(
              result.count === 1
                ? "Photo ajoutée."
                : `${result.count} photos ajoutées.`,
            );
          } else if (photoId) {
            await updatePhoto({
              id: photoId,
              alt,
              caption,
              imageStorageId: values.imageStorageId ?? undefined,
              imageUrl: values.imageUrl ?? undefined,
              featured: false,
              order: Number(values.order) || 0,
              published: values.published,
            });
            adminToastSuccess("Photo enregistrée.");
          }
          router.push("/admin/galery");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Impossible d'enregistrer la photo.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Photo</h2>
        <p className="admin-muted">
          Légende et texte alternatif sont optionnels
          {mode === "create"
            ? " et s'appliquent à toutes les images du lot."
            : "."}
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="captionEn">Légende (EN)</label>
            <input
              id="captionEn"
              value={values.captionEn}
              onChange={(event) => setField("captionEn", event.target.value)}
              disabled={pending || uploading}
            />
          </div>
          <div>
            <label htmlFor="captionFr">Légende (FR)</label>
            <input
              id="captionFr"
              value={values.captionFr}
              onChange={(event) => setField("captionFr", event.target.value)}
              disabled={pending || uploading}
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
              disabled={pending || uploading}
            />
          </div>
          <div>
            <label htmlFor="altFr">Texte alternatif (FR)</label>
            <textarea
              id="altFr"
              rows={3}
              value={values.altFr}
              onChange={(event) => setField("altFr", event.target.value)}
              disabled={pending || uploading}
            />
          </div>
        </div>
        {mode === "edit" ? (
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
        ) : null}
        <label className="flex items-center gap-2 !mb-0">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => setField("published", event.target.checked)}
            disabled={pending || uploading}
            className="!w-auto"
          />
          <span>Publiée sur le site</span>
        </label>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">
          {mode === "create" ? "Images" : "Image"}
        </h2>
        {mode === "create" ? (
          <>
            <p className="admin-muted">
              Sélectionnez jusqu&apos;à {MAX_BATCH} images à la fois.
            </p>
            {pendingUploads.length > 0 ? (
              <ul className="admin-gallery-upload-grid">
                {pendingUploads.map((item) => (
                  <li key={item.key} className="admin-gallery-upload-item">
                    {/* Local blob preview */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.previewUrl} alt="" />
                    <p className="admin-gallery-upload-name">{item.fileName}</p>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={pending || uploading}
                      onClick={() => removePending(item.key)}
                    >
                      Retirer
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-muted">Aucune image pour le moment.</p>
            )}
            {uploadProgress ? (
              <div
                className="admin-upload-progress"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={uploadProgress.total}
                aria-valuenow={uploadProgress.done}
                aria-label="Progression du téléversement"
              >
                <div className="admin-upload-progress-meta">
                  <span>
                    Téléversement {uploadProgress.done}/{uploadProgress.total}
                  </span>
                  <span className="admin-upload-progress-file">
                    {uploadProgress.fileName}
                  </span>
                </div>
                <div className="admin-upload-progress-track">
                  <div
                    className="admin-upload-progress-fill"
                    style={{
                      width: `${
                        uploadProgress.total === 0
                          ? 0
                          : Math.round(
                              (uploadProgress.done / uploadProgress.total) *
                                100,
                            )
                      }%`,
                    }}
                  />
                </div>
              </div>
            ) : null}
            <div className="admin-inline-actions">
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={pending || uploading || pendingUploads.length >= MAX_BATCH}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading
                  ? "Téléversement…"
                  : pendingUploads.length > 0
                    ? "Ajouter des images"
                    : "Choisir des images"}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={pending || uploading}
              onChange={(event) => {
                const files = event.target.files;
                event.target.value = "";
                void onPickFiles(files);
              }}
            />
          </>
        ) : (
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
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="admin-btn-primary"
          disabled={pending || uploading}
        >
          {pending
            ? "Enregistrement…"
            : mode === "create"
              ? pendingUploads.length > 1
                ? `Ajouter ${pendingUploads.length} photos`
                : "Ajouter la photo"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending || uploading}
          onClick={() => router.push("/admin/galery")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
