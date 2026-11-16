import { redirect } from "next/navigation";
import { localePath } from "@/lib/i18n/routes";

/**
 * The public pages live under a locale segment (/en, /si, /ta), so the bare
 * origin sends visitors to English — the x-default in every page's hreflang set.
 */
export default function RootPage() {
  redirect(localePath("en"));
}
