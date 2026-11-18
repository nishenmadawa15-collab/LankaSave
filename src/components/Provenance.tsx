import { formatTemplate } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Product } from "@/lib/products";

/**
 * Where a rate came from: the date the provider's own page was last read, and a
 * link to it. A row with no verified provider page says so plainly — it never
 * borrows an aggregator's link to look sourced.
 *
 * Shared by every surface that shows a rate, so the plan matches cannot quietly
 * present an unverified figure that the rate table flags.
 */
export default function Provenance({ product, strings }: { product: Product; strings: Dictionary["products"] }) {
  if (!product.source) {
    return <p className="mt-1.5 text-xs font-normal text-ink-muted">{strings.sourceMissing}</p>;
  }
  return (
    <p className="mt-1.5 text-xs font-normal text-ink-muted">
      {formatTemplate(strings.verifiedOn, { date: product.source.checkedOn })}{" "}
      <a
        href={product.source.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={formatTemplate(strings.sourceAria, { provider: product.provider })}
        className="font-semibold text-primary underline decoration-dotted underline-offset-2 hover:decoration-solid"
      >
        {strings.sourceLink}
      </a>
    </p>
  );
}
