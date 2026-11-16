import { describe, expect, it } from "vitest";
import { alternatesFor, localePath, stripLocale, swapLocale } from "./routes";

describe("localePath", () => {
  it("puts the home page at the bare locale segment", () => {
    expect(localePath("en")).toBe("/en");
    expect(localePath("si", "/")).toBe("/si");
  });

  it("prefixes a sub-path", () => {
    expect(localePath("ta", "/guides")).toBe("/ta/guides");
    expect(localePath("si", "/guides/aer-explained")).toBe("/si/guides/aer-explained");
  });

  it("tolerates a path without its leading slash", () => {
    expect(localePath("en", "guides")).toBe("/en/guides");
  });
});

describe("stripLocale", () => {
  it("removes a leading locale segment", () => {
    expect(stripLocale("/si/guides")).toBe("/guides");
    expect(stripLocale("/en")).toBe("/");
    expect(stripLocale("/ta/")).toBe("/");
  });

  it("leaves a path that carries no locale alone", () => {
    expect(stripLocale("/account")).toBe("/account");
    expect(stripLocale("/sign-in")).toBe("/sign-in");
    expect(stripLocale("/")).toBe("/");
  });

  it("does not mistake a guide slug for a locale", () => {
    expect(stripLocale("/guides/entry")).toBe("/guides/entry");
  });
});

describe("swapLocale", () => {
  it("keeps the page and changes the language", () => {
    expect(swapLocale("/si/guides/aer-explained", "ta")).toBe("/ta/guides/aer-explained");
    expect(swapLocale("/en", "si")).toBe("/si");
  });

  it("adds a locale to a path that had none", () => {
    expect(swapLocale("/account", "si")).toBe("/si/account");
  });
});

describe("alternatesFor", () => {
  it("names the page's own canonical and every language", () => {
    expect(alternatesFor("si", "/guides")).toEqual({
      canonical: "/si/guides",
      languages: {
        en: "/en/guides",
        si: "/si/guides",
        ta: "/ta/guides",
        "x-default": "/en/guides",
      },
    });
  });

  it("falls back to English for x-default on the home page", () => {
    expect(alternatesFor("ta").languages["x-default"]).toBe("/en");
  });
});
