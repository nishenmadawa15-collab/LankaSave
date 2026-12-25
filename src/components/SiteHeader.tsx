"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BrandLogo from "./BrandLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { usePathname, useRouter } from "next/navigation";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useActiveSection } from "@/lib/useActiveSection";
import { ACCOUNTS_ENABLED } from "./account/config";
import { useLocalePath } from "@/lib/i18n/useLocalePath";
import { stripLocale } from "@/lib/i18n/routes";

// The account controls reach better-auth, whose browser client is 41 KB. A
// static import would put that in the first-load JS of every page that has a
// header — which, while ACCOUNTS_ENABLED is off, is every page, none of which
// ever renders them. Fetched on render instead, so it is only downloaded where
// it is used. The desktop control lands inside the measured actions container,
// and that container is observed by the nav-fit ResizeObserver below, so the nav
// re-measures itself when the account button arrives a moment after hydration.
const accountHeader = () => import("./account/HeaderAccount");
const HeaderAccountDesktop = dynamic(() => accountHeader().then((m) => m.HeaderAccountDesktop));
const HeaderAccountMobile = dynamic(() => accountHeader().then((m) => m.HeaderAccountMobile));
const HeaderAccountUtilityText = dynamic(() => accountHeader().then((m) => m.HeaderAccountUtilityText));
const AccountLocaleSync = dynamic(() => accountHeader().then((m) => m.AccountLocaleSync));

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const dict = useDictionary();
  const path = useLocalePath();
  const rowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  // Whether the full desktop nav fits on one line. Sinhala and Tamil labels are much
  // longer than English, so a fixed breakpoint either wraps or overflows; measuring
  // lets every language collapse to the menu button exactly when it runs out of room.
  const [navFits, setNavFits] = useState(true);

  // Just a boolean for the header's border/shadow class — a passive scroll
  // listener does this without pulling framer-motion's scroll tracking into the
  // first-load JS of every page that has a header.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      const nav = navRef.current;
      const actions = actionsRef.current;
      const logo = logoRef.current;
      if (!nav || !actions || !logo || nav.offsetWidth === 0) return;
      const style = getComputedStyle(row);
      const available = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const gap = parseFloat(style.columnGap) || 0;
      const needed = logo.offsetWidth + nav.offsetWidth + actions.offsetWidth + gap * 2;
      setNavFits(needed <= available);
    };
    const observer = new ResizeObserver(measure);
    [row, navRef.current, actionsRef.current].forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [dict]);

  // When it doesn't fit, the desktop nav stays laid out (so it can be re-measured)
  // but is invisible and inert.
  const desktopHidden = navFits ? "" : "lg:pointer-events-none lg:invisible lg:absolute lg:left-0 lg:top-0";

  // Same order as the sections on the homepage, so the highlight moves left to
  // right. `page: true` is a page of its own rather than a homepage section, so
  // it takes no part in the active-section underline (and works off the
  // homepage, which the old "#methodology" anchor did not).
  const navLinks = [
    { id: "money", href: path("/money"), label: dict.nav.money, page: true },
    { id: "products", href: `${path()}#products`, label: dict.nav.products, page: false },
    { id: "learning", href: `${path()}#learning`, label: dict.nav.learning, page: false },
    { id: "methodology", href: path("/methodology"), label: dict.nav.methodology, page: true },
  ];
  // On the homepage the header doubles as the "you are here" indicator. The
  // homepage is served at /en, /si and /ta — "/" only redirects — so the locale
  // segment has to come off before the comparison.
  const currentPath = stripLocale(usePathname());
  const isHome = currentPath === "/";
  const router = useRouter();
  // A page of its own gets aria-current="page" when you are on it; a homepage
  // section gets "location" while it is the one in view.
  const ariaCurrent = (link: (typeof navLinks)[number]) => {
    if (link.page) return stripLocale(link.href) === currentPath ? "page" : undefined;
    return activeSection === link.id ? "location" : undefined;
  };
  const activeSection = useActiveSection(
    navLinks.filter((l) => !l.page).map((l) => l.id),
    isHome
  );

  // Slide the gold underline onto whichever nav link is active. framer-motion
  // did this by handing one element between links with a layoutId, which needs
  // its layout-projection engine; here the bar is a single element and two
  // custom properties move it, with a CSS transition doing the travel. The
  // inset matches the links' px-3, so it underlines the label, not the padding.
  useEffect(() => {
    const nav = navRef.current;
    const bar = indicatorRef.current;
    if (!nav || !bar) return;
    const active = activeSection ? nav.querySelector<HTMLElement>(`[data-nav-id="${activeSection}"]`) : null;
    if (!active) {
      bar.style.opacity = "0";
      return;
    }
    bar.style.setProperty("--nav-x", `${active.offsetLeft + 12}px`);
    bar.style.setProperty("--nav-w", `${active.offsetWidth - 24}px`);
    bar.style.opacity = "1";
  }, [activeSection, dict, navFits]);

  useEffect(() => {
    if (!menuOpen) return;

    firstMenuLinkRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    // One banner landmark around both strips. `contents` leaves it without a box,
    // so the main bar below still sticks to the page rather than to this element.
    <header className="contents">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {dict.skipToContent}
      </a>

      {/* Utility bar — languages and theme, like a bank's top strip. Scrolls away. */}
      <div className="hidden border-b border-border-soft bg-surface-sunken md:block">
        <div className="mx-auto flex h-10 max-w-6xl items-center justify-between gap-4 px-4 text-xs sm:px-6">
          <p className="flex items-center gap-2 font-medium text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
            {ACCOUNTS_ENABLED ? (
              <HeaderAccountUtilityText />
            ) : (
              dict.header.accountsComingSoon
            )}
          </p>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div
        className={`sticky top-0 z-50 border-b bg-surface/90 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
          scrolled ? "border-border-soft shadow-[0_6px_24px_-12px_rgb(0_0_0/0.18)]" : "border-transparent"
        }`}
      >
        <div ref={rowRef} className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div ref={logoRef} className="flex shrink-0 items-center gap-2">
            {!isHome && (
              // A plain link up a level, for a visitor who landed here from a
              // search or has no script. With pages of ours behind this one it
              // goes back instead: canGoBack counts only this site's own pages,
              // so it never sends anyone off it.
              <Link
                href={path(/^\/guides\/./.test(currentPath) ? "/guides" : "/")}
                onClick={(event) => {
                  const { navigation } = window as { navigation?: { canGoBack: boolean } };
                  if (!navigation?.canGoBack || event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  router.back();
                }}
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-border-soft px-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
              >
                <ArrowIcon back />
                <span className="sr-only sm:not-sr-only">{dict.header.back}</span>
              </Link>
            )}
            <Link href={path()} className="flex min-h-11 items-center" aria-label={dict.header.homeLabel}>
              <BrandLogo priority className="h-8 w-auto sm:h-9" />
            </Link>
          </div>

          <nav
            ref={navRef}
            inert={!navFits}
            className={`relative hidden shrink-0 items-center gap-1 lg:flex ${desktopHidden}`}
            aria-label={dict.header.primaryNavLabel}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-nav-id={link.id}
                aria-current={ariaCurrent(link)}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors motion-safe:duration-150 hover:bg-accent-soft hover:text-ink ${
                  activeSection === link.id ? "text-primary" : "text-ink-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {/* One underline for the whole nav that slides to the active link,
                rather than one per link handed between them with a layoutId. */}
            <span ref={indicatorRef} aria-hidden="true" className="nav-indicator" />
          </nav>

          {/* Everything in here counts toward the nav-fit measurement above, account controls included. */}
          <div ref={actionsRef} inert={!navFits} className={`hidden shrink-0 items-center gap-3 lg:flex ${desktopHidden}`}>
            {ACCOUNTS_ENABLED && <HeaderAccountDesktop />}
            <Link
              href={`${path()}#calculator`}
              className="group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 text-sm font-bold text-gold-foreground shadow-sm shadow-gold/30 transition-all motion-safe:duration-150 hover:bg-gold-hover hover:shadow-md motion-safe:hover:-translate-y-0.5"
            >
              {dict.header.planMyGoal}
              <ArrowIcon />
            </Link>
          </div>

          <div className={`flex items-center gap-2 ${navFits ? "lg:hidden" : ""}`}>
            <ThemeToggle className="h-11 w-11 px-0 md:hidden" />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? dict.header.closeMenu : dict.header.openMenu}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-soft text-ink transition-colors hover:bg-accent-soft"
            >
              {/* Three fixed lines; opening the menu slides the outer two to the
                  middle and crosses them, which is what the old path morph drew.
                  See .burger in globals.css. */}
              <svg viewBox="0 0 24 24" aria-hidden="true" className="burger h-5 w-5" data-open={menuOpen}>
                <path d="M4 7L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M4 12L20 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M4 17L20 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className={`menu-sheet border-t border-border-soft bg-surface ${navFits ? "lg:hidden" : ""}`}
          >
            <div className="mx-auto min-h-0 max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto px-4 pb-6 pt-3 sm:px-6">
              <nav className="grid gap-1 sm:grid-cols-2" aria-label={dict.header.mobileNavLabel}>
                {navLinks.map((link, index) => (
                  <a
                    key={link.href}
                    ref={index === 0 ? firstMenuLinkRef : undefined}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={ariaCurrent(link)}
                    className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-semibold hover:bg-accent-soft ${
                      activeSection === link.id ? "bg-accent-soft text-primary" : "text-ink"
                    }`}
                  >
                    {link.label}
                    <span aria-hidden="true" className="text-ink-muted">
                      →
                    </span>
                  </a>
                ))}
              </nav>
              <div className="mt-4 flex flex-col gap-3 border-t border-border-soft pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <LanguageSwitcher />
                  <ThemeToggle withLabel />
                </div>
                {ACCOUNTS_ENABLED ? (
                  <HeaderAccountMobile onNavigate={() => setMenuOpen(false)} />
                ) : (
                  <span className="text-xs font-medium text-ink-muted">{dict.header.mobileAccountsLine}</span>
                )}
                <Link
                  href={`${path()}#calculator`}
                  onClick={() => setMenuOpen(false)}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-5 text-base font-bold text-gold-foreground"
                >
                  {dict.header.planMyGoal}
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      {ACCOUNTS_ENABLED && <AccountLocaleSync />}
    </header>
  );
}

function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`h-4 w-4 ${back ? "rotate-180" : "transition-transform duration-200 group-hover:translate-x-0.5"}`}
    >
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
