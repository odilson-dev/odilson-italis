"use client";

import { useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { RECOVERY_EMAIL } from "../../../convex/lib/email";

function mapRecoveryError(error: string, retryAfterMs?: number): string {
  switch (error) {
    case "INVALID_EMAIL":
      return "Cette adresse email n'est pas valide.";
    case "EMAIL_NOT_FOUND":
      return "Aucun compte n'est lie a cet email. Connectez-vous d'abord pour lier l'email de recuperation dans les parametres.";
    case "RATE_LIMITED":
      return retryAfterMs
        ? `Trop de tentatives. Reessayez dans ${Math.ceil(retryAfterMs / 1000)} s.`
        : "Trop de tentatives. Reessayez dans un instant.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function ForgotPasswordForm() {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth);
  const [email, setEmail] = useState(RECOVERY_EMAIL);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo !== null) {
    return (
      <div className="admin-stack gap-4">
        <p className="text-sm text-[var(--admin-muted)]">
          Un lien de reinitialisation a ete envoye a{" "}
          <strong className="text-[var(--admin-fg)]">{sentTo}</strong>. Il expire
          dans 10 minutes.
        </p>
        <p className="text-sm text-[var(--admin-muted)]">
          Ouvrez le lien dans <strong className="text-[var(--admin-fg)]">ce
          navigateur</strong> (celui ou vous avez fait la demande).
        </p>
        <Link href="/admin/login" className="admin-btn-ghost text-center">
          Retour a la connexion
        </Link>
      </div>
    );
  }

  return (
    <form
      className="admin-form flex w-full flex-col gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        const result = await startPasswordRecovery({ email: email.trim() });
        if (result.success) {
          setSentTo(result.sentTo);
          return;
        }
        setError(
          mapRecoveryError(
            result.userError.error,
            "retryAfterMs" in result.userError
              ? result.userError.retryAfterMs
              : undefined,
          ),
        );
      }}
    >
      <div>
        <label htmlFor="recovery-email">Email de recuperation</label>
        <input
          id="recovery-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={pending}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <button type="submit" className="admin-btn-primary" disabled={pending}>
        {pending ? "Envoi..." : "Envoyer le lien"}
      </button>

      <Link href="/admin/login" className="admin-btn-ghost text-center">
        Retour a la connexion
      </Link>
    </form>
  );
}
