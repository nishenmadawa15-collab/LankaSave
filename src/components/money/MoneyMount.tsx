"use client";

import dynamic from "next/dynamic";
import type { MoneyCopy } from "@/lib/moneyCopy";

// In the browser only, like the calculators: what it shows is on the device,
// so the server has nothing to render, and the page's own words arrive first.
const MoneyView = dynamic<{ copy: MoneyCopy }>(() => import("./MoneyView"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="min-h-[32rem] animate-pulse rounded-3xl bg-surface-sunken" />,
});

export default function MoneyMount({ copy }: { copy: MoneyCopy }) {
  return <MoneyView copy={copy} />;
}
