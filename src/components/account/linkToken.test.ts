import { describe, expect, it } from "vitest";
import { parseHashToken } from "./linkToken";

describe("parseHashToken", () => {
  it("reads the token from a fragment", () => {
    expect(parseHashToken("#token=abc.def")).toBe("abc.def");
  });

  it("reads the token when the fragment carries other parameters", () => {
    expect(parseHashToken("#x=1&token=abc.def")).toBe("abc.def");
  });

  it("decodes percent-encoded tokens", () => {
    expect(parseHashToken("#token=a%2Bb")).toBe("a+b");
  });

  it("returns undefined for an empty, missing or malformed fragment", () => {
    expect(parseHashToken("")).toBeUndefined();
    expect(parseHashToken("#")).toBeUndefined();
    expect(parseHashToken("#token=")).toBeUndefined();
    expect(parseHashToken("#other=1")).toBeUndefined();
    expect(parseHashToken("?token=abc")).toBeUndefined();
  });

  it("rejects an absurdly long token rather than passing it on", () => {
    expect(parseHashToken(`#token=${"x".repeat(2049)}`)).toBeUndefined();
    expect(parseHashToken(`#token=${"x".repeat(2048)}`)).toHaveLength(2048);
  });
});
