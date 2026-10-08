"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useDictionary } from "@/lib/i18n/useDictionary";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const dict = useDictionary();
  const rowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Whether the full desktop nav fits on one line. Sinhala and Tamil labels are much
  // longer than English, so a fixed breakpoint either wraps or overflows; measuring
  // lets every language collapse to the menu button exactly when it runs out of room.
  const [navFits, setNavFits] = useState(true);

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

  const navLinks = [
    { href: "#how-it-works", label: dict.nav.howItWorks },
    { href: "#products", label: dict.nav.products },
    { href: "#learning", label: dict.nav.learning },
    { href: "#reviews", label: dict.nav.reviews },
    { href: "#methodology", label: dict.nav.methodology },
  ];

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
    <header className="sticky top-0 z-50 border-b border-border-soft bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {dict.skipToContent}
      </a>
      <div ref={rowRef} className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link ref={logoRef} href="/" className="flex shrink-0 items-center gap-2" aria-label="LankaSave home">
          <Image
            src="/images/lankasave-logo.png"
            alt="LankaSave"
            width={240}
            height={80}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        <nav
          ref={navRef}
          inert={!navFits}
          className={`hidden shrink-0 items-center gap-5 lg:flex ${desktopHidden}`}
          aria-label="Primary"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative whitespace-nowrap py-1 text-sm font-medium text-ink-muted transition-colors motion-safe:duration-150 hover:text-ink"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div ref={actionsRef} inert={!navFits} className={`hidden shrink-0 items-center gap-3 lg:flex ${desktopHidden}`}>
          <LanguageSwitcher />
          <a
            href="#calculator"
            className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all motion-safe:duration-150 hover:bg-primary-hover hover:shadow-md motion-safe:hover:-translate-y-0.5"
          >
            {dict.header.planMyGoal}
          </a>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? dict.header.closeMenu : dict.header.openMenu}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-soft text-ink ${navFits ? "lg:hidden" : ""}`}
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className={`border-t border-border-soft bg-surface px-4 pb-6 pt-2 ${navFits ? "lg:hidden" : ""}`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {navLinks.map((link, index) => (
              <a
                key={link.href}
                ref={index === 0 ? firstMenuLinkRef : undefined}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="min-h-11 rounded-lg px-3 py-3 text-base font-medium text-ink hover:bg-accent-soft"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3 border-t border-border-soft pt-4">
            <LanguageSwitcher />
            <span className="text-xs font-medium text-ink-muted">{dict.header.mobileAccountsLine}</span>
            <a
              href="#calculator"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              {dict.header.planMyGoal}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
