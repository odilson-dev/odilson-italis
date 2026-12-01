"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";

export default function SignOutButton() {
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className="admin-btn-ghost"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        try {
          await signOut();
          adminToastSuccess("Déconnexion réussie.");
          router.replace("/admin/login");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Échec de la déconnexion.");
        } finally {
          setPending(false);
        }
      }}
    >
      <span className="admin-signout-full">
        {pending ? "Déconnexion..." : "Se déconnecter"}
      </span>
      <span className="admin-signout-short">
        {pending ? "…" : "Quitter"}
      </span>
    </button>
  );
}
