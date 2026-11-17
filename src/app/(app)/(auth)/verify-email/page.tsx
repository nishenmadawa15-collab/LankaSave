import type { Metadata } from "next";
import VerifyEmailView from "@/components/account/VerifyEmailView";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { AccountsComingSoon } from "@/components/account/ui";
import { firstParam, type SearchParams } from "../searchParam";

export const metadata: Metadata = {
  title: "Verify email",
  robots: { index: false, follow: false },
  // The one-time token normally rides in the fragment (never sent to the server);
  // `?token=` stays supported for mail clients that rewrite links. Either way,
  // never leak it in a Referer header.
  referrer: "no-referrer",
};

export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  if (!ACCOUNTS_ENABLED) return <AccountsComingSoon />;
  const token = firstParam((await searchParams).token);
  return <VerifyEmailView token={token} />;
}
