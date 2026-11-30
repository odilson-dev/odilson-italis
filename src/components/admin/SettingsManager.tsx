"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import ChangePasswordForm from "./ChangePasswordForm";
import ImageUploadField from "./ImageUploadField";
import RecoveryEmailCard from "./RecoveryEmailCard";

export default function SettingsManager() {
  const settings = useQuery(api.settings.get);
  const socials = useQuery(api.settings.listAllSocials);
  const seedFromLocales = useMutation(api.settings.seedFromLocales);
  const upsert = useMutation(api.settings.upsert);
  const createSocial = useMutation(api.settings.createSocial);
  const updateSocial = useMutation(api.settings.updateSocial);
  const removeSocial = useMutation(api.settings.removeSocial);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    displayName: "",
    legalName: "",
    roleEn: "",
    roleFr: "",
    resumeUrl: "",
    contactEmail: "",
    contactToName: "",
    profileImageStorageId: null as Id<"_storage"> | null,
    profileImageUrl: null as string | null,
    resolvedProfileImageUrl: null as string | null,
    contactImageStorageId: null as Id<"_storage"> | null,
    contactImageUrl: null as string | null,
    resolvedContactImageUrl: null as string | null,
  });

  useEffect(() => {
    if (!settings) return;
    setForm({
      displayName: settings.displayName,
      legalName: settings.legalName,
      roleEn: settings.role.en,
      roleFr: settings.role.fr,
      resumeUrl: settings.resumeUrl,
      contactEmail: settings.contactEmail,
      contactToName: settings.contactToName,
      profileImageStorageId: settings.profileImageStorageId ?? null,
      profileImageUrl: settings.profileImageUrl ?? null,
      resolvedProfileImageUrl: settings.resolvedProfileImageUrl,
      contactImageStorageId: settings.contactImageStorageId ?? null,
      contactImageUrl: settings.contactImageUrl ?? null,
      resolvedContactImageUrl: settings.resolvedContactImageUrl,
    });
  }, [settings]);

  if (settings === undefined || socials === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = !settings || socials.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Parametres</h2>
          <p className="admin-card-copy">
            Identite du site, contact, images et reseaux sociaux.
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
                    ? "Les parametres existent deja."
                    : "Parametres importes.",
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
            Importer les parametres actuels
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

      <RecoveryEmailCard />
      <ChangePasswordForm />

      <form
        className="admin-form admin-card admin-stack"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await upsert({
              displayName: form.displayName.trim(),
              legalName: form.legalName.trim(),
              role: { en: form.roleEn.trim(), fr: form.roleFr.trim() },
              resumeUrl: form.resumeUrl.trim(),
              contactEmail: form.contactEmail.trim(),
              contactToName: form.contactToName.trim(),
              profileImageStorageId: form.profileImageStorageId ?? undefined,
              profileImageUrl: form.profileImageUrl ?? undefined,
              contactImageStorageId: form.contactImageStorageId ?? undefined,
              contactImageUrl: form.contactImageUrl ?? undefined,
            });
            setMessage("Parametres enregistres.");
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
        <h3 className="admin-card-title">Identite</h3>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="displayName">Nom affiche</label>
            <input
              id="displayName"
              value={form.displayName}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  displayName: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="legalName">Nom legal (copyright)</label>
            <input
              id="legalName"
              value={form.legalName}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, legalName: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="roleEn">Role (EN)</label>
            <input
              id="roleEn"
              value={form.roleEn}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, roleEn: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="roleFr">Role (FR)</label>
            <input
              id="roleFr"
              value={form.roleFr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, roleFr: event.target.value }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>
        <div>
          <label htmlFor="resumeUrl">URL du CV</label>
          <input
            id="resumeUrl"
            type="url"
            value={form.resumeUrl}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, resumeUrl: event.target.value }))
            }
            required
            disabled={busy}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="contactToName">Nom destinataire (EmailJS)</label>
            <input
              id="contactToName"
              value={form.contactToName}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  contactToName: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
          <div>
            <label htmlFor="contactEmail">
              Email de notification (ex. Gmail)
            </label>
            <input
              id="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  contactEmail: event.target.value,
                }))
              }
              required
              disabled={busy}
            />
          </div>
        </div>

        <ImageUploadField
          label="Photo de profil (navbar / footer)"
          storageId={form.profileImageStorageId}
          previewUrl={form.resolvedProfileImageUrl}
          disabled={busy}
          onChange={({ storageId, previewUrl, clearStaticUrl }) => {
            setForm((prev) => ({
              ...prev,
              profileImageStorageId: storageId,
              resolvedProfileImageUrl: previewUrl,
              profileImageUrl: clearStaticUrl ? null : prev.profileImageUrl,
            }));
          }}
        />
        <ImageUploadField
          label="Image contact"
          storageId={form.contactImageStorageId}
          previewUrl={form.resolvedContactImageUrl}
          disabled={busy}
          onChange={({ storageId, previewUrl, clearStaticUrl }) => {
            setForm((prev) => ({
              ...prev,
              contactImageStorageId: storageId,
              resolvedContactImageUrl: previewUrl,
              contactImageUrl: clearStaticUrl ? null : prev.contactImageUrl,
            }));
          }}
        />

        <button type="submit" className="admin-btn-primary" disabled={busy}>
          Enregistrer les parametres
        </button>
      </form>

      <section className="admin-card admin-stack">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="admin-card-title">Reseaux sociaux</h3>
          <button
            type="button"
            className="admin-btn-ghost"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await createSocial({
                  key: `custom-${Date.now()}`,
                  label: "Nouveau",
                  url: "https://",
                  order: socials.length,
                  published: true,
                });
                setMessage("Lien social ajoute.");
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Ajout impossible.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Ajouter un lien
          </button>
        </div>
        <p className="text-sm text-[var(--admin-muted)]">
          Cles icones reconnues: instagram, github, twitter, linkedin.
        </p>
        {socials.map((link) => (
          <SocialRow
            key={link._id}
            link={link}
            disabled={busy}
            onSave={async (payload) => {
              setBusy(true);
              setError(null);
              try {
                await updateSocial(payload);
                setMessage("Lien social enregistre.");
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
              if (!window.confirm(`Supprimer « ${link.label} » ?`)) return;
              setBusy(true);
              setError(null);
              try {
                await removeSocial({ id: link._id });
                setMessage("Lien social supprime.");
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

function SocialRow({
  link,
  disabled,
  onSave,
  onRemove,
}: {
  link: {
    _id: Id<"socialLinks">;
    key: string;
    label: string;
    url: string;
    order: number;
    published: boolean;
  };
  disabled?: boolean;
  onSave: (payload: {
    id: Id<"socialLinks">;
    key: string;
    label: string;
    url: string;
    order: number;
    published: boolean;
  }) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [key, setKey] = useState(link.key);
  const [label, setLabel] = useState(link.label);
  const [url, setUrl] = useState(link.url);
  const [order, setOrder] = useState(link.order);
  const [published, setPublished] = useState(link.published);

  return (
    <div className="admin-form rounded-xl border border-[var(--admin-border)] p-4 admin-stack">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={`key-${link._id}`}>Cle icone</label>
          <input
            id={`key-${link._id}`}
            value={key}
            onChange={(event) => setKey(event.target.value)}
            disabled={disabled}
          />
        </div>
        <div>
          <label htmlFor={`label-${link._id}`}>Label</label>
          <input
            id={`label-${link._id}`}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            disabled={disabled}
          />
        </div>
      </div>
      <div>
        <label htmlFor={`url-${link._id}`}>URL</label>
        <input
          id={`url-${link._id}`}
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          disabled={disabled}
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={`order-${link._id}`}>Ordre</label>
          <input
            id={`order-${link._id}`}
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
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-btn-primary"
          disabled={disabled}
          onClick={() =>
            onSave({
              id: link._id,
              key: key.trim(),
              label: label.trim(),
              url: url.trim(),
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
