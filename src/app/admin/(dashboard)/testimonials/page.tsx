import type { Metadata } from "next";
import TestimonialsList from "@/components/admin/TestimonialsList";

export const metadata: Metadata = {
  title: "Temoignages | Admin",
  robots: { index: false, follow: false },
};

export default function AdminTestimonialsPage() {
  return <TestimonialsList />;
}
