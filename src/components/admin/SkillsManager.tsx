"use client";

import { useMutation, useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

export default function SkillsManager() {
  const skills = useQuery(api.skills.listAllSkills);
  const abilities = useQuery(api.skills.listAllAbilities);
  const seedFromLocales = useMutation(api.skills.seedFromLocales);
  const removeSkill = useMutation(api.skills.removeSkill);
  const removeAbility = useMutation(api.skills.removeAbility);
  const reorderSkills = useMutation(api.skills.reorderSkills);
  const reorderAbilities = useMutation(api.skills.reorderAbilities);

  const [busy, setBusy] = useState(false);

  if (skills === undefined || abilities === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = skills.length === 0 || abilities.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Compétences</h2>
          <p className="admin-card-copy">
            Gérer la grille de compétences et les atouts (Feature cards).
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
                      ? "Les compétences existent déjà."
                      : `${result.skills} compétences et ${result.abilities} atouts importés.`,
                  );
                } catch (err) {
                  adminToastError(err, "Échec de l'import.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer le contenu actuel
            </button>
          ) : null}
        </div>
      </div>

      <section className="admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Grille de compétences</h3>
          <Link href="/admin/skills/new" className="admin-btn-primary">
            Nouvelle compétence
          </Link>
        </div>
        {skills.length === 0 ? (
          <div className="admin-card">
            <p className="admin-card-copy">Aucune compétence pour le moment.</p>
          </div>
        ) : (
          skills.map((item, index) => (
            <article key={item._id} className="admin-card">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black/[0.03]">
                  {item.resolvedImageUrl ? (
                    <Image
                      src={item.resolvedImageUrl}
                      alt={item.name.fr}
                      fill
                      unoptimized={item.resolvedImageUrl.startsWith("http")}
                      className="object-contain p-2"
                      sizes="64px"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold">{item.name.fr}</h4>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        item.published
                          ? "bg-black text-white"
                          : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {item.published ? "Publié" : "Brouillon"}
                    </span>
                    {item.level !== undefined ? (
                      <span className="text-xs text-[var(--admin-muted)]">
                        niveau {item.level}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/skills/${item._id}`}
                      className="admin-btn-ghost"
                    >
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === 0}
                      onClick={async () => {
                        const ids = skills.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index - 1], next[index]] = [
                          next[index],
                          next[index - 1],
                        ];
                        setBusy(true);
                        try {
                          await reorderSkills({ orderedIds: next });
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
                      disabled={busy || index === skills.length - 1}
                      onClick={async () => {
                        const ids = skills.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index], next[index + 1]] = [
                          next[index + 1],
                          next[index],
                        ];
                        setBusy(true);
                        try {
                          await reorderSkills({ orderedIds: next });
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
                            `Supprimer « ${item.name.fr} » ?`,
                          )
                        ) {
                          return;
                        }
                        setBusy(true);
                        try {
                          await removeSkill({
                            id: item._id as Id<"skills">,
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
          ))
        )}
      </section>

      <section className="admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Atouts (Feature cards)</h3>
          <Link href="/admin/skills/abilities/new" className="admin-btn-primary">
            Nouvel atout
          </Link>
        </div>
        {abilities.length === 0 ? (
          <div className="admin-card">
            <p className="admin-card-copy">Aucun atout pour le moment.</p>
          </div>
        ) : (
          abilities.map((item, index) => (
            <article key={item._id} className="admin-card">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-black/[0.03]">
                  {item.resolvedImageUrl ? (
                    <Image
                      src={item.resolvedImageUrl}
                      alt={item.title.fr}
                      fill
                      unoptimized={item.resolvedImageUrl.startsWith("http")}
                      className="object-contain p-2"
                      sizes="64px"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold">{item.title.fr}</h4>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        item.published
                          ? "bg-black text-white"
                          : "border border-[var(--admin-border)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {item.published ? "Publié" : "Brouillon"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--admin-muted)]">
                    {item.description.fr}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/skills/abilities/${item._id}`}
                      className="admin-btn-ghost"
                    >
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      disabled={busy || index === 0}
                      onClick={async () => {
                        const ids = abilities.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index - 1], next[index]] = [
                          next[index],
                          next[index - 1],
                        ];
                        setBusy(true);
                        try {
                          await reorderAbilities({ orderedIds: next });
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
                      disabled={busy || index === abilities.length - 1}
                      onClick={async () => {
                        const ids = abilities.map((entry) => entry._id);
                        const next = [...ids];
                        [next[index], next[index + 1]] = [
                          next[index + 1],
                          next[index],
                        ];
                        setBusy(true);
                        try {
                          await reorderAbilities({ orderedIds: next });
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
                            `Supprimer « ${item.title.fr} » ?`,
                          )
                        ) {
                          return;
                        }
                        setBusy(true);
                        try {
                          await removeAbility({
                            id: item._id as Id<"abilities">,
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
          ))
        )}
      </section>
    </div>
  );
}
