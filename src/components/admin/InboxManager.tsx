"use client";

import { useAction, useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

type InboxVariant = "contact_form" | "hello_mailbox";

function formatWhen(ts: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ts);
}

function sourceLabel(source: string) {
  switch (source) {
    case "contact_form":
      return "Formulaire";
    case "inbound":
      return "Reçu";
    case "outbound":
      return "Envoyé";
    default:
      return source;
  }
}

export default function InboxManager({
  variant,
}: {
  variant: InboxVariant;
}) {
  const searchParams = useSearchParams();
  const deepLinkId = searchParams.get("id");
  const messages = useQuery(api.emails.listInbox);
  const markRead = useMutation(api.emails.markRead);
  const replyToMessage = useMutation(api.emails.replyToMessage);
  const composeEmail = useMutation(api.emails.composeEmail);
  const syncInbound = useAction(api.emails.syncInboundFromResend);
  const [selectedId, setSelectedId] = useState<Id<"inboxMessages"> | null>(
    null,
  );
  const [filter, setFilter] = useState<"all" | "unread" | "inbound" | "outbound">(
    "all",
  );
  const [busy, setBusy] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeBusy, setComposeBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);

  const scoped = useMemo(() => {
    if (!messages) return [];
    if (variant === "contact_form") {
      return messages.filter((message) => message.source === "contact_form");
    }
    return messages.filter(
      (message) =>
        message.source === "inbound" || message.source === "outbound",
    );
  }, [messages, variant]);

  useEffect(() => {
    if (!deepLinkId || !scoped.length) return;
    const match = scoped.find((message) => message._id === deepLinkId);
    if (!match) return;
    setSelectedId(match._id);
    setFilter("all");
    setReplyBody("");
    if (!match.read && match.source !== "outbound") {
      void markRead({ id: match._id, read: true }).catch(() => {
        /* ignore deep-link mark-read failures */
      });
    }
  }, [deepLinkId, scoped, markRead]);

  const filtered = useMemo(() => {
    return scoped.filter((message) => {
      if (filter === "unread") return !message.read;
      if (filter === "inbound") return message.source === "inbound";
      if (filter === "outbound") return message.source === "outbound";
      return true;
    });
  }, [scoped, filter]);

  const selected =
    (selectedId
      ? scoped.find((message) => message._id === selectedId)
      : null) ??
    filtered.find((message) => message._id === selectedId) ??
    filtered[0] ??
    null;

  const canReply =
    selected !== null &&
    selected.source !== "outbound" &&
    (variant === "contact_form" || selected.source === "inbound");

  const onToggleRead = async (id: Id<"inboxMessages">, read: boolean) => {
    setBusy(true);
    try {
      await markRead({ id, read });
      adminToastSuccess(
        read ? "Message marqué comme lu." : "Message marqué comme non lu.",
      );
    } catch (err) {
      adminToastError(err, "Impossible de mettre à jour le message.");
    } finally {
      setBusy(false);
    }
  };

  const onReply = async () => {
    if (!selected || !canReply) return;
    const body = replyBody.trim();
    if (!body) {
      adminToastError(
        "Écrivez une réponse avant d'envoyer.",
        "Écrivez une réponse avant d'envoyer.",
      );
      return;
    }
    setReplyBusy(true);
    try {
      await replyToMessage({ id: selected._id, body });
      setReplyBody("");
      adminToastSuccess("Réponse envoyée depuis hello@odilsonitalis.com.");
    } catch (err) {
      adminToastError(err, "Impossible d'envoyer la réponse.");
    } finally {
      setReplyBusy(false);
    }
  };

  const onCompose = async () => {
    const to = composeTo.trim();
    const subject = composeSubject.trim();
    const body = composeBody.trim();
    if (!to || !subject || !body) {
      adminToastError(
        "Destinataire, objet et message sont requis.",
        "Destinataire, objet et message sont requis.",
      );
      return;
    }
    setComposeBusy(true);
    try {
      const result = await composeEmail({ to, subject, body });
      setComposeOpen(false);
      setComposeTo("");
      setComposeSubject("");
      setComposeBody("");
      setSelectedId(result.id);
      setFilter("outbound");
      adminToastSuccess("Email envoyé depuis hello@odilsonitalis.com.");
    } catch (err) {
      adminToastError(err, "Impossible d'envoyer l'email.");
    } finally {
      setComposeBusy(false);
    }
  };

  const onSync = async () => {
    setSyncBusy(true);
    try {
      const result = await syncInbound();
      adminToastSuccess(
        result.imported > 0
          ? `${result.imported} email(s) importé(s) depuis Resend.`
          : "Aucun nouvel email à importer.",
      );
    } catch (err) {
      adminToastError(err, "Impossible de synchroniser les emails reçus.");
    } finally {
      setSyncBusy(false);
    }
  };

  if (messages === undefined) {
    return <p className="admin-muted">Chargement…</p>;
  }

  const title =
    variant === "contact_form" ? "Messages" : "Emails";
  const subtitle =
    variant === "contact_form"
      ? "Messages reçus depuis le formulaire de contact du site."
      : "Emails reçus et envoyés via hello@odilsonitalis.com.";

  return (
    <div className="admin-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">{title}</h1>
          <p className="admin-muted">{subtitle}</p>
        </div>
        <div className="admin-inline-actions">
          {variant === "hello_mailbox" ? (
            <>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setComposeOpen((open) => !open)}
              >
                {composeOpen ? "Fermer" : "Nouvel email"}
              </button>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={syncBusy}
                onClick={() => void onSync()}
              >
                {syncBusy ? "Sync…" : "Synchroniser"}
              </button>
            </>
          ) : null}
          <button
            type="button"
            className={`admin-btn-ghost${filter === "all" ? " is-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Tous
          </button>
          <button
            type="button"
            className={`admin-btn-ghost${filter === "unread" ? " is-active" : ""}`}
            onClick={() => setFilter("unread")}
          >
            Non lus
          </button>
          {variant === "hello_mailbox" ? (
            <>
              <button
                type="button"
                className={`admin-btn-ghost${filter === "inbound" ? " is-active" : ""}`}
                onClick={() => setFilter("inbound")}
              >
                Reçus
              </button>
              <button
                type="button"
                className={`admin-btn-ghost${filter === "outbound" ? " is-active" : ""}`}
                onClick={() => setFilter("outbound")}
              >
                Envoyés
              </button>
            </>
          ) : null}
        </div>
      </div>

      {variant === "hello_mailbox" && composeOpen ? (
        <div className="admin-compose admin-form">
          <h2 className="admin-card-title">Nouvel email</h2>
          <p className="admin-muted">
            Envoi depuis hello@odilsonitalis.com. La signature des modèles
            d&apos;emails sera ajoutée automatiquement.
          </p>
          <label htmlFor="compose-to">Destinataire</label>
          <input
            id="compose-to"
            type="email"
            value={composeTo}
            onChange={(event) => setComposeTo(event.target.value)}
            placeholder="destinataire@exemple.com"
            disabled={composeBusy}
          />
          <label htmlFor="compose-subject">Objet</label>
          <input
            id="compose-subject"
            type="text"
            value={composeSubject}
            onChange={(event) => setComposeSubject(event.target.value)}
            placeholder="Objet"
            disabled={composeBusy}
          />
          <label htmlFor="compose-body">Message</label>
          <textarea
            id="compose-body"
            rows={8}
            value={composeBody}
            onChange={(event) => setComposeBody(event.target.value)}
            placeholder="Votre message…"
            disabled={composeBusy}
          />
          <div className="admin-inline-actions">
            <button
              type="button"
              className="admin-btn-primary"
              disabled={
                composeBusy ||
                !composeTo.trim() ||
                !composeSubject.trim() ||
                !composeBody.trim()
              }
              onClick={() => void onCompose()}
            >
              {composeBusy ? "Envoi…" : "Envoyer"}
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={composeBusy}
              onClick={() => setComposeOpen(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <p className="admin-muted">Aucun élément pour ce filtre.</p>
      ) : (
        <div className="admin-inbox-grid">
          <ul className="admin-inbox-list">
            {filtered.map((message) => {
              const active = selected?._id === message._id;
              return (
                <li key={message._id}>
                  <button
                    type="button"
                    className={`admin-inbox-item${active ? " is-active" : ""}${
                      message.read ? "" : " is-unread"
                    }`}
                    onClick={() => {
                      setSelectedId(message._id);
                      setReplyBody("");
                      if (!message.read && message.source !== "outbound") {
                        void onToggleRead(message._id, true);
                      }
                    }}
                  >
                    <span className="admin-inbox-item-title">
                      {message.subject}
                    </span>
                    <span className="admin-inbox-item-meta">
                      {message.source === "outbound"
                        ? `À: ${message.toEmails.join(", ")}`
                        : message.fromName
                          ? `${message.fromName} <${message.fromEmail}>`
                          : message.fromEmail}
                    </span>
                    <span className="admin-inbox-item-meta">
                      {formatWhen(message.receivedAt)} ·{" "}
                      {sourceLabel(message.source)}
                      {message.repliedAt ? " · répondu" : ""}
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
                  <h2>{selected.subject}</h2>
                  <p className="admin-muted">
                    De:{" "}
                    {selected.fromName
                      ? `${selected.fromName} <${selected.fromEmail}>`
                      : selected.fromEmail}
                  </p>
                  <p className="admin-muted">
                    À: {selected.toEmails.join(", ")}
                  </p>
                  <p className="admin-muted">
                    {formatWhen(selected.receivedAt)} ·{" "}
                    {sourceLabel(selected.source)}
                    {selected.forwarded ? " · transféré vers Gmail" : ""}
                    {selected.repliedAt
                      ? ` · répondu le ${formatWhen(selected.repliedAt)}`
                      : ""}
                  </p>
                </div>
                {selected.source !== "outbound" ? (
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    disabled={busy}
                    onClick={() =>
                      void onToggleRead(selected._id, !selected.read)
                    }
                  >
                    {selected.read ? "Marquer non lu" : "Marquer lu"}
                  </button>
                ) : null}
              </header>
              <div className="admin-inbox-body">
                {selected.text ? (
                  <pre>{selected.text}</pre>
                ) : selected.html ? (
                  <iframe
                    title="Contenu du message"
                    sandbox=""
                    srcDoc={selected.html}
                    className="admin-inbox-frame"
                  />
                ) : (
                  <pre>(vide)</pre>
                )}
              </div>

              {selected.lastReplyText && selected.source !== "outbound" ? (
                <div className="admin-inbox-last-reply">
                  <p className="admin-muted">Dernière réponse envoyée</p>
                  <pre>{selected.lastReplyText}</pre>
                </div>
              ) : null}

              {canReply ? (
                <div className="admin-inbox-reply admin-form">
                  <label htmlFor="inbox-reply">
                    Répondre depuis hello@odilsonitalis.com
                  </label>
                  <textarea
                    id="inbox-reply"
                    rows={6}
                    value={replyBody}
                    onChange={(event) => setReplyBody(event.target.value)}
                    placeholder="Votre réponse…"
                    disabled={replyBusy}
                  />
                  <p className="admin-muted">
                    La signature définie dans Modèles d&apos;emails sera ajoutée
                    automatiquement. La réponse apparaîtra aussi dans Emails
                    (envoyés).
                  </p>
                  <div className="admin-inline-actions">
                    <button
                      type="button"
                      className="admin-btn-primary"
                      disabled={replyBusy || !replyBody.trim()}
                      onClick={() => void onReply()}
                    >
                      {replyBusy ? "Envoi…" : "Envoyer la réponse"}
                    </button>
                  </div>
                </div>
              ) : null}
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}
