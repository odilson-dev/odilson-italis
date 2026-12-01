"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

type TemplateKey =
  | "contact_auto_reply"
  | "contact_admin_notify"
  | "inbound_forward"
  | "reply_signature";

type Draft = {
  subjectEn: string;
  subjectFr: string;
  bodyEn: string;
  bodyFr: string;
};

const PLACEHOLDERS: Record<TemplateKey, string> = {
  contact_auto_reply: "{{name}}, {{toName}}, {{hello}}",
  contact_admin_notify:
    "{{name}}, {{email}}, {{message}}, {{toName}}, {{hello}} (+ bouton Voir le message)",
  inbound_forward:
    "{{email}}, {{to}}, {{subject}}, {{message}}, {{hello}} (+ bouton Voir le message)",
  reply_signature: "{{toName}}, {{hello}}",
};

function emptyDraft(): Draft {
  return { subjectEn: "", subjectFr: "", bodyEn: "", bodyFr: "" };
}

export default function EmailTemplatesManager() {
  const templates = useQuery(api.emailTemplates.list);
  const upsert = useMutation(api.emailTemplates.upsert);
  const seedDefaults = useMutation(api.emailTemplates.seedDefaults);

  const [selectedKey, setSelectedKey] = useState<TemplateKey>("contact_auto_reply");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [busy, setBusy] = useState(false);

  const selected = useMemo(
    () => templates?.find((row) => row.key === selectedKey) ?? null,
    [templates, selectedKey],
  );

  useEffect(() => {
    if (!selected) return;
    setDraft({
      subjectEn: selected.subject.en,
      subjectFr: selected.subject.fr,
      bodyEn: selected.body.en,
      bodyFr: selected.body.fr,
    });
  }, [selected]);

  if (templates === undefined) {
    return <p className="admin-muted">Chargement des modèles…</p>;
  }

  const onSave = async () => {
    setBusy(true);
    try {
      await upsert({
        key: selectedKey,
        subject: { en: draft.subjectEn, fr: draft.subjectFr },
        body: { en: draft.bodyEn, fr: draft.bodyFr },
      });
      adminToastSuccess("Modèle enregistré.");
    } catch (err) {
      adminToastError(err, "Impossible d'enregistrer le modèle.");
    } finally {
      setBusy(false);
    }
  };

  const onSeed = async () => {
    setBusy(true);
    try {
      const result = await seedDefaults({});
      adminToastSuccess(
        result.created > 0
          ? `${result.created} modèle(s) initialisé(s).`
          : "Tous les modèles sont déjà présents.",
      );
    } catch (err) {
      adminToastError(err, "Initialisation impossible.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Modèles d&apos;emails</h1>
          <p className="admin-muted">
            Textes automatiques et signature des réponses. L&apos;auto-réponse
            suit la langue du portfolio. Les copies admin restent en français.
            Le texte écrit par le visiteur n&apos;est pas traduit.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={busy}
          onClick={() => void onSeed()}
        >
          Initialiser les défauts
        </button>
      </div>

      <div className="admin-inbox-grid">
        <ul className="admin-inbox-list">
          {templates.map((template) => {
            const active = template.key === selectedKey;
            return (
              <li key={template.key}>
                <button
                  type="button"
                  className={`admin-inbox-item${active ? " is-active" : ""}`}
                  onClick={() => setSelectedKey(template.key)}
                >
                  <span className="admin-inbox-item-title">{template.label}</span>
                  <span className="admin-inbox-item-meta">
                    {template.description}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {selected ? (
          <article className="admin-inbox-detail">
            <header className="admin-inbox-detail-header">
              <div>
                <h2>{selected.label}</h2>
                <p className="admin-muted">{selected.description}</p>
                <p className="admin-muted">
                  Variables: {PLACEHOLDERS[selected.key]}
                </p>
              </div>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={busy}
                onClick={() => void onSave()}
              >
                {busy ? "Enregistrement…" : "Enregistrer"}
              </button>
            </header>

            <div className="admin-form admin-stack">
              {selected.key !== "reply_signature" ? (
                <>
                  <label htmlFor="email-subject-fr">Sujet (français)</label>
                  <input
                    id="email-subject-fr"
                    value={draft.subjectFr}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        subjectFr: event.target.value,
                      }))
                    }
                  />
                </>
              ) : null}

              <label htmlFor="email-body-fr">Corps (français)</label>
              <textarea
                id="email-body-fr"
                rows={10}
                value={draft.bodyFr}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, bodyFr: event.target.value }))
                }
              />

              {selected.key === "contact_auto_reply" ||
              selected.key === "reply_signature" ? (
                <>
                  {selected.key !== "reply_signature" ? (
                    <>
                      <label htmlFor="email-subject-en">Sujet (anglais)</label>
                      <input
                        id="email-subject-en"
                        value={draft.subjectEn}
                        onChange={(event) =>
                          setDraft((prev) => ({
                            ...prev,
                            subjectEn: event.target.value,
                          }))
                        }
                      />
                    </>
                  ) : null}
                  <label htmlFor="email-body-en">Corps (anglais)</label>
                  <textarea
                    id="email-body-en"
                    rows={10}
                    value={draft.bodyEn}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        bodyEn: event.target.value,
                      }))
                    }
                  />
                </>
              ) : (
                <p className="admin-muted">
                  Ce modèle est toujours envoyé en français. Le champ{" "}
                  <code>{"{{message}}"}</code> conserve la langue d&apos;origine
                  du visiteur.
                </p>
              )}
            </div>
          </article>
        ) : null}
      </div>
    </div>
  );
}
