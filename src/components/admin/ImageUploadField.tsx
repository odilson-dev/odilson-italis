"use client";

import { useMutation } from "convex/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { uploadImage } from "@/lib/uploadImage";

type ImageUploadFieldProps = {
  label?: string;
  storageId: Id<"_storage"> | null;
  previewUrl: string | null;
  onChange: (next: {
    storageId: Id<"_storage"> | null;
    previewUrl: string | null;
    clearStaticUrl: boolean;
  }) => void;
  disabled?: boolean;
};

export default function ImageUploadField({
  label = "Image",
  storageId,
  previewUrl,
  onChange,
  disabled = false,
}: ImageUploadFieldProps) {
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <label>{label}</label>
      {previewUrl ? (
        <div className="relative mb-3 h-40 w-full overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-hover)]">
          {previewUrl.startsWith("blob:") ? (
            // Local preview before save; next/image does not support blob URLs.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt=""
              className="h-full w-full object-contain"
            />
          ) : (
            <Image
              src={previewUrl}
              alt=""
              fill
              unoptimized={previewUrl.startsWith("http")}
              className="object-contain"
              sizes="400px"
            />
          )}
        </div>
      ) : (
        <p className="mb-3 text-sm text-[var(--admin-muted)]">
          Aucune image pour le moment.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Televersement..." : "Choisir une image"}
        </button>
        {storageId || previewUrl ? (
          <button
            type="button"
            className="admin-btn-ghost"
            disabled={disabled || uploading}
            onClick={() =>
              onChange({
                storageId: null,
                previewUrl: null,
                clearStaticUrl: true,
              })
            }
          >
            Retirer
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled || uploading}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;

          setError(null);
          setUploading(true);
          try {
            const nextId = await uploadImage(
              () => generateUploadUrl({}),
              file,
            );
            const localPreview = URL.createObjectURL(file);
            onChange({
              storageId: nextId,
              previewUrl: localPreview,
              clearStaticUrl: true,
            });
          } catch {
            setError("Impossible de televerser l'image.");
          } finally {
            setUploading(false);
          }
        }}
      />

      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
