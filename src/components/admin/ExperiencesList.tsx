"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

export default function ExperiencesList() {
  const experiences = useQuery(api.experiences.listAll);
  const seedFromLocales = useMutation(api.experiences.seedFromLocales);
  const removeExperience = useMutation(api.experiences.remove);
  const reorder = useMutation(api.experiences.reorder);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (experiences === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Experience</h2>
          <p className="admin-card-copy">
            Gerer le parcours professionnel affiche sur le site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {experiences.length === 0 ? (
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                setMessage(null);
                try {
                  const result = await seedFromLocales({});
                  setMessage(
                    result.skipped
                      ? "Des experiences existent deja."
                      : `${result.inserted} experiences importees.`,
                  );
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Echec de l'import.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer les experiences actuelles
            </button>
          ) : null}
          <Link href="/admin/experience/new" className="admin-btn-primary">
            Nouvelle experience
          </Link>
        </div>
      </div>

      {message ? (
        <p className="text-sm text-[var(--admin-muted)]">{message}</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {experiences.length === 0 ? (
        <div className="admin-card">
          <p className="admin-card-copy">
            Aucune experience pour le moment. Importez le contenu actuel ou
            creez une entree.
          </p>
        </div>
      ) : (
        <div className="admin-stack">
          {experiences.map((item, index) => (
            <article key={item._id} className="admin-card">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black/[0.03] md:w-44">
                  {item.resolvedLogoUrl || item.resolvedImageUrl ? (
                    <Image
                      src={item.resolvedLogoUrl ?? item.resolvedImageUrl!}
                      alt={item.title.fr}
                      fill
                      unoptimized={(
                        item.resolvedLogoUrl ?? item.resolvedImageUrl!
                      ).startsWith("http")}
                      className="object-contain p-3"
                      sizes="176px"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="admin-card-title">{item.title.fr}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        item.published
                          ? "bg-black text-white"
                          : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {item.published ? "Publie" : "Brouillon"}
                    </span>
                    <span className="text-xs text-[var(--admin-muted)]">
                      ordre {item.order}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--admin-muted)]">
                    {item.date.fr}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--admin-muted)]">
                    {item.review.fr}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/experience/${item._id}`}
                      className="admin-btn-ghost"
                    >
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === 0}
                      onClick={async () => {
                        const ids = experiences.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index - 1], next[index]] = [
                          next[index],
                          next[index - 1],
                        ];
                        setBusy(true);
                        try {
                          await reorder({ orderedIds: next });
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
                      disabled={busy || index === experiences.length - 1}
                      onClick={async () => {
                        const ids = experiences.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index], next[index + 1]] = [
                          next[index + 1],
                          next[index],
                        ];
                        setBusy(true);
                        try {
                          await reorder({ orderedIds: next });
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
                            `Supprimer « ${item.title.fr} » ?`,
                          )
                        ) {
                          return;
                        }
                        setBusy(true);
                        setError(null);
                        try {
                          await removeExperience({
                            id: item._id as Id<"experiences">,
                          });
                        } catch (err) {
                          setError(
                            err instanceof Error
                              ? err.message
                              : "Suppression impossible.",
                          );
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
