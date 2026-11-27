"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ImageUploadField from "./ImageUploadField";

function LocalizedPair({
  id,
  labelEn,
  labelFr,
  valueEn,
  valueFr,
  onChangeEn,
  onChangeFr,
  multiline = false,
  disabled,
}: {
  id: string;
  labelEn: string;
  labelFr: string;
  valueEn: string;
  valueFr: string;
  onChangeEn: (value: string) => void;
  onChangeFr: (value: string) => void;
  multiline?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <label htmlFor={`${id}-en`}>{labelEn}</label>
        {multiline ? (
          <textarea
            id={`${id}-en`}
            rows={4}
            value={valueEn}
            onChange={(event) => onChangeEn(event.target.value)}
            disabled={disabled}
            required
          />
        ) : (
          <input
            id={`${id}-en`}
            value={valueEn}
            onChange={(event) => onChangeEn(event.target.value)}
            disabled={disabled}
            required
          />
        )}
      </div>
      <div>
        <label htmlFor={`${id}-fr`}>{labelFr}</label>
        {multiline ? (
          <textarea
            id={`${id}-fr`}
            rows={4}
            value={valueFr}
            onChange={(event) => onChangeFr(event.target.value)}
            disabled={disabled}
            required
          />
        ) : (
          <input
            id={`${id}-fr`}
            value={valueFr}
            onChange={(event) => onChangeFr(event.target.value)}
            disabled={disabled}
            required
          />
        )}
      </div>
    </div>
  );
}

