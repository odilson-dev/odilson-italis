import type { Metadata } from "next";
import AdminAuthCard from "@/components/admin/AdminAuthCard";
import ForgotPasswordForm from "@/components/admin/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Mot de passe oublie | Odilson Italis",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AdminAuthCard
      title="Mot de passe oublie"
      description="Recevez un lien pour choisir un nouveau mot de passe."
    >
      <ForgotPasswordForm />
    </AdminAuthCard>
  );
}
