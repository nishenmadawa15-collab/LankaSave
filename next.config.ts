import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy. Everything the site needs is served from its own
// origin (next/font self-hosts the Google fonts; images are local), so only
// 'self' is allowed. 'unsafe-inline' is still required for scripts because the
// App Router streams inline bootstrap scripts and we inline the no-flash theme
// script; moving to per-request nonces would force every page to render
// dynamically. Dev additionally needs eval (React refresh) and a websocket (HMR).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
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
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  // One self-contained Node.js server (.next/standalone/server.js + traced
  // node_modules) — what cPanel "Setup Node.js App" (Passenger) runs. See
  // scripts/package-standalone.mjs and docs/DEPLOY.md.
  // Left unset on Netlify (its build sets NETLIFY=true): Netlify's Next.js
  // runtime chooses its own output mode, so the preview builds exactly as it
  // did before this setting existed.
  output: process.env.NETLIFY === "true" ? undefined : "standalone",
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
