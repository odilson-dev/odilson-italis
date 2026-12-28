"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import ImageUploadField from "./ImageUploadField";

export type ShowcaseLogoFormValues = {
  slug: string;
  name: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  order: number;
  published: boolean;
};

type ShowcaseLogoFormProps = {
  mode: "create" | "edit";
  logoId?: Id<"showcaseLogos">;
  initial: ShowcaseLogoFormValues;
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

export default function ShowcaseLogoForm({
  mode,
  logoId,
  initial,
}: ShowcaseLogoFormProps) {
  const router = useRouter();
  const createLogo = useMutation(api.showcaseLogos.create);
  const updateLogo = useMutation(api.showcaseLogos.update);

  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);

  const setField = <K extends keyof ShowcaseLogoFormValues>(
    key: K,
    value: ShowcaseLogoFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!values.imageStorageId && !values.imageUrl) {
          adminToastError(null, "Ajoutez un logo.");
          return;
        }
        setPending(true);

        const payload = {
          slug: values.slug.trim(),
          name: values.name.trim(),
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };

        try {
          if (mode === "create") {
            await createLogo(payload);
          } else if (logoId) {
            await updateLogo({ id: logoId, ...payload });
          }
          adminToastSuccess("Logo enregistré.");
          router.push("/admin/logos");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Impossible d'enregistrer le logo.");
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
          <span>Afficher dans la bande de logos</span>
        </label>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Logo</h2>
        <p className="admin-card-copy">
          Les couleurs du logo suivent le réglage de la page Logos.
        </p>
        <ImageUploadField
          label="Image du logo"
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

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="admin-btn-primary" disabled={pending}>
          {pending
            ? "Enregistrement..."
            : mode === "create"
              ? "Créer le logo"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/logos")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
