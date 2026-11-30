"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

export default function GalleryManager() {
  const data = useQuery(api.community.getAdmin);
  const seedFromLocales = useMutation(api.community.seedFromLocales);
  const removePhoto = useMutation(api.community.removePhoto);
  const reorderPhotos = useMutation(api.community.reorderPhotos);

  const [busy, setBusy] = useState(false);

  if (data === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const photos = data?.photos ?? [];
  const needsSeed = photos.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Galerie</h2>
          <p className="admin-card-copy">
            Gérer les photos affichées dans la galerie du site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {needsSeed ? (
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
                      ? "Des photos existent déjà."
                      : `${result.photos} photos importées.`,
                  );
                } catch (err) {
                  adminToastError(err, "Échec de l'import.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer les photos actuelles
            </button>
          ) : null}
          <Link href="/admin/galery/photos/new" className="admin-btn-primary">
            Nouvelle photo
          </Link>
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="admin-card">
          <p className="admin-card-copy">
            Aucune photo pour le moment. Importez le contenu actuel ou ajoutez
            une photo.
          </p>
        </div>
      ) : (
        photos.map((photo, index) => (
          <article key={photo._id} className="admin-card">
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black/[0.03] md:w-44">
                {photo.resolvedImageUrl ? (
                  <Image
                    src={photo.resolvedImageUrl}
                    alt={photo.alt.fr}
                    fill
                    unoptimized={photo.resolvedImageUrl.startsWith("http")}
                    className="object-cover"
                    sizes="176px"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="admin-card-title">{photo.caption.fr}</h3>
                  {photo.featured ? (
                    <span className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white">
                      Mise en avant
                    </span>
                  ) : null}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      photo.published
                        ? "bg-black text-white"
                        : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                    }`}
                  >
                    {photo.published ? "Publié" : "Brouillon"}
                  </span>
                  <span className="text-xs text-[var(--admin-muted)]">
                    ordre {photo.order}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/admin/galery/photos/${photo._id}`}
                    className="admin-btn-ghost"
                  >
                    Modifier
                  </Link>
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    disabled={busy || index === 0}
                    onClick={async () => {
                      const ids = photos.map((entry) => entry._id);
                      const next = [...ids];
                      [next[index - 1], next[index]] = [
                        next[index],
                        next[index - 1],
                      ];
                      setBusy(true);
                      try {
                        await reorderPhotos({ orderedIds: next });
                        adminToastSuccess("Ordre mis à jour.");
                      } catch (err) {
                        adminToastError(err, "Impossible de réordonner.");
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
                    disabled={busy || index === photos.length - 1}
                    onClick={async () => {
                      const ids = photos.map((entry) => entry._id);
                      const next = [...ids];
                      [next[index], next[index + 1]] = [
                        next[index + 1],
                        next[index],
                      ];
                      setBusy(true);
                      try {
                        await reorderPhotos({ orderedIds: next });
                        adminToastSuccess("Ordre mis à jour.");
                      } catch (err) {
                        adminToastError(err, "Impossible de réordonner.");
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
                      if (!window.confirm("Supprimer cette photo ?")) return;
                      setBusy(true);
                      try {
                        await removePhoto({
                          id: photo._id as Id<"communityPhotos">,
                        });
                        adminToastSuccess("Suppression effectuée.");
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
        ))
      )}
    </div>
  );
}
