import { describe, expect, it } from "vitest";
import { splitTemplate } from "./template";

describe("splitTemplate", () => {
  it("splits text and placeholders in order", () => {
    expect(splitTemplate("I agree to the {terms} and the {privacy}.")).toEqual([
      { text: "I agree to the " },
      { key: "terms" },
      { text: " and the " },
      { key: "privacy" },
      { text: "." },
    ]);
  });

  it("handles leading/trailing placeholders and plain text", () => {
    expect(splitTemplate("{a}{b}")).toEqual([{ key: "a" }, { key: "b" }]);
    expect(splitTemplate("plain")).toEqual([{ text: "plain" }]);
    expect(splitTemplate("")).toEqual([]);
  });
});
