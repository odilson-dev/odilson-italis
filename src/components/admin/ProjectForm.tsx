"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

export type ProjectFormValues = {
  slug: string;
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  imageStorageId: Id<"_storage"> | null;
  imageUrl: string | null;
  resolvedImageUrl: string | null;
  bgColor: string;
  githubUrl: string;
  liveUrl: string;
  stars: number;
  forks: number;
  stack: string;
  order: number;
  published: boolean;
};

type ProjectFormProps = {
  mode: "create" | "edit";
  projectId?: Id<"projects">;
  initial: ProjectFormValues;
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

function parseStack(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function ProjectForm({
  mode,
  projectId,
  initial,
}: ProjectFormProps) {
  const router = useRouter();
  const createProject = useMutation(api.projects.create);
  const updateProject = useMutation(api.projects.update);

  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof ProjectFormValues>(
    key: K,
    value: ProjectFormValues[K],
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
          description: {
            en: values.descriptionEn.trim(),
            fr: values.descriptionFr.trim(),
          },
          imageStorageId: values.imageStorageId ?? undefined,
          imageUrl: values.imageUrl ?? undefined,
          bgColor: values.bgColor.trim() || undefined,
          githubUrl: values.githubUrl.trim(),
          liveUrl: values.liveUrl.trim() || undefined,
          stars: Number(values.stars) || 0,
          forks: Number(values.forks) || 0,
          stack: parseStack(values.stack),
          order: Number(values.order) || 0,
          published: values.published,
        };

        try {
          if (mode === "create") {
            await createProject(payload);
          } else if (projectId) {
            await updateProject({ id: projectId, ...payload });
          }
          router.push("/admin/projects");
          router.refresh();
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible d'enregistrer le projet.",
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
                if (!slugTouched) {
                  setField("slug", slugify(next));
                }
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
              rows={5}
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
              rows={5}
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
          <label htmlFor="stack">Stack (separee par des virgules)</label>
          <input
            id="stack"
            value={values.stack}
            onChange={(event) => setField("stack", event.target.value)}
            placeholder="Next.js, React, Convex"
            disabled={pending}
          />
        </div>
      </div>

      <div className="admin-card admin-stack">
        <h2 className="admin-card-title">Liens et meta</h2>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="githubUrl">GitHub</label>
            <input
              id="githubUrl"
              type="url"
              value={values.githubUrl}
              onChange={(event) => setField("githubUrl", event.target.value)}
              required
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="liveUrl">Demo (optionnel)</label>
            <input
              id="liveUrl"
              type="url"
              value={values.liveUrl}
              onChange={(event) => setField("liveUrl", event.target.value)}
              disabled={pending}
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-4">
          <div>
            <label htmlFor="stars">Stars</label>
            <input
              id="stars"
              type="number"
              min={0}
              value={values.stars}
              onChange={(event) =>
                setField("stars", Number(event.target.value) || 0)
              }
              disabled={pending}
            />
          </div>
          <div>
            <label htmlFor="forks">Forks</label>
            <input
              id="forks"
              type="number"
              min={0}
              value={values.forks}
              onChange={(event) =>
                setField("forks", Number(event.target.value) || 0)
              }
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
          <div>
            <label htmlFor="bgColor">Couleur de fond</label>
            <input
              id="bgColor"
              value={values.bgColor}
              onChange={(event) => setField("bgColor", event.target.value)}
              placeholder="#FFF5E1"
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
              ? "Creer le projet"
              : "Enregistrer"}
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => router.push("/admin/projects")}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
