import type { Metadata } from "next";
import SignInForm from "@/components/account/SignInForm";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { googleConfigured } from "@/components/account/googleSignIn";
import { AccountsComingSoon } from "@/components/account/ui";
import { firstParam, type SearchParams } from "../searchParam";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  if (!ACCOUNTS_ENABLED) return <AccountsComingSoon />;
  const params = await searchParams;
  const next = firstParam(params.next, 512);
  // `error` is what Better Auth appends to a failed Google callback's
  // errorCallbackURL; the form turns the code into one of two messages.
  return <SignInForm next={next} google={googleConfigured()} oauthError={firstParam(params.error, 64)} />;
}
