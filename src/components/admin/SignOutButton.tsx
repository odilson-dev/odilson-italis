"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
          router.replace("/admin/login");
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
    >
      {pending ? "Deconnexion..." : "Se deconnecter"}
    </button>
  );
}
