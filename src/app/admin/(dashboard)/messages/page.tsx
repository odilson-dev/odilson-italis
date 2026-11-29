import type { Metadata } from "next";
import InboxManager from "@/components/admin/InboxManager";

export const metadata: Metadata = {
  title: "Messages | Admin",
  robots: { index: false, follow: false },
};

export default function AdminMessagesPage() {
  return <InboxManager />;
}
