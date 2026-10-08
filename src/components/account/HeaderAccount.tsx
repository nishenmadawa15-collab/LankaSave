"use client";

// Account controls for the site header: a "Sign in" pill or the signed-in
// avatar menu (desktop), the matching entries for the mobile menu, the utility
// bar line, and keeping the account's language in step with the site language.
// Only rendered when ACCOUNTS_ENABLED (see SiteHeader).

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { isLocale, type Locale } from "@/lib/i18n/locale";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/dictionary";
import { markAccountExit } from "./accountExit";
import { firstName, initialOf } from "./format";
import { saveAccountLocale } from "./localeSync";

interface HeaderUser {
  name: string;
  email: string;
  locale?: string | null;
}

function useHeaderUser(): { user: HeaderUser | null; isPending: boolean } {
  const { data, isPending } = authClient.useSession();
  return { user: (data?.user as HeaderUser | undefined) ?? null, isPending };
}

const AUTH_PATHS = ["/sign-in", "/sign-up", "/verify-email", "/forgot-password", "/reset-password"];

/** Sign-in link that brings the visitor back to the page they were on. */
function useSignInHref(): string {
  const pathname = usePathname() ?? "/";
  if (pathname === "/" || AUTH_PATHS.some((p) => pathname.startsWith(p))) return "/sign-in";
  return `/sign-in?next=${encodeURIComponent(pathname)}`;
}

function useSignOut() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    const onAccountPage = pathname.startsWith("/account");
    if (onAccountPage) markAccountExit("signedOut");
    try {
      await authClient.signOut();
    } catch {
      // Offline: the session cookie stays; the menu simply remains.
    }
    setSigningOut(false);
    if (onAccountPage) router.replace("/");
  }
  return { signOut, signingOut };
}

/** Desktop header control — goes inside the measured actions container. */
export function HeaderAccountDesktop() {
  const dict = useDictionary();
  const h = dict.account.header;
  const { user, isPending } = useHeaderUser();
  const signInHref = useSignInHref();

  if (isPending && !user) {
    // Reserve roughly the space of the "Sign in" pill so the nav-fit measurement stays stable.
    return <span aria-hidden="true" className="inline-block h-11 w-24 rounded-full bg-surface-sunken motion-safe:animate-pulse" />;
  }
  if (!user) {
    return (
      <Link
        href={signInHref}
        className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-border-soft px-5 text-sm font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-accent-soft"
      >
        {h.signIn}
      </Link>
    );
  }
  return <AccountMenu user={user} />;
}

function AccountMenu({ user }: { user: HeaderUser }) {
  const dict = useDictionary();
  const h = dict.account.header;
  const [open, setOpen] = useState(false);
  const { signOut, signingOut } = useSignOut();
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const name = firstName(user.name, user.email.split("@")[0]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const items = itemRefs.current.filter((el): el is HTMLElement => Boolean(el));
    const index = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (event.key === "ArrowDown") next = (index + 1) % items.length;
    else if (event.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if (event.key === "Tab") setOpen(false);
    if (next >= 0) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  const itemClass =
    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-ink transition-colors hover:bg-accent-soft focus-visible:bg-accent-soft disabled:opacity-60";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={formatTemplate(h.accountMenu, { name })}
        className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border-soft py-1 pl-1 pr-3 text-sm font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-accent-soft"
      >
        <Avatar name={user.name} email={user.email} />
        <span className="max-w-[9rem] truncate">{name}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-4 w-4 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={formatTemplate(h.accountMenu, { name })}
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-border-soft bg-surface-card p-2 shadow-xl shadow-black/10"
          >
            <div className="border-b border-border-soft px-3 pb-2 pt-1">
              <p className="truncate text-sm font-bold text-ink">{user.name}</p>
              <p className="truncate text-xs text-ink-muted">{user.email}</p>
            </div>
            <div className="mt-1 grid gap-0.5">
              <Link
                ref={(el) => {
                  itemRefs.current[0] = el;
                }}
                href="/account"
                role="menuitem"
                tabIndex={-1}
                onClick={() => setOpen(false)}
                className={itemClass}
              >
                <PlansIcon />
                {h.myPlans}
              </Link>
              <button
                ref={(el) => {
                  itemRefs.current[1] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={signingOut}
                onClick={async () => {
                  await signOut();
                  setOpen(false);
                }}
                className={itemClass}
              >
                <SignOutIcon />
                {signingOut ? h.signingOut : h.signOut}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Entries for the mobile menu panel. */
export function HeaderAccountMobile({ onNavigate }: { onNavigate: () => void }) {
  const dict = useDictionary();
  const h = dict.account.header;
  const { user, isPending } = useHeaderUser();
  const signInHref = useSignInHref();
  const { signOut, signingOut } = useSignOut();

  if (isPending && !user) return <span aria-hidden="true" className="h-12 rounded-full bg-surface-sunken motion-safe:animate-pulse" />;

  if (!user) {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href={signInHref}
          onClick={onNavigate}
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-border-soft px-5 text-base font-semibold text-ink hover:bg-accent-soft"
        >
          {h.signIn}
        </Link>
        <Link
          href="/sign-up"
          onClick={onNavigate}
          className="inline-flex min-h-12 items-center justify-center rounded-full px-5 text-base font-semibold text-primary hover:bg-accent-soft"
        >
          {dict.account.signIn.createAccount}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border-soft bg-surface-card p-3">
      <div className="flex items-center gap-3 px-1">
        <Avatar name={user.name} email={user.email} />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{user.name}</p>
          <p className="truncate text-xs text-ink-muted">{user.email}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Link
          href="/account"
          onClick={onNavigate}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent-soft px-5 text-base font-semibold text-primary"
        >
          <PlansIcon />
          {h.myPlans}
        </Link>
        <button
          type="button"
          disabled={signingOut}
          onClick={async () => {
            await signOut();
            onNavigate();
          }}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-soft px-5 text-base font-semibold text-ink hover:bg-accent-soft disabled:opacity-60"
        >
          <SignOutIcon />
          {signingOut ? h.signingOut : h.signOut}
        </button>
      </div>
    </div>
  );
}

/** Text for the utility bar above the header. */
export function HeaderAccountUtilityText() {
  const dict = useDictionary();
  const h = dict.account.header;
  const { user } = useHeaderUser();
  if (!user) return <>{h.utilitySignedOut}</>;
  return <>{formatTemplate(h.utilitySignedIn, { name: firstName(user.name, user.email) })}</>;
}

/**
 * When a signed-in visitor switches the site language, save it to their account
 * so emails arrive in that language too. Only real changes count: the first
 * value seen (including the provider's initial English before the saved
 * language loads) is never sent.
 */
export function AccountLocaleSync() {
  const { locale } = useLocale();
  const { user } = useHeaderUser();
  const previous = useRef<Locale | null>(null);
  const userLocale = user?.locale;
  const signedIn = Boolean(user);

  useEffect(() => {
    const before = previous.current;
    previous.current = locale;
    if (!signedIn || before === null || before === locale) return;
    if (isLocale(userLocale ?? null) && userLocale === locale) return;
    void saveAccountLocale(locale);
  }, [locale, signedIn, userLocale]);

  return null;
}

function Avatar({ name, email }: { name: string; email: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
    >
      {initialOf(name, email)}
    </span>
  );
}

function PlansIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
