import type { Metadata, Viewport } from "next";
import { Anek_Tamil, Noto_Sans_Sinhala, Noto_Sans_Tamil, Plus_Jakarta_Sans, Yaldevi } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { themeInitScript } from "@/lib/themeScript";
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

export const metadata: Metadata = {
  title: "LankaSave — Plan your savings goal",
  description:
    "A Sri Lanka-first savings and investment goal planner. Enter your budget, set a goal and compare verified, dated deposit and savings products.",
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
        <MotionConfig reducedMotion="user">
          <LocaleProvider>{children}</LocaleProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
