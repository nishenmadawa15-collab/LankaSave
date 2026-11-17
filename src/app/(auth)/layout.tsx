import type { ReactNode } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import en from "@/lib/i18n/dictionary.en";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

// Shared frame for the sign-in, sign-up and email-link pages. No locale segment
// in these URLs, so they render in English and switch to the visitor's stored
// preference once mounted (see LocaleProvider).
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider dictionary={en}>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </LocaleProvider>
  );
}
