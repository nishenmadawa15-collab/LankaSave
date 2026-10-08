import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LankaSave — Plan your savings goal",
  description:
    "A Sri Lanka-first savings and investment goal planner. Enter your budget, set a goal and compare verified, dated deposit and savings products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${notoSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-surface text-ink">
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </body>
    </html>
  );
}
