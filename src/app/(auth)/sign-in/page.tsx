import type { Metadata } from "next";
import SignInForm from "@/components/account/SignInForm";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { AccountsComingSoon } from "@/components/account/ui";
import { firstParam, type SearchParams } from "../searchParam";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  if (!ACCOUNTS_ENABLED) return <AccountsComingSoon />;
  const next = firstParam((await searchParams).next, 512);
  return <SignInForm next={next} />;
}
