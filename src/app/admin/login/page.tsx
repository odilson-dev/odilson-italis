import type { Metadata } from "next";
import AdminAuthCard from "@/components/admin/AdminAuthCard";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Connexion admin | Odilson Italis",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <AdminAuthCard
      title="Connexion"
      description="Accédez au tableau de bord avec votre nom d'utilisateur et votre mot de passe."
    >
      <LoginForm />
    </AdminAuthCard>
  );
}
