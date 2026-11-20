import type { Metadata } from "next";
import SignUpForm from "@/components/account/SignUpForm";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { googleConfigured } from "@/components/account/googleSignIn";
import { AccountsComingSoon } from "@/components/account/ui";
import { firstParam, type SearchParams } from "../searchParam";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

export default async function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  if (!ACCOUNTS_ENABLED) return <AccountsComingSoon />;
  const next = firstParam((await searchParams).next, 512);
  return <SignUpForm next={next} google={googleConfigured()} />;
}
