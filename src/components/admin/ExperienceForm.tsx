"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import ImageUploadField from "./ImageUploadField";

export type ExperienceFormValues = {
  slug: string;
  titleEn: string;
  titleFr: string;
  dateEn: string;
  dateFr: string;
  reviewEn: string;
  reviewFr: string;
  responsibilitiesEn: string;
  responsibilitiesFr: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  logoStorageId: Id<"_storage"> | null;
  logoUrl: string | null;
  resolvedLogoUrl: string | null;
  logoBgColor: string;
  projectUrl: string;
  order: number;
  published: boolean;
};

type ExperienceFormProps = {
  mode: "create" | "edit";
  experienceId?: Id<"experiences">;
  initial: ExperienceFormValues;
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

function parseLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function ExperienceForm({
  mode,
  experienceId,
  initial,
}: ExperienceFormProps) {
  const router = useRouter();
  const createExperience = useMutation(api.experiences.create);
  const updateExperience = useMutation(api.experiences.update);

  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);

  const setField = <K extends keyof ExperienceFormValues>(
    key: K,
    value: ExperienceFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <form
      className="admin-form admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);

        const payload = {
          slug: values.slug.trim(),
          title: { en: values.titleEn.trim(), fr: values.titleFr.trim() },
          date: { en: values.dateEn.trim(), fr: values.dateFr.trim() },
          review: { en: values.reviewEn.trim(), fr: values.reviewFr.trim() },
          responsibilities: {
            en: parseLines(values.responsibilitiesEn),
            fr: parseLines(values.responsibilitiesFr),
          },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          logoStorageId: values.logoStorageId ?? undefined,
          logoUrl: values.logoUrl ?? undefined,
          logoBgColor: values.logoBgColor.trim() || undefined,
          projectUrl: values.projectUrl.trim() || undefined,
          order: Number(values.order) || 0,
          published: values.published,
        };

        try {
          if (mode === "create") {
            await createExperience(payload);
          } else if (experienceId) {
            await updateExperience({ id: experienceId, ...payload });
          }
          adminToastSuccess("Expérience enregistrée.");
          router.push("/admin/experience");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Impossible d'enregistrer l'expérience.");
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
            <label htmlFor="dateEn">Periode (EN)</label>
            <input
              id="dateEn"
              value={values.dateEn}
              onChange={(event) => setField("dateEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="dateFr">Periode (FR)</label>
            <input
              id="dateFr"
              value={values.dateFr}
              onChange={(event) => setField("dateFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>

        <div>
          <label htmlFor="projectUrl">URL du projet (optionnel)</label>
          <input
            id="projectUrl"
            type="url"
            value={values.projectUrl}
            onChange={(event) => setField("projectUrl", event.target.value)}
            placeholder="https://"
            disabled={pending}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="reviewEn">Avis / resume (EN)</label>
            <textarea
              id="reviewEn"
              rows={4}
              value={values.reviewEn}
              onChange={(event) => setField("reviewEn", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="reviewFr">Avis / resume (FR)</label>
            <textarea
              id="reviewFr"
              rows={4}
              value={values.reviewFr}
              onChange={(event) => setField("reviewFr", event.target.value)}
              required
              disabled={pending}
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="responsibilitiesEn">
              Responsabilites (EN, une par ligne)
            </label>
            <textarea
              id="responsibilitiesEn"
              rows={6}
              value={values.responsibilitiesEn}
              onChange={(event) =>
                setField("responsibilitiesEn", event.target.value)
              }
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="responsibilitiesFr">
              Responsabilites (FR, une par ligne)
            </label>
            <textarea
              id="responsibilitiesFr"
              rows={6}
              value={values.responsibilitiesFr}
              onChange={(event) =>
                setField("responsibilitiesFr", event.target.value)
              }
              required
              disabled={pending}
            />
          </div>
        </div>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Affichage</h2>
        <div className="grid gap-5 md:grid-cols-2">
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
          <div>
            <label htmlFor="logoBgColor">Couleur fond logo</label>
            <input
              id="logoBgColor"
              value={values.logoBgColor}
              onChange={(event) => setField("logoBgColor", event.target.value)}
              placeholder="#F7F3EB"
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
        <h2 className="admin-card-title">Images</h2>
        <ImageUploadField
          label="Image de la carte"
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
        <ImageUploadField
          label="Logo"
          storageId={values.logoStorageId}
          previewUrl={values.resolvedLogoUrl}
          disabled={pending}
          onChange={({ storageId, previewUrl, clearStaticUrl }) => {
            setValues((prev) => ({
              ...prev,
              logoStorageId: storageId,
              resolvedLogoUrl: previewUrl,
              logoUrl: clearStaticUrl ? null : prev.logoUrl,
            }));
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="admin-btn-primary" disabled={pending}>
          {pending
            ? "Enregistrement..."
            : mode === "create"
              ? "Créer l'expérience"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/experience")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
