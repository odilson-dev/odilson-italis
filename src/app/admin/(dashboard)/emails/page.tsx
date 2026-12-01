import type { Metadata } from "next";
import EmailTemplatesManager from "@/components/admin/EmailTemplatesManager";

export const metadata: Metadata = {
  title: "Emails | Admin",
  robots: { index: false, follow: false },
};

export default function AdminEmailsPage() {
  return <EmailTemplatesManager />;
}
