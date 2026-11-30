"use client";

import { useMutation } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { LINK_SECRET_KEY } from "./RecoveryEmailCard";

function mapCompleteError(error: string): string {
  switch (error) {
    case "NOT_LOGGED_IN":
      return "Reconnectez-vous, puis rouvrez le lien de confirmation.";
    case "INVALID_CHALLENGE":
      return "Ce lien a expire ou a deja ete utilise.";
    case "INCORRECT_CODE":
      return "Ce n'est pas le lien le plus recent.";
    case "EMAIL_TAKEN":
      return "Cet email est deja utilise.";
    case "WRONG_USER":
      return "Ce lien appartient a un autre compte.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function ConfirmRecoveryEmailForm({
  emailCode,
}: {
  emailCode: string;
}) {
  const router = useRouter();
  const completeLink = useMutation(api.authLinkEmail.completeLinkRecoveryEmail);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  if (doneEmail !== null) {
    return (
      <div className="admin-stack gap-4">
        <p className="text-sm text-[var(--admin-muted)]">
          Email de recuperation lie:{" "}
          <strong className="text-[var(--admin-fg)]">{doneEmail}</strong>
        </p>
        <Link href="/admin/settings" className="admin-btn-primary text-center">
          Retour aux parametres
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-stack gap-4">
      <p className="text-sm text-[var(--admin-muted)]">
        Confirmez le lien recu par email pour activer la recuperation de mot de
        passe.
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
          const browserSecret = sessionStorage.getItem(LINK_SECRET_KEY);
          if (!browserSecret) {
            setError(
              "Secret manquant. Relancez la liaison depuis Parametres dans ce navigateur.",
            );
            setPending(false);
            return;
          }
          try {
            const result = await completeLink({ emailCode, browserSecret });
            if (!result.success) {
              setError(mapCompleteError(result.userError.error));
              return;
            }
            sessionStorage.removeItem(LINK_SECRET_KEY);
            setDoneEmail(result.email);
            router.refresh();
          } catch {
            setError("Une erreur est survenue. Reessayez.");
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Confirmation..." : "Confirmer l'email de recuperation"}
      </button>
    </div>
  );
}
