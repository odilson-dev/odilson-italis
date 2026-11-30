"use client";

import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useQuery } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";

function mapAuthError(error: string): string {
  switch (error) {
    case "INVALID_CREDENTIALS":
    case "USER_NOT_FOUND":
      return "Identifiant ou mot de passe incorrect.";
    case "USERNAME_TAKEN":
      return "Ce nom d'utilisateur est deja pris.";
    case "USERNAME_TOO_SHORT":
      return "Nom d'utilisateur trop court.";
    case "USERNAME_TOO_LONG":
      return "Nom d'utilisateur trop long.";
    case "USERNAME_HAS_SURROUNDING_WHITESPACE":
      return "Le nom d'utilisateur ne doit pas commencer ou finir par un espace.";
    case "USERNAME_HAS_INVALID_CHARACTERS":
      return "Le nom d'utilisateur contient des caracteres non autorises.";
    case "PASSWORD_TOO_SHORT":
      return "Mot de passe trop court.";
    case "PASSWORD_TOO_LONG":
      return "Mot de passe trop long.";
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Le mot de passe ne doit pas commencer ou finir par un espace.";
    case "PASSWORD_TOO_COMMON":
      return "Ce mot de passe est trop courant. Choisissez-en un autre.";
    case "RATE_LIMITED":
      return "Trop de tentatives. Reessayez dans un instant.";
    default:
      return "Une erreur est survenue. Reessayez.";
  }
}

export default function LoginForm() {
  const router = useRouter();
  const hasAdmin = useQuery(api.users.hasAdmin);
  const { signIn, pending: signInPending } =
    useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: signUpPending } =
    useSignUpWithUsernamePassword(api.auth);

  const [signupPreferred, setSignupPreferred] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const allowSignup = hasAdmin === false;
  const pending = signInPending || signUpPending;
  const isSignUp = allowSignup && signupPreferred;

  if (hasAdmin === undefined) {
    return (
      <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>
    );
  }

  return (
    <form
      className="admin-form flex w-full flex-col gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);

        const result = isSignUp
          ? await signUp({ username, password })
          : await signIn({ username, password });

        if (result.status === "complete") {
          router.replace("/admin");
          router.refresh();
          return;
        }

        setError(mapAuthError(result.userError.error));
      }}
    >
      {allowSignup ? (
        <p className="rounded-xl border border-black/10 bg-black/[0.03] px-3 py-2 text-sm text-[var(--admin-muted)]">
          Aucun administrateur pour le moment. Creez le premier (et unique)
          compte.
        </p>
      ) : null}

      <div>
        <label htmlFor="username">Nom d&apos;utilisateur</label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
          disabled={pending}
        />
      </div>

      <div>
        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          disabled={pending}
          minLength={8}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}

      <button type="submit" className="admin-btn-primary" disabled={pending}>
        {pending
          ? isSignUp
            ? "Creation..."
            : "Connexion..."
          : isSignUp
            ? "Creer le compte admin"
            : "Se connecter"}
      </button>

      {!isSignUp ? (
        <Link
          href="/admin/forgot-password"
          className="text-center text-sm text-[var(--admin-muted)] underline-offset-4 hover:underline"
        >
          Mot de passe oublie ?
        </Link>
      ) : null}

      {allowSignup ? (
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={pending}
          onClick={() => {
            setError(null);
            setSignupPreferred((prev) => !prev);
          }}
        >
          {signupPreferred
            ? "Deja un compte ? Se connecter"
            : "Creer le compte administrateur"}
        </button>
      ) : null}
    </form>
  );
}
