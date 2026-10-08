import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import "./globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
});

const notoSansSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sans-sinhala",
  subsets: ["sinhala"],
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  variable: "--font-noto-sans-tamil",
  subsets: ["tamil"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LankaSave — Plan your savings goal",
  description:
    "A Sri Lanka-first savings and investment goal planner. Enter your budget, set a goal and compare verified, dated deposit and savings products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${notoSans.variable} ${notoSansSinhala.variable} ${notoSansTamil.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-ink">
        <MotionConfig reducedMotion="user">
          <LocaleProvider>{children}</LocaleProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
