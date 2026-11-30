"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import ImageUploadField from "./ImageUploadField";

export type SkillFormValues = {
  slug: string;
  nameEn: string;
  nameFr: string;
  level: string;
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

export default function SkillForm({
  mode,
  skillId,
  initial,
}: {
  mode: "create" | "edit";
  skillId?: Id<"skills">;
  initial: SkillFormValues;
}) {
  const router = useRouter();
  const createSkill = useMutation(api.skills.createSkill);
  const updateSkill = useMutation(api.skills.updateSkill);
  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);

  const setField = <K extends keyof SkillFormValues>(
    key: K,
    value: SkillFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        const level = values.level.trim();
        const payload = {
          slug: values.slug.trim(),
          name: { en: values.nameEn.trim(), fr: values.nameFr.trim() },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          level: level ? Number(level) : undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };
        try {
          if (mode === "create") await createSkill(payload);
          else if (skillId) await updateSkill({ id: skillId, ...payload });
          adminToastSuccess("Compétence enregistrée.");
          router.push("/admin/skills");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Impossible d'enregistrer la compétence.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Compétence</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="nameEn">Nom (EN)</label>
            <input
              id="nameEn"
              value={values.nameEn}
              onChange={(event) => {
                setField("nameEn", event.target.value);
                if (!slugTouched) setField("slug", slugify(event.target.value));
              }}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="nameFr">Nom (FR)</label>
            <input
              id="nameFr"
              value={values.nameFr}
              onChange={(event) => setField("nameFr", event.target.value)}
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
            <label htmlFor="level">Niveau (optionnel)</label>
            <input
              id="level"
              type="number"
              min={0}
              max={100}
              value={values.level}
              onChange={(event) => setField("level", event.target.value)}
              disabled={pending}
            />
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
        </div>
        <label className="flex items-center gap-2 !mb-0">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => setField("published", event.target.checked)}
            disabled={pending}
            className="!w-auto"
          />
          <span>Publié sur le site</span>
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

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="admin-btn-primary" disabled={pending}>
          {pending
            ? "Enregistrement..."
            : mode === "create"
              ? "Créer la compétence"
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
