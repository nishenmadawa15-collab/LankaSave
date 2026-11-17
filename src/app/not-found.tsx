import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import NotFoundContent from "@/components/legal/NotFoundContent";
import en from "@/lib/i18n/dictionary.en";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// No locale segment in the URL, so this renders in English and switches to the
// visitor's stored preference once mounted (see LocaleProvider).
export default function NotFound() {
  return (
    <LocaleProvider dictionary={en}>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <NotFoundContent />
      </main>
      <SiteFooter />
    </LocaleProvider>
  );
}
