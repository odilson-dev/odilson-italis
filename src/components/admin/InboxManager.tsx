"use client";

import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

function formatWhen(ts: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ts);
}

export default function InboxManager() {
  const messages = useQuery(api.emails.listInbox);
  const markRead = useMutation(api.emails.markRead);
  const [selectedId, setSelectedId] = useState<Id<"inboxMessages"> | null>(
    null,
  );
  const [filter, setFilter] = useState<"all" | "hello" | "unread">("hello");
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    if (!messages) return [];
    return messages.filter((message) => {
      if (filter === "unread") return !message.read;
      if (filter === "hello") {
        return (
          message.source === "contact_form" ||
          message.toEmails.some((to) =>
            to.toLowerCase().includes("hello@odilsonitalis.com"),
          )
        );
      }
      return true;
    });
  }, [messages, filter]);

  const selected =
    filtered.find((message) => message._id === selectedId) ??
    filtered[0] ??
    null;

  const onToggleRead = async (id: Id<"inboxMessages">, read: boolean) => {
    setBusy(true);
    try {
      await markRead({ id, read });
      adminToastSuccess(
        read ? "Message marque comme lu." : "Message marque comme non lu.",
      );
    } catch (err) {
      adminToastError(err, "Impossible de mettre à jour le message.");
    } finally {
      setBusy(false);
    }
  };

  if (messages === undefined) {
    return <p className="admin-muted">Chargement des messages…</p>;
  }

  return (
    <div className="admin-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Messages</h1>
          <p className="admin-muted">
            Formulaire de contact et emails reçus sur hello@odilsonitalis.com
          </p>
        </div>
        <div className="admin-inline-actions">
          <button
            type="button"
            className={`admin-btn-ghost${filter === "hello" ? " is-active" : ""}`}
            onClick={() => setFilter("hello")}
          >
            hello@
          </button>
          <button
            type="button"
            className={`admin-btn-ghost${filter === "unread" ? " is-active" : ""}`}
            onClick={() => setFilter("unread")}
          >
            Non lus
          </button>
          <button
            type="button"
            className={`admin-btn-ghost${filter === "all" ? " is-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Tous
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="admin-muted">Aucun message pour ce filtre.</p>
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
                      if (!message.read) {
                        void onToggleRead(message._id, true);
                      }
                    }}
                  >
                    <span className="admin-inbox-item-title">
                      {message.subject}
                    </span>
                    <span className="admin-inbox-item-meta">
                      {message.fromName
                        ? `${message.fromName} <${message.fromEmail}>`
                        : message.fromEmail}
                    </span>
                    <span className="admin-inbox-item-meta">
                      {formatWhen(message.receivedAt)} ·{" "}
                      {message.source === "contact_form"
                        ? "Formulaire"
                        : "Inbound"}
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
                    A: {selected.toEmails.join(", ")}
                  </p>
                  <p className="admin-muted">
                    {formatWhen(selected.receivedAt)}
                    {selected.forwarded ? " · transfere vers Gmail" : ""}
                  </p>
                </div>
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
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}
