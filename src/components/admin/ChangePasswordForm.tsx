"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";

function mapChangePasswordError(
  error: string,
  details?: { minimumLength?: number; maximumLength?: number; retryAfterMs?: number },
): string {
  switch (error) {
    case "NOT_LOGGED_IN":
      return "Vous devez etre connecte.";
    case "INVALID_CREDENTIALS":
      return "Mot de passe actuel incorrect.";
    case "PASSWORD_TOO_SHORT":
      return `Nouveau mot de passe trop court (minimum ${details?.minimumLength ?? 8}).`;
    case "PASSWORD_TOO_LONG":
      return `Nouveau mot de passe trop long (maximum ${details?.maximumLength ?? 128}).`;
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Le nouveau mot de passe ne doit pas commencer ou finir par un espace.";
    case "PASSWORD_TOO_COMMON":
      return "Ce mot de passe est trop courant. Choisissez-en un autre.";
    case "RATE_LIMITED":
      return details?.retryAfterMs
        ? `Trop de tentatives. Reessayez dans ${Math.ceil(details.retryAfterMs / 1000)} s.`
        : "Trop de tentatives. Reessayez dans un instant.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function ChangePasswordForm() {
  const changePassword = useMutation(api.auth.changePassword);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="admin-form admin-card admin-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setMessage(null);

        if (newPassword !== confirmPassword) {
          setError("La confirmation ne correspond pas au nouveau mot de passe.");
          return;
        }

        setPending(true);
        try {
          const result = await changePassword({
            currentPassword,
            newPassword,
            signOutOtherSessions: true,
          });
          if (!result.success) {
            const err = result.userError;
            setError(
              mapChangePasswordError(err.error, {
                minimumLength:
                  "minimumLength" in err ? err.minimumLength : undefined,
                maximumLength:
                  "maximumLength" in err ? err.maximumLength : undefined,
                retryAfterMs:
                  "retryAfterMs" in err ? err.retryAfterMs : undefined,
              }),
            );
            return;
          }
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setMessage("Mot de passe mis a jour.");
        } catch {
          setError("Une erreur est survenue. Reessayez.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div>
        <h3 className="admin-card-title">Mot de passe</h3>
        <p className="admin-card-copy">
          Changez le mot de passe du compte administrateur.
        </p>
      </div>

      <div>
        <label htmlFor="current-password">Mot de passe actuel</label>
        <input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
          disabled={pending}
        />
      </div>

      <div>
        <label htmlFor="settings-new-password">Nouveau mot de passe</label>
        <input
          id="settings-new-password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
          disabled={pending}
          minLength={8}
        />
      </div>

      <div>
        <label htmlFor="confirm-password">Confirmer le nouveau mot de passe</label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          disabled={pending}
          minLength={8}
        />
      </div>

      {message ? (
        <p className="text-sm text-[var(--admin-muted)]">{message}</p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <button type="submit" className="admin-btn-primary" disabled={pending}>
        {pending ? "Enregistrement..." : "Mettre a jour le mot de passe"}
      </button>
    </form>
  );
}
