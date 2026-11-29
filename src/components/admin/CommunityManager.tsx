"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

export default function CommunityManager() {
  const data = useQuery(api.community.getAdmin);
  const seedFromLocales = useMutation(api.community.seedFromLocales);
  const upsertHighlight = useMutation(api.community.upsertHighlight);
  const removePhoto = useMutation(api.community.removePhoto);
  const reorderPhotos = useMutation(api.community.reorderPhotos);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    slug: "coding-club-cayes",
    titleEn: "",
    titleFr: "",
    subtitleEn: "",
    subtitleFr: "",
    organizationEn: "",
    organizationFr: "",
    organizationUrl: "",
    memberSinceEn: "",
    memberSinceFr: "",
    locationEn: "",
    locationFr: "",
    descriptionEn: "",
    descriptionFr: "",
    githubUsername: "odilson-dev",
    githubUrl: "https://github.com/odilson-dev",
    published: true,
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      slug: data.slug,
      titleEn: data.title.en,
      titleFr: data.title.fr,
      subtitleEn: data.subtitle.en,
      subtitleFr: data.subtitle.fr,
      organizationEn: data.organization.en,
      organizationFr: data.organization.fr,
      organizationUrl: data.organizationUrl,
      memberSinceEn: data.memberSince.en,
      memberSinceFr: data.memberSince.fr,
      locationEn: data.location.en,
      locationFr: data.location.fr,
      descriptionEn: data.description.en.join("\n\n"),
      descriptionFr: data.description.fr.join("\n\n"),
      githubUsername: data.githubUsername,
      githubUrl: data.githubUrl,
      published: data.published,
    });
  }, [data]);

  if (data === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const photos = data?.photos ?? [];
  const needsSeed = !data || photos.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Galerie</h2>
          <p className="admin-card-copy">
            Gerer les photos de la galerie et le compte GitHub affiche.
          </p>
        </div>
        {needsSeed ? (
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
                    ? "Le contenu communaute existe deja."
                    : "Contenu communaute importe.",
                );
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Echec de l'import.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Importer le contenu actuel
          </button>
        ) : null}
      </div>

      {message ? (
        <p className="text-sm text-[var(--admin-muted)]">{message}</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <form
        className="admin-form admin-card admin-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await upsertHighlight({
              slug: form.slug.trim(),
              title: { en: form.titleEn.trim(), fr: form.titleFr.trim() },
              subtitle: {
                en: form.subtitleEn.trim(),
                fr: form.subtitleFr.trim(),
              },
              organization: {
                en: form.organizationEn.trim(),
                fr: form.organizationFr.trim(),
              },
              organizationUrl: form.organizationUrl.trim(),
              memberSince: {
                en: form.memberSinceEn.trim(),
                fr: form.memberSinceFr.trim(),
              },
              location: {
                en: form.locationEn.trim(),
                fr: form.locationFr.trim(),
              },
              description: {
                en: form.descriptionEn
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
                fr: form.descriptionFr
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              },
              githubUsername: form.githubUsername.trim(),
              githubUrl: form.githubUrl.trim(),
              published: form.published,
            });
            setMessage("Highlight enregistre.");
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Echec de l'enregistrement.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <h3 className="admin-card-title">Highlight</h3>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="titleEn">Titre (EN)</label>
            <input
              id="titleEn"
              value={form.titleEn}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, titleEn: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="titleFr">Titre (FR)</label>
            <input
              id="titleFr"
              value={form.titleFr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, titleFr: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="subtitleEn">Sous-titre (EN)</label>
            <input
              id="subtitleEn"
              value={form.subtitleEn}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, subtitleEn: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="subtitleFr">Sous-titre (FR)</label>
            <input
              id="subtitleFr"
              value={form.subtitleFr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, subtitleFr: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="orgEn">Organisation (EN)</label>
            <input
              id="orgEn"
              value={form.organizationEn}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  organizationEn: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="orgFr">Organisation (FR)</label>
            <input
              id="orgFr"
              value={form.organizationFr}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  organizationFr: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div>
          <label htmlFor="orgUrl">URL organisation</label>
          <input
            id="orgUrl"
            type="url"
            value={form.organizationUrl}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                organizationUrl: event.target.value,
              }))
            }
            required
            disabled={busy}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="sinceEn">Membre depuis (EN)</label>
            <input
              id="sinceEn"
              value={form.memberSinceEn}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  memberSinceEn: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="sinceFr">Membre depuis (FR)</label>
            <input
              id="sinceFr"
              value={form.memberSinceFr}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  memberSinceFr: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="locEn">Lieu (EN)</label>
            <input
              id="locEn"
              value={form.locationEn}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, locationEn: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="locFr">Lieu (FR)</label>
            <input
              id="locFr"
              value={form.locationFr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, locationFr: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="descEn">Description (EN, paragraphes separes)</label>
            <textarea
              id="descEn"
              rows={8}
              value={form.descriptionEn}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  descriptionEn: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="descFr">Description (FR, paragraphes separes)</label>
            <textarea
              id="descFr"
              rows={8}
              value={form.descriptionFr}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  descriptionFr: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="ghUser">GitHub username</label>
            <input
              id="ghUser"
              value={form.githubUsername}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  githubUsername: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="ghUrl">GitHub URL</label>
            <input
              id="ghUrl"
              type="url"
              value={form.githubUrl}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, githubUrl: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 !mb-0">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, published: event.target.checked }))
            }
            disabled={busy}
            className="!w-auto"
          />
          <span>Publie sur le site</span>
        </label>
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          Enregistrer le highlight
        </button>
      </form>

      <section className="admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Galerie</h3>
          <Link
            href="/admin/community/photos/new"
            className="admin-btn-primary"
          >
            Nouvelle photo
          </Link>
        </div>
        {photos.length === 0 ? (
          <div className="admin-card">
            <p className="admin-card-copy">Aucune photo pour le moment.</p>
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
                    <h4 className="font-semibold">{photo.caption.fr}</h4>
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
                      {photo.published ? "Publie" : "Brouillon"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/community/photos/${photo._id}`}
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
          ))
        )}
      </section>
    </div>
  );
}
