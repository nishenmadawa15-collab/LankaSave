import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { LEGAL_LAST_UPDATED } from "@/lib/legalContent";
import { buildSitemap, SITE_INDEXABLE, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // A noindexed preview publishes an empty sitemap rather than advertising URLs.
  if (!SITE_INDEXABLE) return [];
  return buildSitemap(
    SITE_URL,
    guides.map((g) => g.slug),
    LEGAL_LAST_UPDATED,
  );
}
