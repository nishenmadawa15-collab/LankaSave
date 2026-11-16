"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import BrandLogo from "./BrandLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { usePathname } from "next/navigation";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useActiveSection } from "@/lib/useActiveSection";
import { ACCOUNTS_ENABLED } from "./account/config";
import {
  AccountLocaleSync,
  HeaderAccountDesktop,
  HeaderAccountMobile,
  HeaderAccountUtilityText,
} from "./account/HeaderAccount";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const dict = useDictionary();
  const path = useLocalePath();
  const rowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Whether the full desktop nav fits on one line. Sinhala and Tamil labels are much
  // longer than English, so a fixed breakpoint either wraps or overflows; measuring
  // lets every language collapse to the menu button exactly when it runs out of room.
  const [navFits, setNavFits] = useState(true);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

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

  // Same order as the sections on the homepage, so the highlight moves left to right.
  const navLinks = [
    { id: "products", href: "/#products", label: dict.nav.products },
    { id: "how-it-works", href: "/#how-it-works", label: dict.nav.howItWorks },
    { id: "learning", href: "/#learning", label: dict.nav.learning },
    { id: "reviews", href: "/#reviews", label: dict.nav.reviews },
    { id: "methodology", href: "#methodology", label: dict.nav.methodology },
  ];
  // On the homepage the header doubles as the "you are here" indicator.
  const isHome = usePathname() === "/";
  const activeSection = useActiveSection(
    navLinks.map((l) => l.id),
    isHome
  );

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
    <>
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

      <header
        className={`sticky top-0 z-50 border-b bg-surface/90 backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
          scrolled ? "border-border-soft shadow-[0_6px_24px_-12px_rgb(0_0_0/0.18)]" : "border-transparent"
        }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          {dict.skipToContent}
        </a>
        <div ref={rowRef} className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link ref={logoRef} href={path()} className="flex min-h-11 shrink-0 items-center" aria-label="LankaSave home">
            <BrandLogo priority className="h-8 w-auto sm:h-9" />
          </Link>

          <nav
            ref={navRef}
            inert={!navFits}
            className={`hidden shrink-0 items-center gap-1 lg:flex ${desktopHidden}`}
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={activeSection === link.id ? "location" : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors motion-safe:duration-150 hover:bg-accent-soft hover:text-ink ${
                  activeSection === link.id ? "text-primary" : "text-ink-muted"
                }`}
              >
                {link.label}
                {activeSection === link.id && (
                  <motion.span
                    layoutId="header-nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-gold"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Everything in here counts toward the nav-fit measurement above, account controls included. */}
          <div ref={actionsRef} inert={!navFits} className={`hidden shrink-0 items-center gap-3 lg:flex ${desktopHidden}`}>
            {ACCOUNTS_ENABLED && <HeaderAccountDesktop />}
            <Link
              href="/#calculator"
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
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                <motion.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ d: menuOpen ? "M6 6L18 18" : "M4 7L20 7" }}
                />
                <motion.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ opacity: menuOpen ? 0 : 1 }}
                  d="M4 12L20 12"
                />
                <motion.path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ d: menuOpen ? "M6 18L18 6" : "M4 17L20 17" }}
                />
              </svg>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`overflow-hidden border-t border-border-soft bg-surface ${navFits ? "lg:hidden" : ""}`}
            >
              <div className="mx-auto max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto px-4 pb-6 pt-3 sm:px-6">
                <nav className="grid gap-1 sm:grid-cols-2" aria-label="Mobile">
                  {navLinks.map((link, index) => (
                    <motion.a
                      key={link.href}
                      ref={index === 0 ? firstMenuLinkRef : undefined}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + index * 0.04 }}
                      aria-current={activeSection === link.id ? "location" : undefined}
                      className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-semibold hover:bg-accent-soft ${
                        activeSection === link.id ? "bg-accent-soft text-primary" : "text-ink"
                      }`}
                    >
                      {link.label}
                      <span aria-hidden="true" className="text-ink-muted">
                        →
                      </span>
                    </motion.a>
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
                    href="/#calculator"
                    onClick={() => setMenuOpen(false)}
                    className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-5 text-base font-bold text-gold-foreground"
                  >
                    {dict.header.planMyGoal}
                    <ArrowIcon />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      {ACCOUNTS_ENABLED && <AccountLocaleSync />}
    </>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
