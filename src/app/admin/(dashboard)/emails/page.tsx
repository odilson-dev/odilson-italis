import type { Metadata } from "next";
import { Suspense } from "react";
import InboxManager from "@/components/admin/InboxManager";

export const metadata: Metadata = {
  title: "Emails | Admin",
  robots: { index: false, follow: false },
};

export default function AdminEmailsPage() {
  return (
    <Suspense fallback={<p className="admin-muted">Chargement…</p>}>
      <InboxManager variant="hello_mailbox" />
    </Suspense>
  );
}
