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
          adminToastSuccess("Deconnexion reussie.");
          router.replace("/admin/login");
          router.refresh();
        } catch (err) {
          adminToastError(err, "Echec de la deconnexion.");
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? "Deconnexion..." : "Se deconnecter"}
    </button>
  );
}
