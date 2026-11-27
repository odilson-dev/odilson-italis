"use client";

import { Toaster } from "sonner";
import { LocaleProvider } from "@/i18n/LocaleContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      {children}
      <Toaster position="top-center" richColors />
    </LocaleProvider>
  );
}
