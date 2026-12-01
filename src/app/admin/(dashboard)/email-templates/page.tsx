import type { Metadata } from "next";
import EmailTemplatesManager from "@/components/admin/EmailTemplatesManager";

export const metadata: Metadata = {
  title: "Modèles d'emails | Admin",
  robots: { index: false, follow: false },
};

export default function AdminEmailTemplatesPage() {
  return <EmailTemplatesManager />;
}
