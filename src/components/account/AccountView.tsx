"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import MotionProvider from "@/components/motion/MotionProvider";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import AccountPlans from "./AccountPlans";
import AccountSecurity from "./AccountSecurity";
import AccountData from "./AccountData";
import { accountExit, clearAccountExit } from "./accountExit";
import { SIGN_IN_FOR_ACCOUNT } from "./config";
import { firstName } from "./format";
import { LoadingState, Notice } from "./ui";

// /account is already over its first-load JS budget, so the two newest panels
// load as their own chunks once the page is interactive rather than shipping
// with it. Both only matter to someone already signed in.
const AccountTwoFactor = dynamic(() => import("./AccountTwoFactor"));
const AccountSessions = dynamic(() => import("./AccountSessions"));

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  locale?: string | null;
  /** Set once TOTP enrolment has been confirmed (two-factor plugin). */
  twoFactorEnabled?: boolean | null;
}

/**
 * The account page. Private content renders only after the session check has
 * confirmed a signed-in user; signed-out visitors are sent to sign in.
 */
export default function AccountView() {
  const dict = useDictionary();
  const p = dict.account.page;
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const user = data?.user as AccountUser | undefined;

  const exit = user ? null : accountExit();

  useEffect(() => {
    if (user) {
      clearAccountExit();
      return;
    }
    if (isPending) return;
    // Deleted: show the goodbye message briefly, then go home. Signed out from
    // the header: it is already taking the visitor home.
    if (exit === "deleted") {
      const timer = window.setTimeout(() => router.replace("/"), 2000);
      return () => window.clearTimeout(timer);
    }
    if (exit === null) router.replace(SIGN_IN_FOR_ACCOUNT);
  }, [isPending, user, exit, router]);

  return (
    <div>
      <section className="bg-hero text-white">
        <div className="mx-auto max-w-4xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
          {user ? (
            <>
              <h1 className="break-words text-3xl font-extrabold leading-tight sm:text-4xl">
                {formatTemplate(p.greeting, { name: firstName(user.name, user.email) })}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-white/80">{p.lead}</p>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{p.title}</h1>
              <div aria-hidden="true" className="mt-4 h-4 w-64 max-w-full rounded-full bg-white/15" />
            </>
          )}
        </div>
      </section>

      <div className="mx-auto -mt-16 max-w-4xl px-4 pb-16 sm:px-6">
        {!user ? (
          <div className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-8">
            {exit === "deleted" ? (
              <Notice tone="success">{dict.account.data.deleted}</Notice>
            ) : (
              <>
                <LoadingState label={isPending ? p.checking : p.redirecting} />
                <SkeletonBlocks />
              </>
            )}
          </div>
        ) : (
          // AccountPlans and AccountData still animate with framer-motion, so
          // this is where its provider is mounted — nothing above /account needs it.
          <MotionProvider>
            <div className="rise-in grid gap-6">
              <AccountPlans />
              <AccountSecurity user={user} />
              <AccountTwoFactor user={user} />
              <AccountSessions />
              <AccountData />
            </div>
          </MotionProvider>
        )}
      </div>
    </div>
  );
}

function SkeletonBlocks() {
  return (
    <div aria-hidden="true" className="mt-2 grid gap-3 motion-safe:animate-pulse">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-border-soft p-4">
          <div className="h-4 w-1/2 rounded-full bg-surface-sunken" />
          <div className="mt-3 h-3 w-1/3 rounded-full bg-surface-sunken" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="h-8 rounded-lg bg-surface-sunken" />
            <div className="h-8 rounded-lg bg-surface-sunken" />
            <div className="h-8 rounded-lg bg-surface-sunken" />
          </div>
        </div>
      ))}
    </div>
  );
}

