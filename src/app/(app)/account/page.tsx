import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AccountView from "@/components/account/AccountView";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { googleConfigured } from "@/components/account/googleSignIn";
import { AccountsComingSoon } from "@/components/account/ui";
import en from "@/lib/i18n/dictionary.en";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

// Rendered per request, not at build time, so googleConfigured() below reads the
// host's environment variables rather than the build machine's. /sign-in and
// /sign-up are already per-request (they read searchParams); this page would
// otherwise be the one place where switching Google on needed a new build.
// Nothing is lost: the page's own content is a client-side session check.
export const dynamic = "force-dynamic";

// No locale segment in the URL, so this renders in English and switches to the
// visitor's stored preference once mounted (see LocaleProvider).
export default function AccountPage() {
  return (
    <LocaleProvider dictionary={en}>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {ACCOUNTS_ENABLED ? <AccountView google={googleConfigured()} /> : <AccountsComingSoon />}
      </main>
      <SiteFooter />
    </LocaleProvider>
  );
}
