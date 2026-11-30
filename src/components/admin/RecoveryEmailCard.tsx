"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { RECOVERY_EMAIL } from "../../../convex/lib/email";

const LINK_SECRET_KEY = "odilson-auth-link-recovery-secret";

function mapLinkError(error: string, retryAfterMs?: number): string {
  switch (error) {
    case "NOT_LOGGED_IN":
      return "Vous devez etre connecte.";
    case "ALREADY_LINKED":
      return "Un email de recuperation est deja lie.";
    case "EMAIL_TAKEN":
      return "Cet email est deja utilise.";
    case "INVALID_EMAIL":
      return "Adresse email invalide.";
    case "RATE_LIMITED":
      return retryAfterMs
        ? `Trop de tentatives. Reessayez dans ${Math.ceil(retryAfterMs / 1000)} s.`
        : "Trop de tentatives. Reessayez dans un instant.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function RecoveryEmailCard() {
  const status = useQuery(api.users.getRecoveryEmailStatus);
  const startLink = useMutation(api.authLinkEmail.startLinkRecoveryEmail);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (status === undefined) {
    return (
      <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>
    );
  }

  return (
    <div className="admin-card admin-stack">
      <div>
        <h3 className="admin-card-title">Email de recuperation</h3>
        <p className="admin-card-copy">
          Necessaire pour reinitialiser le mot de passe si vous l&apos;oubliez.
        </p>
      </div>

      {status.linked ? (
        <p className="text-sm text-[var(--admin-muted)]">
          Lie a <strong className="text-[var(--admin-fg)]">{status.email}</strong>
        </p>
      ) : sentTo ? (
        <p className="text-sm text-[var(--admin-muted)]">
          Un email de confirmation a ete envoye a{" "}
          <strong className="text-[var(--admin-fg)]">{sentTo}</strong>. Ouvrez
          le lien dans ce navigateur (vous devez rester connecte).
        </p>
      ) : (
        <>
          <p className="text-sm text-[var(--admin-muted)]">
            Email a lier:{" "}
            <strong className="text-[var(--admin-fg)]">{RECOVERY_EMAIL}</strong>
          </p>
          {error ? (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            className="admin-btn-primary"
            disabled={pending}
            onClick={async () => {
              setPending(true);
              setError(null);
              try {
                const result = await startLink({});
                if (!result.success) {
                  setError(
                    mapLinkError(
                      result.userError.error,
                      "retryAfterMs" in result.userError
                        ? result.userError.retryAfterMs
                        : undefined,
                    ),
                  );
                  return;
                }
                sessionStorage.setItem(LINK_SECRET_KEY, result.browserSecret);
                setSentTo(result.sentTo);
              } catch {
                setError("Une erreur est survenue. Reessayez.");
              } finally {
                setPending(false);
              }
            }}
          >
            {pending ? "Envoi..." : "Lier l'email de recuperation"}
          </button>
        </>
      )}
    </div>
  );
}

export { LINK_SECRET_KEY };
