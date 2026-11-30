"use client";

import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";

function mapPasswordError(
  error: string,
  details?: { minimumLength?: number; maximumLength?: number },
): string {
  switch (error) {
    case "PASSWORD_TOO_SHORT":
      return `Mot de passe trop court (minimum ${details?.minimumLength ?? 8}).`;
    case "PASSWORD_TOO_LONG":
      return `Mot de passe trop long (maximum ${details?.maximumLength ?? 128}).`;
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Le mot de passe ne doit pas commencer ou finir par un espace.";
    case "PASSWORD_TOO_COMMON":
      return "Ce mot de passe est trop courant. Choisissez-en un autre.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function ResetPasswordForm({ emailCode }: { emailCode: string }) {
  const router = useRouter();
  const state = useCompletePasswordRecovery(api.auth, { emailCode });
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "complete") {
      router.replace("/admin");
      router.refresh();
    }
  }, [state.status, router]);

  if (state.status === "loading") {
    return (
      <p className="text-sm text-[var(--admin-muted)]">
        Verification du lien...
      </p>
    );
  }

  if (state.status === "complete") {
    return (
      <p className="text-sm text-[var(--admin-muted)]">
        Mot de passe mis a jour. Redirection...
      </p>
    );
  }

  if (state.status === "error") {
    let message =
      "Ce lien ne peut pas etre utilise. Demandez-en un nouveau.";
    switch (state.userError.error) {
      case "MISSING_SECRET":
        message =
          "Ouvrez ce lien dans le navigateur ou vous avez demande la reinitialisation, ou demandez un nouveau lien.";
        break;
      case "INVALID_CHALLENGE":
        message =
          "Ce lien a expire ou a deja ete utilise (validite 10 minutes).";
        break;
      case "INCORRECT_CODE":
        message =
          "Ce n'est pas le lien le plus recent. Ouvrez le dernier email recu.";
        break;
      default:
        break;
    }
    return (
      <div className="admin-stack gap-4">
        <p role="alert" className="text-sm font-medium text-red-600">
          {message}
        </p>
        <Link
          href="/admin/forgot-password"
          className="admin-btn-ghost text-center"
        >
          Demander un nouveau lien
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
        const result = await state.completePasswordRecovery({ newPassword });
        if (result.status === "complete") {
          return;
        }
        const err = result.userError;
        if (err.error === "INVALID_CHALLENGE" || err.error === "INCORRECT_CODE") {
          return;
        }
        setError(
          mapPasswordError(err.error, {
            minimumLength:
              "minimumLength" in err ? err.minimumLength : undefined,
            maximumLength:
              "maximumLength" in err ? err.maximumLength : undefined,
          }),
        );
      }}
    >
      <div>
        <label htmlFor="new-password">Nouveau mot de passe</label>
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          disabled={state.pending}
          minLength={8}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="admin-btn-primary"
        disabled={state.pending}
      >
        {state.pending
          ? "Enregistrement..."
          : "Enregistrer et se connecter"}
      </button>
    </form>
  );
}
