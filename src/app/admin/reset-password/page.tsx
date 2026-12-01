import type { Metadata } from "next";
import AdminAuthCard from "@/components/admin/AdminAuthCard";
import ResetPasswordForm from "@/components/admin/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Nouveau mot de passe | Odilson Italis",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const emailCode = params.code?.trim() ?? "";

  return (
    <AdminAuthCard
      title="Nouveau mot de passe"
      description="Choisissez un nouveau mot de passe pour le compte administrateur."
    >
      {emailCode ? (
        <ResetPasswordForm emailCode={emailCode} />
      ) : (
        <p className="text-sm text-[var(--admin-muted)]">
          Ce lien est incomplet. Utilisez le lien reçu par email.
        </p>
      )}
    </AdminAuthCard>
  );
}