export default function EditorialManager() {
  const hero = useQuery(api.editorial.getHero);
  const about = useQuery(api.editorial.getAbout);
  const words = useQuery(api.editorial.listAllHeroWords);
  const counters = useQuery(api.editorial.listAllCounters);

  const seedFromLocales = useMutation(api.editorial.seedFromLocales);
  const upsertHero = useMutation(api.editorial.upsertHero);
  const upsertAbout = useMutation(api.editorial.upsertAbout);
  const createHeroWord = useMutation(api.editorial.createHeroWord);
  const updateHeroWord = useMutation(api.editorial.updateHeroWord);
  const removeHeroWord = useMutation(api.editorial.removeHeroWord);
  const createCounter = useMutation(api.editorial.createCounter);
  const updateCounter = useMutation(api.editorial.updateCounter);
  const removeCounter = useMutation(api.editorial.removeCounter);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const [aboutForm, setAboutForm] = useState({
    titleEn: "",
    titleFr: "",
    subEn: "",
    subFr: "",
    paragraphsEn: "",
    paragraphsFr: "",
    communityLinkEn: "",
    communityLinkFr: "",
    communitySuffixEn: "",
    communitySuffixFr: "",
    viewWorkEn: "",
    viewWorkFr: "",
    communityParagraphIndex: 2,
    imageStorageId: null as Id<"_storage"> | null,
    imageUrl: null as string | null,
    resolvedImageUrl: null as string | null,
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

  useEffect(() => {
    if (!about) return;
    setAboutForm({
      titleEn: about.title.en,
      titleFr: about.title.fr,
      subEn: about.sub.en,
      subFr: about.sub.fr,
      paragraphsEn: about.paragraphs.en.join("\n\n"),
      paragraphsFr: about.paragraphs.fr.join("\n\n"),
      communityLinkEn: about.communityLink.en,
      communityLinkFr: about.communityLink.fr,
      communitySuffixEn: about.communitySuffix.en,
      communitySuffixFr: about.communitySuffix.fr,
      viewWorkEn: about.viewWork.en,
      viewWorkFr: about.viewWork.fr,
      communityParagraphIndex: about.communityParagraphIndex,
      imageStorageId: about.imageStorageId ?? null,
      imageUrl: about.imageUrl ?? null,
      resolvedImageUrl: about.resolvedImageUrl,
    });
  }, [about]);

  if (
    hero === undefined ||
    about === undefined ||
    words === undefined ||
    counters === undefined
  ) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = !hero || !about || words.length === 0 || counters.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">A propos / Hero</h2>
          <p className="admin-card-copy">
            Contenu editorial du hero, de la section A propos et des compteurs.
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
                    ? "Le contenu editorial existe deja."
                    : "Contenu editorial importe.",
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
            setMessage("Hero enregistre.");
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Echec de l'enregistrement.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <h3 className="admin-card-title">Hero</h3>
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
          <h3 className="admin-card-title">Mots rotatifs du hero</h3>
          <button
            type="button"
            className="admin-btn-ghost"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await createHeroWord({
                  text: { en: "New", fr: "Nouveau" },
                  imageUrl: "/images/ideas.svg",
                  order: words.length,
                  published: true,
                });
                setMessage("Mot ajoute.");
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Ajout impossible.",
                );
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
              setError(null);
              try {
                await updateHeroWord(payload);
                setMessage("Mot enregistre.");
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
            onRemove={async () => {
              if (!window.confirm("Supprimer ce mot ?")) return;
              setBusy(true);
              setError(null);
              try {
                await removeHeroWord({ id: word._id });
                setMessage("Mot supprime.");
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
          />
        ))}
      </section>

      <form
        className="admin-form admin-card admin-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await upsertAbout({
              title: {
                en: aboutForm.titleEn.trim(),
                fr: aboutForm.titleFr.trim(),
              },
              sub: { en: aboutForm.subEn.trim(), fr: aboutForm.subFr.trim() },
              paragraphs: {
                en: aboutForm.paragraphsEn
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
                fr: aboutForm.paragraphsFr
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              },
              communityLink: {
                en: aboutForm.communityLinkEn.trim(),
                fr: aboutForm.communityLinkFr.trim(),
              },
              communitySuffix: {
                en: aboutForm.communitySuffixEn.trim(),
                fr: aboutForm.communitySuffixFr.trim(),
              },
              viewWork: {
                en: aboutForm.viewWorkEn.trim(),
                fr: aboutForm.viewWorkFr.trim(),
              },
              communityParagraphIndex: aboutForm.communityParagraphIndex,
              imageStorageId: aboutForm.imageStorageId ?? undefined,
              imageUrl: aboutForm.imageUrl ?? undefined,
            });
            setMessage("A propos enregistre.");
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Echec de l'enregistrement.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <h3 className="admin-card-title">A propos</h3>
        <LocalizedPair
          id="about-title"
          labelEn="Titre (EN)"
          labelFr="Titre (FR)"
          valueEn={aboutForm.titleEn}
          valueFr={aboutForm.titleFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, titleEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, titleFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="about-sub"
          labelEn="Sous-titre (EN)"
          labelFr="Sous-titre (FR)"
          valueEn={aboutForm.subEn}
          valueFr={aboutForm.subFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, subEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, subFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="about-paragraphs"
          labelEn="Paragraphes (EN, separes par une ligne vide)"
          labelFr="Paragraphes (FR, separes par une ligne vide)"
          valueEn={aboutForm.paragraphsEn}
          valueFr={aboutForm.paragraphsFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, paragraphsEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, paragraphsFr: value }))
          }
          multiline
          disabled={busy}
        />
        <LocalizedPair
          id="community-link"
          labelEn="Lien communaute (EN)"
          labelFr="Lien communaute (FR)"
          valueEn={aboutForm.communityLinkEn}
          valueFr={aboutForm.communityLinkFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, communityLinkEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, communityLinkFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="community-suffix"
          labelEn="Suffixe communaute (EN)"
          labelFr="Suffixe communaute (FR)"
          valueEn={aboutForm.communitySuffixEn}
          valueFr={aboutForm.communitySuffixFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, communitySuffixEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, communitySuffixFr: value }))
          }
          disabled={busy}
        />
        <LocalizedPair
          id="view-work"
          labelEn="CTA (EN)"
          labelFr="CTA (FR)"
          valueEn={aboutForm.viewWorkEn}
          valueFr={aboutForm.viewWorkFr}
          onChangeEn={(value) =>
            setAboutForm((prev) => ({ ...prev, viewWorkEn: value }))
          }
          onChangeFr={(value) =>
            setAboutForm((prev) => ({ ...prev, viewWorkFr: value }))
          }
          disabled={busy}
        />
        <div>
          <label htmlFor="community-index">
            Index du paragraphe avec lien communaute
          </label>
          <input
            id="community-index"
            type="number"
            min={0}
            value={aboutForm.communityParagraphIndex}
            onChange={(event) =>
              setAboutForm((prev) => ({
                ...prev,
                communityParagraphIndex: Number(event.target.value) || 0,
              }))
            }
            disabled={busy}
          />
        </div>
        <ImageUploadField
          label="Photo"
          storageId={aboutForm.imageStorageId}
          previewUrl={aboutForm.resolvedImageUrl}
          disabled={busy}
          onChange={({ storageId, previewUrl, clearStaticUrl }) => {
            setAboutForm((prev) => ({
              ...prev,
              imageStorageId: storageId,
              resolvedImageUrl: previewUrl,
              imageUrl: clearStaticUrl ? null : prev.imageUrl,
            }));
          }}
        />
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          Enregistrer a propos
        </button>
      </form>

      <section className="admin-card admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Compteurs</h3>
          <button
            type="button"
            className="admin-btn-ghost"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await createCounter({
                  value: 0,
                  suffix: "+",
                  label: { en: "New metric", fr: "Nouvelle metrique" },
                  order: counters.length,
                  published: true,
                });
                setMessage("Compteur ajoute.");
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Ajout impossible.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Ajouter un compteur
          </button>
        </div>
        {counters.map((item) => (
          <CounterRow
            key={item._id}
            item={item}
            disabled={busy}
            onSave={async (payload) => {
              setBusy(true);
              setError(null);
              try {
                await updateCounter(payload);
                setMessage("Compteur enregistre.");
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
            onRemove={async () => {
              if (!window.confirm("Supprimer ce compteur ?")) return;
              setBusy(true);
              setError(null);
              try {
                await removeCounter({ id: item._id });
                setMessage("Compteur supprime.");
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
          <span>Publie</span>
        </label>
      </div>
      <ImageUploadField
        label="Icone"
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

function CounterRow({
  item,
  disabled,
  onSave,
  onRemove,
}: {
  item: {
    _id: Id<"counterItems">;
    value: number;
    suffix: string;
    label: { en: string; fr: string };
    order: number;
    published: boolean;
  };
  disabled?: boolean;
  onSave: (payload: {
    id: Id<"counterItems">;
    value: number;
    suffix: string;
    label: { en: string; fr: string };
    order: number;
    published: boolean;
  }) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [value, setValue] = useState(item.value);
  const [suffix, setSuffix] = useState(item.suffix);
  const [labelEn, setLabelEn] = useState(item.label.en);
  const [labelFr, setLabelFr] = useState(item.label.fr);
  const [order, setOrder] = useState(item.order);
  const [published, setPublished] = useState(item.published);

  return (
    <div className="admin-form rounded-xl border border-[var(--admin-border)] p-4 admin-stack">
      <LocalizedPair
        id={`counter-${item._id}`}
        labelEn="Label (EN)"
        labelFr="Label (FR)"
        valueEn={labelEn}
        valueFr={labelFr}
        onChangeEn={setLabelEn}
        onChangeFr={setLabelFr}
        disabled={disabled}
      />
      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <label htmlFor={`counter-value-${item._id}`}>Valeur</label>
          <input
            id={`counter-value-${item._id}`}
            type="number"
            value={value}
            onChange={(event) => setValue(Number(event.target.value) || 0)}
            disabled={disabled}
          />
        </div>
        <div>
          <label htmlFor={`counter-suffix-${item._id}`}>Suffixe</label>
          <input
            id={`counter-suffix-${item._id}`}
            value={suffix}
            onChange={(event) => setSuffix(event.target.value)}
            disabled={disabled}
          />
        </div>
        <div>
          <label htmlFor={`counter-order-${item._id}`}>Ordre</label>
          <input
            id={`counter-order-${item._id}`}
            type="number"
            min={0}
            value={order}
            onChange={(event) => setOrder(Number(event.target.value) || 0)}
            disabled={disabled}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 !mb-0">
        <input
          type="checkbox"
          checked={published}
          onChange={(event) => setPublished(event.target.checked)}
          disabled={disabled}
          className="!w-auto"
        />
        <span>Publie</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-btn-primary"
          disabled={disabled}
          onClick={() =>
            onSave({
              id: item._id,
              value,
              suffix: suffix.trim(),
              label: { en: labelEn.trim(), fr: labelFr.trim() },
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
