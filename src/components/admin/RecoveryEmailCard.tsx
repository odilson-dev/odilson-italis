"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { RECOVERY_EMAIL } from "../../../convex/lib/email";
import { adminToastSuccess } from "@/lib/adminToast";

const LINK_SECRET_KEY = "odilson-auth-link-recovery-secret";

function mapLinkError(error: string, retryAfterMs?: number): string {
  switch (error) {
    case "NOT_LOGGED_IN":
      return "Vous devez être connecté.";
    case "ALREADY_LINKED":
      return "Un email de récupération est déjà lié.";
    case "EMAIL_TAKEN":
      return "Cet email est déjà utilisé.";
    case "INVALID_EMAIL":
      return "Adresse email invalide.";
    case "RATE_LIMITED":
      return retryAfterMs
        ? `Trop de tentatives. Réessayez dans ${Math.ceil(retryAfterMs / 1000)} s.`
        : "Trop de tentatives. Réessayez dans un instant.";
    default:
      return "Une erreur est survenue. Réessayez.";
  }
}

export default function RecoveryEmailCard() {
  const status = useQuery(api.users.getRecoveryEmailStatus);
  const startLink = useMutation(api.authLinkEmail.startLinkRecoveryEmail);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (status === undefined) {
    return (
      <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>
    );
  }

  return (
    <div className="admin-card admin-stack">
      <div>
        <h3 className="admin-card-title">Email de récupération</h3>
        <p className="admin-card-copy">
          Nécessaire pour réinitialiser le mot de passe si vous l&apos;oubliez.
        </p>
      </div>

      {status.linked ? (
        <p className="text-sm text-[var(--admin-muted)]">
          Lié à <strong className="text-[var(--admin-fg)]">{status.email}</strong>
        </p>
      ) : sentTo ? (
        <p className="text-sm text-[var(--admin-muted)]">
          Un email de confirmation a été envoyé à{" "}
          <strong className="text-[var(--admin-fg)]">{sentTo}</strong>. Ouvrez
          le lien dans ce navigateur (vous devez rester connecté).
        </p>
      ) : (
        <>
          <p className="text-sm text-[var(--admin-muted)]">
            Email a lier:{" "}
            <strong className="text-[var(--admin-fg)]">{RECOVERY_EMAIL}</strong>
          </p>
          <button
            type="button"
            className="admin-btn-primary"
            disabled={pending}
            onClick={async () => {
              setPending(true);
              try {
                const result = await startLink({});
                if (!result.success) {
                  toast.error(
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
                adminToastSuccess("Email de confirmation envoyé.");
              } catch {
                toast.error("Une erreur est survenue. Réessayez.");
              } finally {
                setPending(false);
              }
            }}
          >
            {pending ? "Envoi..." : "Lier l'email de récupération"}
          </button>
        </>
      )}
    </div>
  );
}

export { LINK_SECRET_KEY };
