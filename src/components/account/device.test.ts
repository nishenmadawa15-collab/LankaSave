import { describe, expect, it } from "vitest";
import { deviceParts } from "./device";

describe("deviceParts", () => {
  it("names a Chrome on Android session", () => {
    expect(
      deviceParts(
        "Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36"
      )
    ).toEqual({ browser: "Chrome", system: "Android" });
  });

  it("names Safari on iPhone", () => {
    expect(
      deviceParts(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
      )
    ).toEqual({ browser: "Safari", system: "iPhone" });
  });

  it("prefers Edge over the Chrome and Safari tokens it also sends", () => {
    expect(
      deviceParts(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 Edg/129.0.0.0"
      )
    ).toEqual({ browser: "Edge", system: "Windows" });
  });

  it("recognises Samsung Internet and Firefox on their own tokens", () => {
    expect(
      deviceParts(
        "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36"
      ).browser
    ).toBe("Samsung Internet");
    expect(deviceParts("Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0")).toEqual({
      browser: "Firefox",
      system: "Linux",
    });
  });

  it("falls back to nothing it cannot recognise", () => {
    expect(deviceParts("curl/8.7.1")).toEqual({ browser: null, system: null });
    expect(deviceParts(null)).toEqual({ browser: null, system: null });
    expect(deviceParts("   ")).toEqual({ browser: null, system: null });
    // A system with no recognised browser still gives the device away.
    expect(deviceParts("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toEqual({
      browser: null,
      system: "Mac",
    });
  });
});
