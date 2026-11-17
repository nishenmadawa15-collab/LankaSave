import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/account/ForgotPasswordForm";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { AccountsComingSoon } from "@/components/account/ui";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  if (!ACCOUNTS_ENABLED) return <AccountsComingSoon />;
  return <ForgotPasswordForm />;
}
