import type { ReactNode } from "react";
import RootDocument, { rootMetadata, rootViewport } from "../rootDocument";

export const metadata = rootMetadata;
export const viewport = rootViewport;

/**
 * Root layout for the pages with no locale segment in their URL — "/", the
 * account screens, the auth screens and the 404. They are all noindex, render in
 * English on the server, and switch to the visitor's stored language once
 * mounted (see LocaleProvider), which is why `lang` is fixed to "en" here.
 *
 * The public pages have their own root layout at src/app/[locale]/layout.tsx,
 * which declares the language of the page it actually served.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
