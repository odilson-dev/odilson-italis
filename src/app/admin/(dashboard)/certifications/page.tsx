import type { Metadata } from "next";
import CertificationsList from "@/components/admin/CertificationsList";

export const metadata: Metadata = {
  title: "Certifications | Admin",
  robots: { index: false, follow: false },
};

export default function AdminCertificationsPage() {
  return <CertificationsList />;
}
