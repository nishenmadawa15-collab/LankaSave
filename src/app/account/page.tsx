import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AccountView from "@/components/account/AccountView";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { AccountsComingSoon } from "@/components/account/ui";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {ACCOUNTS_ENABLED ? <AccountView /> : <AccountsComingSoon />}
      </main>
      <SiteFooter />
    </>
  );
}
