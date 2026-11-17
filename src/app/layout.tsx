import type { Metadata, Viewport } from "next";
import { Anek_Tamil, Noto_Sans_Sinhala, Noto_Sans_Tamil, Plus_Jakarta_Sans, Yaldevi } from "next/font/google";
import { themeInitScript } from "@/lib/themeScript";
import { SITE_DESCRIPTION, SITE_INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// English: Plus Jakarta Sans. Sinhala: Noto Sans Sinhala for body text (most legible
// at small sizes) with Yaldevi for headings. Tamil: Noto Sans Tamil body, Anek Tamil
// headings. Latin fonts come first in each stack, so Sinhala/Tamil glyphs fall
// through to the script font while numbers and English stay consistent.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const notoSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala"],
  display: "swap",
});

const yaldevi = Yaldevi({
  variable: "--font-yaldevi",
  subsets: ["sinhala"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  display: "swap",
});

const anekTamil = Anek_Tamil({
  variable: "--font-anek-tamil",
  subsets: ["tamil"],
  display: "swap",
});

// Titles: pages set a short title ("Privacy policy"); the template adds the brand.
// Open Graph / Twitter titles and descriptions are deliberately not set here, so
// each page's own title and description flow into its share cards. No canonical
// here either — a canonical in the root layout would be inherited by every page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "LankaSave — Savings & investment goal planner for Sri Lanka",
    template: "%s — LankaSave",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "savings calculator Sri Lanka",
    "savings goal planner",
    "fixed deposit Sri Lanka",
    "FD rates Sri Lanka",
    "LKR savings plan",
    "investment planner Sri Lanka",
    "Sinhala",
    "Tamil",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_LK",
    alternateLocale: ["si_LK", "ta_LK"],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false, email: false, address: false },
  // See isIndexable() in src/lib/site.ts: a Netlify preview of a real domain is noindexed.
  robots: SITE_INDEXABLE
    ? { index: true, follow: true }
    : { index: false, follow: true, googleBot: { index: false, follow: true } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#043a2b" },
    { media: "(prefers-color-scheme: dark)", color: "#03211a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${notoSinhala.variable} ${yaldevi.variable} ${notoTamil.variable} ${anekTamil.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-ink">
        {/* Each route supplies its own LocaleProvider, with the strings for the
            language it renders — see src/lib/i18n/LocaleProvider.tsx. */}
        {/* framer-motion's <MotionProvider> is not here: only the homepage and
            the account screens animate with it, and they mount it themselves, so
            the guides and legal pages carry none of it. */}
        {children}
      </body>
    </html>
  );
}
