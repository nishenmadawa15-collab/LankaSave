import type { NextConfig } from "next";
import { UMAMI } from "./src/lib/umami";

const isDev = process.env.NODE_ENV !== "production";

// Self-hosted analytics, when it is configured at all: the tracker script is
// fetched from our own Umami subdomain and posts its pageviews back to the same
// host, so that ONE origin — derived from NEXT_PUBLIC_UMAMI_SRC, never
// hardcoded — is added to script-src and connect-src. With the variables unset
// this is "" and the policy below is byte for byte the one we shipped before.
const umamiOrigin = UMAMI ? ` ${UMAMI.origin}` : "";

// Content Security Policy. Everything the site needs is served from its own
// origin (next/font self-hosts the Google fonts; images are local), so only
// 'self' is allowed. 'unsafe-inline' is still required for scripts because the
// App Router streams inline bootstrap scripts and we inline the no-flash theme
// script; moving to per-request nonces would force every page to render
// dynamically. Dev additionally needs eval (React refresh) and a websocket (HMR).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${umamiOrigin}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}${umamiOrigin}`,
  "media-src 'self'",
  "object-src 'none'",
  // 'none' rather than 'self': nothing here sets a <base> tag, so allowing one
  // only leaves an injected <base href> able to re-point every relative URL.
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Block clickjacking by other sites (older browsers that ignore frame-ancestors).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The planner never needs device sensors, payments or ad-topic tracking.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  // HTTPS only, once deployed (browsers ignore this header on plain-http localhost).
  //
  // Deliberately WITHOUT `includeSubDomains` and `preload`. This subscription
  // serves webmail/mail on subdomains of the same domain, and the free Plesk
  // certificate covers only the hostnames we tick; HSTS is a one-way door —
  // once a browser has seen the header it enforces it for the whole max-age
  // with no click-through, and `preload` lets anyone submit the domain to the
  // list baked into browser binaries, where removal takes release cycles. So
  // either directive turns one un-renewed subdomain certificate into webmail
  // being unreachable for up to two years, with nothing we can ship to undo it.
  // The site is not even live on its real domain yet, so there is no evidence
  // that every subdomain will certainly have AutoSSL — and a control we cannot
  // reverse must not be switched on speculatively.
  //
  // What it costs: each hostname (including `www.`) is protected only after its
  // own first HTTPS visit, so a first-contact MITM over plain http to a
  // hostname a browser has not seen before stays possible. The 301 HTTP→HTTPS
  // redirect (docs/DEPLOY.md, Part G.3) is what covers that first request.
  //
  // Upgrade path, in order, after launch: (1) confirm every subdomain of the
  // live domain has an auto-renewing certificate, (2) add `includeSubDomains`
  // and let it run for a few months, (3) only then add `preload` and submit at
  // hstspreload.org. max-age stays long because the apex is HTTPS-only by
  // design — the subdomains were the irreversible part, not the duration.
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000" }]),
];

const nextConfig: NextConfig = {
  // One self-contained Node.js server (.next/standalone/server.js + traced
  // node_modules) — what the Plesk Node.js page (Passenger) runs. See
  // scripts/package-standalone.mjs and docs/DEPLOY.md.
  // Left unset on Netlify (its build sets NETLIFY=true): Netlify's Next.js
  // runtime chooses its own output mode, so the preview builds exactly as it
  // did before this setting existed.
  output: process.env.NETLIFY === "true" ? undefined : "standalone",
  agentRules: false,
  poweredByHeader: false,
  experimental: {
    // The app has two root layouts (one per language-bearing route group), so
    // Next has no single layout to compose a root not-found.tsx into and wraps
    // the 404 in a bare <html><body> instead — losing lang, the fonts and the
    // no-flash theme script. This flag is the documented way out: it hands
    // src/app/global-not-found.tsx the whole document for unmatched URLs.
    globalNotFound: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
