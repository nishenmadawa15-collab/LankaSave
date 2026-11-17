import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AccountView from "@/components/account/AccountView";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { AccountsComingSoon } from "@/components/account/ui";
import en from "@/lib/i18n/dictionary.en";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

// No locale segment in the URL, so this renders in English and switches to the
// visitor's stored preference once mounted (see LocaleProvider).
export default function AccountPage() {
  return (
    <LocaleProvider dictionary={en}>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {ACCOUNTS_ENABLED ? <AccountView /> : <AccountsComingSoon />}
      </main>
      <SiteFooter />
    </LocaleProvider>
  );
}
