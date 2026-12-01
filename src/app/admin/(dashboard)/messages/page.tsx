import type { Metadata } from "next";
import { Suspense } from "react";
import InboxManager from "@/components/admin/InboxManager";

export const metadata: Metadata = {
  title: "Messages | Admin",
  robots: { index: false, follow: false },
};

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<p className="admin-muted">Chargement…</p>}>
      <InboxManager variant="contact_form" />
    </Suspense>
  );
}
