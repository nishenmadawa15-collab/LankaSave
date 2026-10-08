import type { MetadataRoute } from "next";
import { buildRobots, SITE_INDEXABLE, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return buildRobots(SITE_URL, SITE_INDEXABLE);
}
