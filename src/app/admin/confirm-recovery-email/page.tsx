import type { Metadata } from "next";
import AdminAuthCard from "@/components/admin/AdminAuthCard";
import ConfirmRecoveryEmailForm from "@/components/admin/ConfirmRecoveryEmailForm";

export const metadata: Metadata = {
  title: "Confirmer l'email de recuperation | Odilson Italis",
  robots: { index: false, follow: false },
};

export default async function ConfirmRecoveryEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const emailCode = params.code?.trim() ?? "";

  return (
    <AdminAuthCard
      title="Confirmer l'email"
      description="Validez l'email de recuperation pour pouvoir reinitialiser votre mot de passe."
    >
      {emailCode ? (
        <ConfirmRecoveryEmailForm emailCode={emailCode} />
      ) : (
        <p className="text-sm text-[var(--admin-muted)]">
          Ce lien est incomplet. Utilisez le lien recu par email.
        </p>
      )}
    </AdminAuthCard>
  );
}
