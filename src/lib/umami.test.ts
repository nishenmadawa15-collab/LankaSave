import { describe, expect, it } from "vitest";
import { resolveUmami, umamiScriptOrigin } from "./umami";

const SRC = "https://stats.lankasave.lk/script.js";
const ID = "0f9f2c1e-2e2a-4f3a-9d4b-6f1b8c7a5d10";

describe("resolveUmami", () => {
  it("is off until both variables are set", () => {
    expect(resolveUmami(undefined, undefined)).toBeNull();
    expect(resolveUmami(SRC, undefined)).toBeNull();
    expect(resolveUmami(undefined, ID)).toBeNull();
  });

  it("treats blank values as unset", () => {
    expect(resolveUmami("   ", ID)).toBeNull();
    expect(resolveUmami(SRC, "")).toBeNull();
    expect(resolveUmami("\n", "\t")).toBeNull();
  });

  it("is on with both, and trims them", () => {
    expect(resolveUmami(` ${SRC} `, ` ${ID} `)).toEqual({
      src: SRC,
      websiteId: ID,
      origin: "https://stats.lankasave.lk",
    });
  });

  it("stays off when no origin can be derived, rather than shipping a tag the CSP would block", () => {
    expect(resolveUmami("/script.js", ID)).toBeNull();
    expect(resolveUmami("stats.lankasave.lk/script.js", ID)).toBeNull();
  });
});

describe("umamiScriptOrigin", () => {
  it("drops the path, query and hash", () => {
    expect(umamiScriptOrigin(SRC)).toBe("https://stats.lankasave.lk");
    expect(umamiScriptOrigin("https://stats.lankasave.lk/u/script.js?v=2#x")).toBe("https://stats.lankasave.lk");
  });

  it("keeps a non-default port, which the CSP needs as part of the origin", () => {
    expect(umamiScriptOrigin("http://localhost:3000/script.js")).toBe("http://localhost:3000");
  });

  it("rejects blank, relative and non-http values", () => {
    expect(umamiScriptOrigin(undefined)).toBeNull();
    expect(umamiScriptOrigin("  ")).toBeNull();
    expect(umamiScriptOrigin("/script.js")).toBeNull();
    expect(umamiScriptOrigin("javascript:alert(1)")).toBeNull();
    expect(umamiScriptOrigin("data:text/javascript,0")).toBeNull();
  });
});
