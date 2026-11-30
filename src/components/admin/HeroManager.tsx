"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import ImageUploadField from "./ImageUploadField";
import LocalizedPair from "./LocalizedPair";

export default function HeroManager() {
  const hero = useQuery(api.editorial.getHero);
  const words = useQuery(api.editorial.listAllHeroWords);
  const seedFromLocales = useMutation(api.editorial.seedFromLocales);
  const upsertHero = useMutation(api.editorial.upsertHero);
  const createHeroWord = useMutation(api.editorial.createHeroWord);
  const updateHeroWord = useMutation(api.editorial.updateHeroWord);
  const removeHeroWord = useMutation(api.editorial.removeHeroWord);

  const [busy, setBusy] = useState(false);
  const [heroForm, setHeroForm] = useState({
    shapingEn: "",
    shapingFr: "",
    intoEn: "",
    intoFr: "",
    resultsEn: "",
    resultsFr: "",
    bioEn: "",
    bioFr: "",
    ctaEn: "",
    ctaFr: "",
  });

  useEffect(() => {
    if (!hero) return;
    setHeroForm({
      shapingEn: hero.shaping.en,
      shapingFr: hero.shaping.fr,
      intoEn: hero.intoRealProjects.en,
      intoFr: hero.intoRealProjects.fr,
      resultsEn: hero.thatDeliverResults.en,
      resultsFr: hero.thatDeliverResults.fr,
      bioEn: hero.bio.en,
      bioFr: hero.bio.fr,
      ctaEn: hero.cta.en,
      ctaFr: hero.cta.fr,
    });
  }, [hero]);

  if (hero === undefined || words === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = !hero || words.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Hero</h2>
          <p className="admin-card-copy">
            Titres, bio, CTA et mots rotatifs de la section d&apos;accueil.
          </p>
        </div>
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
                    ? "Le contenu éditorial existe déjà."
                    : "Contenu éditorial importé.",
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

      <form
        className="admin-form admin-card admin-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          try {
            await upsertHero({
              shaping: {
                en: heroForm.shapingEn.trim(),
                fr: heroForm.shapingFr.trim(),
              },
              intoRealProjects: {
                en: heroForm.intoEn.trim(),
                fr: heroForm.intoFr.trim(),
              },
              thatDeliverResults: {
                en: heroForm.resultsEn.trim(),
                fr: heroForm.resultsFr.trim(),
              },
              bio: { en: heroForm.bioEn.trim(), fr: heroForm.bioFr.trim() },
              cta: { en: heroForm.ctaEn.trim(), fr: heroForm.ctaFr.trim() },
            });
            adminToastSuccess("Hero enregistré.");
          } catch (err) {
            adminToastError(err, "Échec de l'enregistrement.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <h3 className="admin-card-title">Textes</h3>
        <LocalizedPair
          id="shaping"
          labelEn="Ligne 1 (EN)"
          labelFr="Ligne 1 (FR)"
          valueEn={heroForm.shapingEn}
          valueFr={heroForm.shapingFr}
          onChangeEn={(value) =>
            setHeroForm((prev) => ({ ...prev, shapingEn: value }))
          }
          onChangeFr={(value) =>
            setHeroForm((prev) => ({ ...prev, shapingFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="into"
          labelEn="Ligne 2 (EN)"
          labelFr="Ligne 2 (FR)"
          valueEn={heroForm.intoEn}
          valueFr={heroForm.intoFr}
          onChangeEn={(value) =>
            setHeroForm((prev) => ({ ...prev, intoEn: value }))
          }
          onChangeFr={(value) =>
            setHeroForm((prev) => ({ ...prev, intoFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="results"
          labelEn="Ligne 3 (EN)"
          labelFr="Ligne 3 (FR)"
          valueEn={heroForm.resultsEn}
          valueFr={heroForm.resultsFr}
          onChangeEn={(value) =>
            setHeroForm((prev) => ({ ...prev, resultsEn: value }))
          }
          onChangeFr={(value) =>
            setHeroForm((prev) => ({ ...prev, resultsFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="bio"
          labelEn="Bio (EN)"
          labelFr="Bio (FR)"
          valueEn={heroForm.bioEn}
          valueFr={heroForm.bioFr}
          onChangeEn={(value) =>
            setHeroForm((prev) => ({ ...prev, bioEn: value }))
          }
          onChangeFr={(value) =>
            setHeroForm((prev) => ({ ...prev, bioFr: value }))
          }
          multiline
          disabled={busy}
        />
        <LocalizedPair
          id="cta"
          labelEn="CTA (EN)"
          labelFr="CTA (FR)"
          valueEn={heroForm.ctaEn}
          valueFr={heroForm.ctaFr}
          onChangeEn={(value) =>
            setHeroForm((prev) => ({ ...prev, ctaEn: value }))
          }
          onChangeFr={(value) =>
            setHeroForm((prev) => ({ ...prev, ctaFr: value }))
          }
          disabled={busy}
        />
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          Enregistrer le hero
        </button>
      </form>

      <section className="admin-card admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Mots rotatifs</h3>
          <button
            type="button"
            className="admin-btn-ghost"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await createHeroWord({
                  text: { en: "New", fr: "Nouveau" },
                  imageUrl: "/images/ideas.svg",
                  order: words.length,
                  published: true,
                });
                adminToastSuccess("Mot ajouté.");
              } catch (err) {
                adminToastError(err, "Ajout impossible.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Ajouter un mot
          </button>
        </div>
        {words.map((word) => (
          <HeroWordRow
            key={word._id}
            word={word}
            disabled={busy}
            onSave={async (payload) => {
              setBusy(true);
              try {
                await updateHeroWord(payload);
                adminToastSuccess("Mot enregistré.");
              } catch (err) {
                adminToastError(err, "Échec de l'enregistrement.");
              } finally {
                setBusy(false);
              }
            }}
            onRemove={async () => {
              if (!window.confirm("Supprimer ce mot ?")) return;
              setBusy(true);
              try {
                await removeHeroWord({ id: word._id });
                adminToastSuccess("Mot supprimé.");
              } catch (err) {
                adminToastError(err, "Suppression impossible.");
              } finally {
                setBusy(false);
              }
            }}
          />
        ))}
      </section>
    </div>
  );
}

function HeroWordRow({
  word,
  disabled,
  onSave,
  onRemove,
}: {
  word: {
    _id: Id<"heroWords">;
    text: { en: string; fr: string };
    imageStorageId?: Id<"_storage">;
    imageUrl?: string;
    resolvedImageUrl: string | null;
    order: number;
    published: boolean;
  };
  disabled?: boolean;
  onSave: (payload: {
    id: Id<"heroWords">;
    text: { en: string; fr: string };
    imageStorageId?: Id<"_storage">;
    imageUrl?: string;
    order: number;
    published: boolean;
  }) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [textEn, setTextEn] = useState(word.text.en);
  const [textFr, setTextFr] = useState(word.text.fr);
  const [order, setOrder] = useState(word.order);
  const [published, setPublished] = useState(word.published);
  const [imageStorageId, setImageStorageId] = useState<Id<"_storage"> | null>(
    word.imageStorageId ?? null,
  );
  const [imageUrl, setImageUrl] = useState<string | null>(word.imageUrl ?? null);
  const [resolvedImageUrl, setResolvedImageUrl] = useState(
    word.resolvedImageUrl,
  );

  return (
    <div className="admin-form rounded-xl border border-[var(--admin-border)] p-4 admin-stack">
      <LocalizedPair
        id={`word-${word._id}`}
        labelEn="Texte (EN)"
        labelFr="Texte (FR)"
        valueEn={textEn}
        valueFr={textFr}
        onChangeEn={setTextEn}
        onChangeFr={setTextFr}
        disabled={disabled}
      />
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={`word-order-${word._id}`}>Ordre</label>
          <input
            id={`word-order-${word._id}`}
            type="number"
            min={0}
            value={order}
            onChange={(event) => setOrder(Number(event.target.value) || 0)}
            disabled={disabled}
          />
        </div>
        <label className="flex items-center gap-2 !mb-0 self-end">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            disabled={disabled}
            className="!w-auto"
          />
          <span>Publié</span>
        </label>
      </div>
      <ImageUploadField
        label="Icône"
        storageId={imageStorageId}
        previewUrl={resolvedImageUrl}
        disabled={disabled}
        onChange={({ storageId, previewUrl, clearStaticUrl }) => {
          setImageStorageId(storageId);
          setResolvedImageUrl(previewUrl);
          if (clearStaticUrl) setImageUrl(null);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-btn-primary"
          disabled={disabled}
          onClick={() =>
            onSave({
              id: word._id,
              text: { en: textEn.trim(), fr: textFr.trim() },
              imageStorageId: imageStorageId ?? undefined,
              imageUrl: imageUrl ?? undefined,
              order,
              published,
            })
          }
        >
          Enregistrer
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={disabled}
          onClick={onRemove}
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
