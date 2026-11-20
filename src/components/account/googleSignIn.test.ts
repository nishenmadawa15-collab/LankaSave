import { describe, expect, it } from "vitest";
import { googleConfigured } from "./googleSignIn";

describe("googleConfigured", () => {
  it("is off until both credentials are set", () => {
    expect(googleConfigured({})).toBe(false);
    expect(googleConfigured({ GOOGLE_CLIENT_ID: "id.apps.googleusercontent.com" })).toBe(false);
    expect(googleConfigured({ GOOGLE_CLIENT_SECRET: "secret" })).toBe(false);
  });

  it("is on with both credentials", () => {
    expect(googleConfigured({ GOOGLE_CLIENT_ID: "id.apps.googleusercontent.com", GOOGLE_CLIENT_SECRET: "secret" })).toBe(
      true
    );
  });

  it("treats blank values as unset", () => {
    expect(googleConfigured({ GOOGLE_CLIENT_ID: "   ", GOOGLE_CLIENT_SECRET: "secret" })).toBe(false);
    expect(googleConfigured({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "" })).toBe(false);
  });
});
