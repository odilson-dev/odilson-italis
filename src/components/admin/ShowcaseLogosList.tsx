"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

export default function ShowcaseLogosList() {
  const logos = useQuery(api.showcaseLogos.listAll);
  const settings = useQuery(api.showcaseLogos.getSettings);
  const seedFromExperiences = useMutation(api.showcaseLogos.seedFromExperiences);
  const removeLogo = useMutation(api.showcaseLogos.remove);
  const reorder = useMutation(api.showcaseLogos.reorder);
  const setShowColors = useMutation(api.showcaseLogos.setShowColors);

  const [busy, setBusy] = useState(false);

  if (logos === undefined || settings === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const showColors = settings.showColors;
  const previewClassName = showColors
    ? "object-contain p-3"
    : "object-contain p-3 grayscale brightness-150";

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Logos</h2>
          <p className="admin-card-copy">
            Choisir les logos affichés dans la bande horizontale du site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {logos.length === 0 ? (
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const result = await seedFromExperiences({});
                  adminToastSuccess(
                    result.skipped
                      ? "Des logos existent déjà."
                      : `${result.inserted} logos importés.`,
                  );
                } catch (err) {
                  adminToastError(err, "Échec de l'import.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer les logos des expériences
            </button>
          ) : null}
          <Link href="/admin/logos/new" className="admin-btn-primary">
            Nouveau logo
          </Link>
        </div>
      </div>

      <div className="admin-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p id="logo-colors-label" className="admin-card-title">
              Couleurs des logos
            </p>
            <p className="admin-card-copy">
              {showColors
                ? "Les logos apparaissent en couleurs sur le site."
                : "Les logos apparaissent sans couleurs sur le site."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showColors}
            aria-labelledby="logo-colors-label"
            className={`admin-switch${showColors ? " is-on" : ""}`}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await setShowColors({ showColors: !showColors });
                adminToastSuccess(
                  showColors
                    ? "Couleurs des logos désactivées."
                    : "Couleurs des logos activées.",
                );
              } catch (err) {
                adminToastError(
                  err,
                  "Impossible de mettre à jour les couleurs.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <span className="admin-switch-thumb" />
          </button>
        </div>
      </div>

      {logos.length === 0 ? (
        <div className="admin-card">
          <p className="admin-card-copy">
            Aucun logo choisi pour le moment. Importez les logos des expériences
            ou ajoutez un logo. Tant que cette liste est vide, le site affiche
            encore les logos des expériences publiées.
          </p>
        </div>
      ) : (
        <div className="admin-stack">
          {logos.map((item, index) => (
            <article key={item._id} className="admin-card">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black md:w-44">
                  {item.resolvedImageUrl ? (
                    <Image
                      src={item.resolvedImageUrl}
                      alt={item.name}
                      fill
                      unoptimized={
                        item.resolvedImageUrl.startsWith("http") ||
                        item.resolvedImageUrl.endsWith(".svg")
                      }
                      className={previewClassName}
                      sizes="176px"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="admin-card-title">{item.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        item.published
                          ? "bg-black text-white"
                          : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {item.published ? "Affiché" : "Masqué"}
                    </span>
                    <span className="text-xs text-[var(--admin-muted)]">
                      ordre {item.order}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/logos/${item._id}`}
                      className="admin-btn-ghost"
                    >
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === 0}
                      onClick={async () => {
                        const ids = logos.map((entry) => entry._id);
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
                      disabled={busy || index === logos.length - 1}
                      onClick={async () => {
                        const ids = logos.map((entry) => entry._id);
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
                        if (!window.confirm(`Supprimer « ${item.name} » ?`)) {
                          return;
                        }
                        setBusy(true);
                        try {
                          await removeLogo({
                            id: item._id as Id<"showcaseLogos">,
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
