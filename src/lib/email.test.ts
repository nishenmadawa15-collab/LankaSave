import { afterEach, describe, expect, it } from "vitest";
import {
  clearCapturedEmails,
  escapeHtml,
  getLastEmailTo,
  normalizeEmailLocale,
  passwordResetEmail,
  sendEmail,
  verificationEmail,
} from "./email";

const URL_WITH_QUERY = "https://lankasave.lk/verify-email?token=abc.def&x=1";

describe("escapeHtml", () => {
  it("escapes the five HTML-significant characters", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});

describe("email templates", () => {
  it("escapes user-controlled names in HTML", () => {
    const email = verificationEmail({ name: `<img src=x onerror="alert(1)">`, url: URL_WITH_QUERY, locale: "en" });
    expect(email.html).not.toContain("<img");
    expect(email.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(email.html).toContain('href="https://lankasave.lk/verify-email?token=abc.def&amp;x=1"');
    expect(email.text).toContain(URL_WITH_QUERY);
  });

  it("escapes a hostile URL", () => {
    const email = passwordResetEmail({ name: "A", url: `https://x.lk/"><script>alert(1)</script>`, locale: "en" });
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&quot;&gt;&lt;script&gt;");
  });

  it("collapses control characters and truncates long names", () => {
    const email = verificationEmail({ name: `Line1\r\nBcc: evil@example.com${"x".repeat(100)}`, url: URL_WITH_QUERY });
    const firstLine = email.text.split("\n")[0];
    expect(firstLine).not.toMatch(/\r/);
    expect(firstLine.length).toBeLessThan(70);
  });

  it("falls back to a greeting without a name", () => {
    expect(verificationEmail({ name: "", url: URL_WITH_QUERY }).text.startsWith("Hi,")).toBe(true);
    expect(verificationEmail({ name: null, url: URL_WITH_QUERY, locale: "ta" }).text.startsWith("வணக்கம்,")).toBe(true);
  });

  it.each([
    ["en", "Confirm your LankaSave email", "Reset your LankaSave password", "Hi Nimal,"],
    ["si", "ඔබගේ LankaSave ඊමේල් ලිපිනය තහවුරු කරන්න", "ඔබගේ LankaSave මුරපදය යළි සකසන්න", "ආයුබෝවන් Nimal,"],
    ["ta", "உங்கள் LankaSave மின்னஞ்சலை உறுதிப்படுத்துங்கள்", "உங்கள் LankaSave கடவுச்சொல்லை மீட்டமைக்கவும்", "வணக்கம் Nimal,"],
  ])("renders %s templates", (locale, verifySubject, resetSubject, greeting) => {
    const verify = verificationEmail({ name: "Nimal", url: URL_WITH_QUERY, locale });
    const reset = passwordResetEmail({ name: "Nimal", url: URL_WITH_QUERY, locale });
    expect(verify.subject).toBe(verifySubject);
    expect(reset.subject).toBe(resetSubject);
    expect(verify.text.startsWith(greeting)).toBe(true);
    expect(reset.text.startsWith(greeting)).toBe(true);
    expect(verify.html).toContain(`<html lang="${locale}">`);
    expect(verify.html).toContain("<strong>Nimal</strong>");
    for (const email of [verify, reset]) {
      expect(email.text).toContain(URL_WITH_QUERY);
      // No external images or other hosts.
      expect(email.html).not.toMatch(/<img|https?:\/\/(?!lankasave\.lk)/);
    }
  });

  it("defaults unknown locales to English", () => {
    expect(normalizeEmailLocale("fr")).toBe("en");
    expect(normalizeEmailLocale(undefined)).toBe("en");
    expect(normalizeEmailLocale({})).toBe("en");
    expect(verificationEmail({ name: "A", url: URL_WITH_QUERY, locale: "xx" }).subject).toBe(
      "Confirm your LankaSave email",
    );
  });
});

describe("sendEmail (console transport)", () => {
  afterEach(() => clearCapturedEmails());

  it("captures messages during tests", async () => {
    const previous = process.env.EMAIL_TRANSPORT;
    process.env.EMAIL_TRANSPORT = "console";
    try {
      await sendEmail({ to: "Someone@Example.com", subject: "S", text: "T", html: "<p>H</p>" });
      expect(getLastEmailTo("someone@example.com")?.subject).toBe("S");
    } finally {
      if (previous === undefined) delete process.env.EMAIL_TRANSPORT;
      else process.env.EMAIL_TRANSPORT = previous;
    }
  });
});
