// The service worker itself is plain JS in public/ (no build step touches it),
// so it is loaded here in a vm with a stubbed `self` and its fetch listener is
// asked which requests it takes over. What this guards is the routing table —
// the one mistake that matters is a signed-in page or an API response ending up
// in a cache on a shared phone.
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { swRegisterScript } from "./swScript";

type Listener = (event: { request: unknown; respondWith: (value: unknown) => void; waitUntil: (value: unknown) => void }) => void;

function loadServiceWorker() {
  const listeners = new Map<string, Listener>();
  const self = {
    location: { origin: "https://lankasave.lk" },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
    registration: {},
  };
  const context = createContext({
    self,
    caches: { open: async () => ({ add: async () => {}, put: async () => {} }), keys: async () => [], match: async () => undefined, delete: async () => true },
    fetch: async () => ({ ok: true, clone: () => ({}) }),
    setTimeout,
    Request: class {},
    Response: { error: () => ({}) },
    URL,
    Promise,
  });
  runInContext(readFileSync("public/sw.js", "utf8"), context);
  const fetchListener = listeners.get("fetch");
  if (!fetchListener) throw new Error("sw.js registered no fetch listener");

  /** True when the worker takes the request over (and so may cache it). */
  return function handles(url: string, init: { method?: string; mode?: string } = {}): boolean {
    let handled = false;
    fetchListener({
      request: { url, method: init.method ?? "GET", mode: init.mode ?? "navigate" },
      respondWith: () => {
        handled = true;
      },
      waitUntil: () => {},
    });
    return handled;
  };
}

describe("service worker routing", () => {
  const handles = loadServiceWorker();

  it("serves page navigations and build assets", () => {
    expect(handles("https://lankasave.lk/en")).toBe(true);
    expect(handles("https://lankasave.lk/si/guides")).toBe(true);
    expect(handles("https://lankasave.lk/_next/static/chunks/main.js", { mode: "no-cors" })).toBe(true);
    expect(handles("https://lankasave.lk/icons/icon-192.png", { mode: "no-cors" })).toBe(true);
  });

  it("never touches signed-in pages or the API", () => {
    expect(handles("https://lankasave.lk/account")).toBe(false);
    expect(handles("https://lankasave.lk/sign-in")).toBe(false);
    expect(handles("https://lankasave.lk/verify-email")).toBe(false);
    expect(handles("https://lankasave.lk/api/plans")).toBe(false);
    expect(handles("https://lankasave.lk/api/auth/session", { mode: "cors" })).toBe(false);
  });

  it("leaves other origins and non-GET requests alone", () => {
    expect(handles("https://example.com/en")).toBe(false);
    expect(handles("https://lankasave.lk/en", { method: "POST" })).toBe(false);
  });

  it("ignores same-origin subresource requests it has no rule for", () => {
    expect(handles("https://lankasave.lk/sitemap.xml", { mode: "no-cors" })).toBe(false);
  });
});

describe("registration script", () => {
  it("registers at the root scope, after load, and swallows failures", () => {
    expect(swRegisterScript).toContain('register("/sw.js")');
    expect(swRegisterScript).toContain('"load"');
    expect(swRegisterScript).toContain(".catch(");
  });
});
