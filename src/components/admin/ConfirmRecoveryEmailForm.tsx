"use client";

import { useMutation } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { adminToastSuccess } from "@/lib/adminToast";
import { LINK_SECRET_KEY } from "./RecoveryEmailCard";

function mapCompleteError(error: string): string {
  switch (error) {
    case "NOT_LOGGED_IN":
      return "Reconnectez-vous, puis rouvrez le lien de confirmation.";
    case "INVALID_CHALLENGE":
      return "Ce lien a expiré ou a déjà été utilisé.";
    case "INCORRECT_CODE":
      return "Ce n'est pas le lien le plus récent.";
    case "EMAIL_TAKEN":
      return "Cet email est déjà utilisé.";
    case "WRONG_USER":
      return "Ce lien appartient à un autre compte.";
    default:
      return "Une erreur est survenue. Réessayez.";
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
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  if (doneEmail !== null) {
    return (
      <div className="admin-stack gap-4">
        <p className="text-sm text-[var(--admin-muted)]">
          Email de récupération lié:{" "}
          <strong className="text-[var(--admin-fg)]">{doneEmail}</strong>
        </p>
        <Link href="/admin/settings" className="admin-btn-primary text-center">
          Retour aux paramètres
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-stack gap-4">
      <p className="text-sm text-[var(--admin-muted)]">
        Confirmez le lien reçu par email pour activer la récupération de mot de
        passe.
      </p>
      <button
        type="button"
        className="admin-btn-primary"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          const browserSecret = sessionStorage.getItem(LINK_SECRET_KEY);
          if (!browserSecret) {
            toast.error(
              "Secret manquant. Relancez la liaison depuis Paramètres dans ce navigateur.",
            );
            setPending(false);
            return;
          }
          try {
            const result = await completeLink({ emailCode, browserSecret });
            if (!result.success) {
              toast.error(mapCompleteError(result.userError.error));
              return;
            }
            sessionStorage.removeItem(LINK_SECRET_KEY);
            setDoneEmail(result.email);
            adminToastSuccess("Email de récupération lié.");
            router.refresh();
          } catch {
            toast.error("Une erreur est survenue. Réessayez.");
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Confirmation..." : "Confirmer l'email de récupération"}
      </button>
    </div>
  );
}
