import Image from "next/image";

export default function SiteFooter() {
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
            <p className="mt-3 max-w-xs text-sm text-ink-muted">
              A provider-neutral savings and investment goal planner for Sri
              Lanka. Research and product specification stage — not yet a
              deployed service.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Methodology</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>Calculation method &amp; assumptions</li>
              <li>Source &amp; data freshness policy</li>
              <li>Product coverage &amp; corrections</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Planning tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <a href="#calculator" className="hover:text-ink">
                  Budget &amp; goal planner
                </a>
              </li>
              <li>
                <a href="#products" className="hover:text-ink">
                  Verified product comparison
                </a>
              </li>
              <li>
                <a href="#learning" className="hover:text-ink">
                  Learning guides
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Languages</h3>
            <p className="mt-3 text-sm text-ink-muted">
              සිංහල · English · தமிழ்
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Full trilingual interface, security flows and reports are a
              launch requirement, in progress.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-border-soft pt-6 text-xs text-ink-muted">
          <p>
            LankaSave is a research and product-design specification, not a
            licensed financial adviser or a deployed live data service.
            Published product figures are dated snapshots — always confirm
            current rates and conditions with the provider before investing.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} LankaSave. Working brand name;
            domain, company-name and trademark checks are not yet complete.
          </p>
        </div>
      </div>
    </footer>
  );
}
