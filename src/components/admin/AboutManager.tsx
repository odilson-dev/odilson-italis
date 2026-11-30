"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import ImageUploadField from "./ImageUploadField";
import LocalizedPair from "./LocalizedPair";

export default function AboutManager() {
  const about = useQuery(api.editorial.getAbout);
  const seedFromLocales = useMutation(api.editorial.seedFromLocales);
  const upsertAbout = useMutation(api.editorial.upsertAbout);

  const [busy, setBusy] = useState(false);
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

  if (about === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = !about;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">À propos</h2>
          <p className="admin-card-copy">
            Textes et photo de la section À propos du site public.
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
            adminToastSuccess("À propos enregistré.");
          } catch (err) {
            adminToastError(err, "Échec de l'enregistrement.");
          } finally {
            setBusy(false);
          }
        }}
      >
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
          labelEn="Paragraphes (EN, séparés par une ligne vide)"
          labelFr="Paragraphes (FR, séparés par une ligne vide)"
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
          labelEn="Lien communauté (EN)"
          labelFr="Lien communauté (FR)"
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
          labelEn="Suffixe communauté (EN)"
          labelFr="Suffixe communauté (FR)"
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
            Index du paragraphe avec lien communauté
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
          Enregistrer À propos
        </button>
      </form>
    </div>
  );
}
