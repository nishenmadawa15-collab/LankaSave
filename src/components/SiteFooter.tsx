"use client";

import Link from "next/link";
import BrandLogo from "./BrandLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { legalUi } from "@/lib/legalContent";
import { infoNav } from "@/lib/infoContent";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

/** `reserveMobileBar`: leave room under the footer for the homepage's fixed mobile action bar. */
export default function SiteFooter({ reserveMobileBar = false }: { reserveMobileBar?: boolean }) {
  const dict = useDictionary();
  const { locale } = useLocale();
  const path = useLocalePath();
  const legal = legalUi[locale];
  const info = infoNav[locale];

  const linkClass = "inline-flex min-h-11 items-center text-white/75 transition-colors hover:text-white";

  // No id on the footer any more: "Methodology" in the nav is a real page
  // (/methodology), not an anchor to this element.
  return (
    <footer className={`bg-footer relative overflow-hidden text-white ${reserveMobileBar ? "pb-24 md:pb-0" : ""}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <BrandLogo variant="light" className="h-8 w-auto" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">{dict.footer.tagline}</p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-gold">{dict.footer.methodologyHeading}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {dict.footer.methodologyItems.map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckIcon />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-gold">{dict.footer.planningToolsHeading}</h2>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <Link href={`${path()}#calculator`} className={linkClass}>
                  {dict.footer.planningToolsBudget}
                </Link>
              </li>
              <li>
                <Link href={`${path()}#products`} className={linkClass}>
                  {dict.footer.planningToolsProducts}
                </Link>
              </li>
              <li>
                <Link href={`${path()}#learning`} className={linkClass}>
                  {dict.footer.planningToolsLearning}
                </Link>
              </li>
              {/* The standalone calculators, named by their own page titles rather than a second set of strings. */}
              <li>
                <Link href={path("/calculators/emergency-fund")} className={linkClass}>
                  {dict.tools.emergencyFund.title}
                </Link>
              </li>
              <li>
                <Link href={path("/calculators/retirement")} className={linkClass}>
                  {dict.tools.retirement.title}
                </Link>
              </li>
              <li>
                <Link href={path("/calculators/pawning")} className={linkClass}>
                  {dict.tools.pawning.title}
                </Link>
              </li>
              <li>
                <Link href={path("/calculators/fixed-deposit")} className={linkClass}>
                  {dict.tools.fixedDeposit.title}
                </Link>
              </li>
              <li>
                <Link href={path("/calculators/housing-loan")} className={linkClass}>
                  {dict.tools.housingLoan.title}
                </Link>
              </li>
              <li>
                <Link href={path("/calculators/compound-interest")} className={linkClass}>
                  {dict.tools.savingsGrowth.title}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-gold">{dict.footer.languagesHeading}</h2>
            <p className="mt-4 text-xs text-white/75">{dict.footer.languagesDetail}</p>
            {/* The switcher uses theme tokens; re-map them so it reads on the dark band. */}
            <div className="mt-3 [--border-control:rgb(255_255_255/0.5)] [--ink-muted:rgb(255_255_255/0.85)] [--ink:#fff] [--primary:var(--gold)] [--primary-foreground:var(--gold-foreground)]">
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 text-xs leading-relaxed text-white/75">
          {/*
            The anti-scam promise, on every page rather than only on /disclaimer.
            A reader who has landed on a clone of this site will never open our
            disclaimer page — the clone does not link to it. The one thing that
            can help them is seeing this sentence wherever they are, so it is
            set at readable size, not in the fine print below it.
          */}
          <p className="mb-5 text-sm font-medium text-white/90">{legal.promise}</p>
          <nav aria-label={info.heading} className="mb-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold">
              <li>
                <Link href={path("/about")} className={linkClass}>
                  {info.about}
                </Link>
              </li>
              <li>
                <Link href={path("/methodology")} className={linkClass}>
                  {info.methodology}
                </Link>
              </li>
              <li>
                <Link href={path("/editorial")} className={linkClass}>
                  {info.editorial}
                </Link>
              </li>
              <li>
                <Link href={path("/contact")} className={linkClass}>
                  {info.contact}
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={legal.legalHeading} className="mb-4">
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold">
              <li>
                <Link href={path("/disclaimer")} className={linkClass}>
                  {legal.disclaimerLink}
                </Link>
              </li>
              <li>
                <Link href={path("/privacy")} className={linkClass}>
                  {legal.privacyLink}
                </Link>
              </li>
              <li>
                <Link href={path("/terms")} className={linkClass}>
                  {legal.termsLink}
                </Link>
              </li>
            </ul>
          </nav>
          <p>{dict.footer.legal1}</p>
          <p className="mt-2">{formatTemplate(dict.footer.legal2, { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
