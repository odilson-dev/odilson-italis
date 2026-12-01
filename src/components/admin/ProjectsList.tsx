"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

export default function ProjectsList() {
  const projects = useQuery(api.projects.listAll);
  const seedFromLocales = useMutation(api.projects.seedFromLocales);
  const removeProject = useMutation(api.projects.remove);
  const reorder = useMutation(api.projects.reorder);

  const [busy, setBusy] = useState(false);

  if (projects === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Projets</h2>
          <p className="admin-card-copy">
            Gérer les projets affichés dans la section Work.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {projects.length === 0 ? (
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const result = await seedFromLocales({});
                  adminToastSuccess(
                    result.skipped
                      ? "Des projets existent déjà."
                      : `${result.inserted} projets importés.`,
                  );
                } catch (err) {
                  adminToastError(err, "Échec de l'import.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer les projets actuels
            </button>
          ) : null}
          <Link href="/admin/projects/new" className="admin-btn-primary">
            Nouveau projet
          </Link>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="admin-card">
          <p className="admin-card-copy">
            Aucun projet pour le moment. Importez le contenu actuel du site ou
            créez un projet.
          </p>
        </div>
      ) : (
        <div className="admin-stack">
          {projects.map((project, index) => (
            <article key={project._id} className="admin-card">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black/[0.03] md:w-44">
                  {project.resolvedImageUrl ? (
                    <Image
                      src={project.resolvedImageUrl}
                      alt={project.title.fr}
                      fill
                      unoptimized={project.resolvedImageUrl.startsWith("http")}
                      className="object-cover"
                      sizes="176px"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="admin-card-title">{project.title.fr}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        project.published
                          ? "bg-black text-white"
                          : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {project.published ? "Publié" : "Brouillon"}
                    </span>
                    <span className="text-xs text-[var(--admin-muted)]">
                      ordre {project.order}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--admin-muted)]">
                    {project.slug}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--admin-muted)]">
                    {project.description.fr}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/projects/${project._id}`}
                      className="admin-btn-ghost"
                    >
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === 0}
                      onClick={async () => {
                        const ids = projects.map((item) => item._id);
                        const next = [...ids];
                        [next[index - 1], next[index]] = [
                          next[index],
                          next[index - 1],
                        ];
                        setBusy(true);
                        try {
                          await reorder({ orderedIds: next });
                          adminToastSuccess("Ordre mis à jour.");
                        } catch (err) {
                          adminToastError(err, "Impossible de reordonner.");
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Monter
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === projects.length - 1}
                      onClick={async () => {
                        const ids = projects.map((item) => item._id);
                        const next = [...ids];
                        [next[index], next[index + 1]] = [
                          next[index + 1],
                          next[index],
                        ];
                        setBusy(true);
                        try {
                          await reorder({ orderedIds: next });
                          adminToastSuccess("Ordre mis à jour.");
                        } catch (err) {
                          adminToastError(err, "Impossible de reordonner.");
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Descendre
                    </button>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy}
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Supprimer « ${project.title.fr} » ?`,
                          )
                        ) {
                          return;
                        }
                        setBusy(true);
                        try {
                          await removeProject({
                            id: project._id as Id<"projects">,
                          });
                          adminToastSuccess("Suppression effectuee.");
                        } catch (err) {
                          adminToastError(err, "Suppression impossible.");
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
