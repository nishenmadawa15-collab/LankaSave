// Server-only email sending (verification and password-reset mail).
//
// EMAIL_TRANSPORT=console prints messages to the server console (development);
// EMAIL_TRANSPORT=smtp sends through SMTP_HOST / SMTP_PORT / SMTP_USER /
// SMTP_PASSWORD (TLS from the first byte when the port is 465, STARTTLS
// otherwise). Unset: console outside production. Production is always smtp —
// console there would print live one-time links into the server log.
import nodemailer, { type Transporter } from "nodemailer";

export type EmailLocale = "en" | "si" | "ta";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export function normalizeEmailLocale(value: unknown): EmailLocale {
  return value === "si" || value === "ta" ? value : "en";
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------------------------------------------------------------------------
// Transport

function transportMode(): "console" | "smtp" {
  // console mode prints live verification and reset links to the server log, so
  // production always uses SMTP — even if the hosting panel sets the variable to
  // "console" by mistake.
  if (process.env.NODE_ENV === "production") return "smtp";
  const configured = process.env.EMAIL_TRANSPORT;
  if (configured === "console" || configured === "smtp") return configured;
  return "console";
}

const isTestRun = () => process.env.VITEST === "true" || process.env.NODE_ENV === "test";

// Test hook: console-mode messages sent during a test run are kept here so
// tests can read the verification / reset links.
const captured: EmailMessage[] = [];
const CAPTURE_MAX = 50;

export function getCapturedEmails(): readonly EmailMessage[] {
  return captured;
}

export function getLastEmailTo(to: string): EmailMessage | undefined {
  const wanted = to.toLowerCase();
  for (let i = captured.length - 1; i >= 0; i--) {
    if (captured[i].to.toLowerCase() === wanted) return captured[i];
  }
  return undefined;
}

export function clearCapturedEmails(): void {
  captured.length = 0;
}

let smtpTransport: Transporter | undefined;

function getSmtpTransport(): Transporter {
  if (smtpTransport) return smtpTransport;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  if (!host || !Number.isInteger(port)) throw new Error("SMTP_HOST / SMTP_PORT are not configured");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  smtpTransport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return smtpTransport;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (transportMode() === "console") {
    if (isTestRun()) {
      captured.push(message);
      if (captured.length > CAPTURE_MAX) captured.shift();
      return;
    }
    console.info(
      `\n[email:console] To: ${message.to}\n[email:console] Subject: ${message.subject}\n${message.text}\n`,
    );
    return;
  }
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not configured");
  await getSmtpTransport().sendMail({
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}

// ---------------------------------------------------------------------------
// Templates

interface TemplateStrings {
  subject: string;
  greeting: (name: string) => string;
  greetingNoName: string;
  intro: string;
  button: string;
  fallback: string;
  expiry: string;
  ignore: string;
}

const signature: Record<EmailLocale, string> = {
  en: "— LankaSave",
  si: "— LankaSave",
  ta: "— LankaSave",
};

const verifyStrings: Record<EmailLocale, TemplateStrings> = {
  en: {
    subject: "Confirm your LankaSave email",
    greeting: (name) => `Hi ${name},`,
    greetingNoName: "Hi,",
    intro: "Confirm your email address to finish creating your LankaSave account.",
    button: "Confirm email address",
    fallback: "If the button doesn't work, copy this link into your browser:",
    expiry: "This link expires in 1 hour.",
    ignore: "If you didn't create a LankaSave account, you can ignore this email.",
  },
  si: {
    subject: "ඔබගේ LankaSave ඊමේල් ලිපිනය තහවුරු කරන්න",
    greeting: (name) => `ආයුබෝවන් ${name},`,
    greetingNoName: "ආයුබෝවන්,",
    intro: "ඔබගේ LankaSave ගිණුම සෑදීම අවසන් කිරීමට ඔබගේ ඊමේල් ලිපිනය තහවුරු කරන්න.",
    button: "ඊමේල් ලිපිනය තහවුරු කරන්න",
    fallback: "බොත්තම ක්‍රියා නොකරන්නේ නම්, මෙම සබැඳිය ඔබගේ බ්‍රවුසරයට පිටපත් කරන්න:",
    expiry: "මෙම සබැඳිය පැය 1කින් කල් ඉකුත් වේ.",
    ignore: "ඔබ LankaSave ගිණුමක් සෑදුවේ නැත්නම්, මෙම ඊමේල් පණිවිඩය නොසලකා හරින්න.",
  },
  ta: {
    subject: "உங்கள் LankaSave மின்னஞ்சலை உறுதிப்படுத்துங்கள்",
    greeting: (name) => `வணக்கம் ${name},`,
    greetingNoName: "வணக்கம்,",
    intro: "உங்கள் LankaSave கணக்கை உருவாக்குவதை முடிக்க, உங்கள் மின்னஞ்சல் முகவரியை உறுதிப்படுத்துங்கள்.",
    button: "மின்னஞ்சலை உறுதிப்படுத்து",
    fallback: "பொத்தான் வேலை செய்யவில்லை என்றால், இந்த இணைப்பை உங்கள் உலாவியில் நகலெடுத்து ஒட்டவும்:",
    expiry: "இந்த இணைப்பு 1 மணி நேரத்தில் காலாவதியாகும்.",
    ignore: "நீங்கள் LankaSave கணக்கை உருவாக்கவில்லை என்றால், இந்த மின்னஞ்சலைப் புறக்கணிக்கவும்.",
  },
};

const resetStrings: Record<EmailLocale, TemplateStrings> = {
  en: {
    subject: "Reset your LankaSave password",
    greeting: (name) => `Hi ${name},`,
    greetingNoName: "Hi,",
    intro: "We received a request to reset the password for your LankaSave account.",
    button: "Choose a new password",
    fallback: "If the button doesn't work, copy this link into your browser:",
    expiry: "This link expires in 1 hour and can be used once.",
    ignore: "If you didn't ask for this, you can ignore this email — your password won't change.",
  },
  si: {
    subject: "ඔබගේ LankaSave මුරපදය යළි සකසන්න",
    greeting: (name) => `ආයුබෝවන් ${name},`,
    greetingNoName: "ආයුබෝවන්,",
    intro: "ඔබගේ LankaSave ගිණුමේ මුරපදය යළි සැකසීමට ඉල්ලීමක් අපට ලැබුණි.",
    button: "නව මුරපදයක් තෝරන්න",
    fallback: "බොත්තම ක්‍රියා නොකරන්නේ නම්, මෙම සබැඳිය ඔබගේ බ්‍රවුසරයට පිටපත් කරන්න:",
    expiry: "මෙම සබැඳිය පැය 1කින් කල් ඉකුත් වන අතර එක් වරක් පමණක් භාවිත කළ හැක.",
    ignore: "ඔබ මෙය ඉල්ලුවේ නැත්නම්, මෙම ඊමේල් පණිවිඩය නොසලකා හරින්න — ඔබගේ මුරපදය වෙනස් නොවේ.",
  },
  ta: {
    subject: "உங்கள் LankaSave கடவுச்சொல்லை மீட்டமைக்கவும்",
    greeting: (name) => `வணக்கம் ${name},`,
    greetingNoName: "வணக்கம்,",
    intro: "உங்கள் LankaSave கணக்கின் கடவுச்சொல்லை மீட்டமைக்க ஒரு கோரிக்கை எங்களுக்குக் கிடைத்தது.",
    button: "புதிய கடவுச்சொல்லைத் தேர்ந்தெடு",
    fallback: "பொத்தான் வேலை செய்யவில்லை என்றால், இந்த இணைப்பை உங்கள் உலாவியில் நகலெடுத்து ஒட்டவும்:",
    expiry: "இந்த இணைப்பு 1 மணி நேரத்தில் காலாவதியாகும், ஒரு முறை மட்டுமே பயன்படுத்த முடியும்.",
    ignore: "நீங்கள் இதைக் கோரவில்லை என்றால், இந்த மின்னஞ்சலைப் புறக்கணிக்கவும் — உங்கள் கடவுச்சொல் மாறாது.",
  },
};

/** Display name safe to put in an email: one line, no control chars, max 50 chars. */
function cleanName(name: unknown): string {
  if (typeof name !== "string") return "";
  const oneLine = name.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return oneLine.length > 50 ? `${oneLine.slice(0, 49)}…` : oneLine;
}

function render(strings: TemplateStrings, locale: EmailLocale, name: unknown, url: string) {
  const displayName = cleanName(name);
  const greeting = displayName ? strings.greeting(displayName) : strings.greetingNoName;
  const text = [
    greeting,
    "",
    strings.intro,
    "",
    url,
    "",
    strings.expiry,
    strings.ignore,
    "",
    signature[locale],
  ].join("\n");

  const greetingHtml = displayName
    ? escapeHtml(strings.greeting("\u0000")).replace("\u0000", `<strong>${escapeHtml(displayName)}</strong>`)
    : escapeHtml(strings.greetingNoName);
  const href = escapeHtml(url);
  const p = 'style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#1f2937"';
  const small = 'style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#4b5563"';
  const html = `<!doctype html>
<html lang="${locale}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(strings.subject)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3f4f6;font-family:-apple-system,'Segoe UI',Roboto,'Noto Sans Sinhala','Noto Sans Tamil',Arial,sans-serif">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px 24px">
<p style="margin:0 0 20px;font-size:18px;font-weight:700;color:#047857">LankaSave</p>
<p ${p}>${greetingHtml}</p>
<p ${p}>${escapeHtml(strings.intro)}</p>
<p style="margin:0 0 24px"><a href="${href}" style="display:inline-block;background:#047857;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:8px">${escapeHtml(strings.button)}</a></p>
<p ${small}>${escapeHtml(strings.fallback)}<br><a href="${href}" style="color:#047857;word-break:break-all">${href}</a></p>
<p ${small}>${escapeHtml(strings.expiry)}</p>
<p ${small}>${escapeHtml(strings.ignore)}</p>
</div>
</body>
</html>`;
  return { subject: strings.subject, text, html };
}

export interface TemplateInput {
  name?: string | null;
  url: string;
  locale?: unknown;
}

export function verificationEmail({ name, url, locale }: TemplateInput) {
  const l = normalizeEmailLocale(locale);
  return render(verifyStrings[l], l, name, url);
}

export function passwordResetEmail({ name, url, locale }: TemplateInput) {
  const l = normalizeEmailLocale(locale);
  return render(resetStrings[l], l, name, url);
}
