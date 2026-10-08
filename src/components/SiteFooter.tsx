"use client";

import Image from "next/image";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/dictionary";

export default function SiteFooter() {
  const dict = useDictionary();

  return (
    <footer id="methodology" className="border-t border-border-soft bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image
              src="/images/lankasave-logo.png"
              alt="LankaSave"
              width={210}
              height={70}
              className="h-7 w-auto"
            />
            <p className="mt-3 max-w-xs text-sm text-ink-muted">{dict.footer.tagline}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">{dict.footer.methodologyHeading}</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {dict.footer.methodologyItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">{dict.footer.planningToolsHeading}</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <a href="#calculator" className="hover:text-ink">
                  {dict.footer.planningToolsBudget}
                </a>
              </li>
              <li>
                <a href="#products" className="hover:text-ink">
                  {dict.footer.planningToolsProducts}
                </a>
              </li>
              <li>
                <a href="#learning" className="hover:text-ink">
                  {dict.footer.planningToolsLearning}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">{dict.footer.languagesHeading}</h3>
            <p className="mt-3 text-sm text-ink-muted">{dict.header.mobileLanguageLine}</p>
            <p className="mt-1 text-xs text-ink-muted">{dict.footer.languagesDetail}</p>
          </div>
        </div>

        <div className="mt-10 border-t border-border-soft pt-6 text-xs text-ink-muted">
          <p>{dict.footer.legal1}</p>
          <p className="mt-2">{formatTemplate(dict.footer.legal2, { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}
