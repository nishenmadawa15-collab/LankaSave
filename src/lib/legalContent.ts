// Privacy policy, terms of use, the 404 page and footer legal links — in English,
// Sinhala and Tamil. Owned by the publishing workstream (kept out of dictionary.ts).
//
// STATUS: DRAFT. Written to describe how LankaSave actually works (see
// docs/LAUNCH-PLAN.md), but NOT legal advice and NOT yet reviewed. Before launch:
//   1. A person qualified in Sri Lankan law (PDPA No. 9 of 2022) must review it.
//   2. Native speakers must review the Sinhala and Tamil text.
//   3. Every [[placeholder]] must be filled in (operator name, address, contact
//      email, hosting/email providers, backup and log retention, court).
// Text inside [[double brackets]] is rendered as a highlighted placeholder.
//
// When behaviour changes (new data fields, analytics, a new processor…), update all
// three languages and LEGAL_LAST_UPDATED / lastUpdatedDate together.

import type { Locale } from "./i18n/locale";
import { UMAMI } from "./umami";

/** ISO date of the current version (used in the sitemap). */
export const LEGAL_LAST_UPDATED = "2026-12-25";

/** A paragraph, or a bulleted list. */
export type LegalBlock = string | { list: string[] };

export interface LegalSection {
  id: string;
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  title: string;
  summary: string;
  /** "In short" bullet points shown above the full text. */
  highlights: string[];
  sections: LegalSection[];
}

export interface LegalUi {
  legalHeading: string;
  privacyLink: string;
  disclaimerLink: string;
  termsLink: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  inShort: string;
  onThisPage: string;
  draftNotice: string;
  /** Shown on translated (si/ta) legal pages only. */
  translationNote: string | null;
  placeholderNote: string;
  alsoRead: string;
  backHome: string;
  /**
   * The anti-scam promise, in one sentence. It lives here, in the small set of
   * strings every page already carries, because it has to appear in the footer
   * of every page — a promise only the disclaimer page makes is one the reader
   * of a cloned site never sees. The disclaimer page's own highlight reads this
   * same string, so the two cannot drift apart.
   */
  promise: string;
  notFound: {
    eyebrow: string;
    title: string;
    body: string;
    home: string;
    calculator: string;
    guides: string;
  };
}

/** Matches [[placeholder]] markers. */
export const PLACEHOLDER_PATTERN = /\[\[([^\]]+)\]\]/g;

/** Split text into plain and placeholder parts, for highlighted rendering. */
export function splitPlaceholders(text: string): { text: string; placeholder: boolean }[] {
  const parts: { text: string; placeholder: boolean }[] = [];
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), placeholder: false });
    parts.push({ text: `[${match[1]}]`, placeholder: true });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), placeholder: false });
  return parts;
}

// ---------------------------------------------------------------------------
// UI strings
// ---------------------------------------------------------------------------

export const legalUi: Record<Locale, LegalUi> = {
  en: {
    legalHeading: "Legal",
    privacyLink: "Privacy policy",
    disclaimerLink: "Financial disclaimer",
    termsLink: "Terms of use",
    lastUpdatedLabel: "Last updated",
    lastUpdatedDate: "25 December 2026",
    inShort: "In short",
    onThisPage: "On this page",
    draftNotice: "Draft — to be reviewed by a qualified legal professional before launch.",
    translationNote: null,
    placeholderNote: "Highlighted text in [brackets] is a placeholder that will be completed before launch.",
    alsoRead: "Also read",
    backHome: "Back to home",
    promise:
      "LankaSave never asks you for money, for your NIC or bank details, or for a password — and never contacts you first.",
    notFound: {
      eyebrow: "Error 404",
      title: "We couldn't find that page",
      body: "The link may be old or mistyped. Nothing you saved has been affected — try one of these instead:",
      home: "Go to the home page",
      calculator: "Open the calculator",
      guides: "Browse learning guides",
    },
  },
  si: {
    legalHeading: "නීතිමය",
    privacyLink: "රහස්‍යතා ප්‍රතිපත්තිය",
    disclaimerLink: "මූල්‍ය වගකීම් ප්‍රතික්ෂේපය",
    termsLink: "භාවිත නියම",
    lastUpdatedLabel: "අවසන් වරට යාවත්කාලීන කළේ",
    lastUpdatedDate: "2026 දෙසැම්බර් 25",
    inShort: "කෙටියෙන්",
    onThisPage: "මෙම පිටුවේ",
    draftNotice: "කෙටුම්පතකි — දියත් කිරීමට පෙර සුදුසුකම් ලත් නීති වෘත්තිකයෙකු විසින් සමාලෝචනය කළ යුතුය.",
    translationNote:
      "මෙම පරිවර්තනය පහසුව සඳහා සපයා ඇති අතර, ස්වදේශීය කථිකයන් සහ නීති වෘත්තිකයෙකු විසින් සමාලෝචනය කිරීමට නියමිතය. ඉංග්‍රීසි අනුවාදය සහ මෙම අනුවාදය අතර වෙනසක් ඇත්නම්, ඉංග්‍රීසි අනුවාදය බලපවත්වයි.",
    placeholderNote: "[වරහන් තුළ] ඉස්මතු කර ඇති පෙළ, දියත් කිරීමට පෙර සම්පූර්ණ කෙරෙන තාවකාලික පෙළකි.",
    alsoRead: "මෙයද කියවන්න",
    backHome: "මුල් පිටුවට",
    promise:
      "LankaSave කිසිදා ඔබගෙන් මුදල්, ඔබේ ජා.හැ. අංකය හෝ බැංකු විස්තර, හෝ මුරපදයක් නොඉල්ලයි — සහ කිසිදා ඔබ හා පළමුව සම්බන්ධ නොවේ.",
    notFound: {
      eyebrow: "දෝෂය 404",
      title: "අපට එම පිටුව සොයා ගත නොහැකි විය",
      body: "සබැඳිය පැරණි හෝ වැරදියට ටයිප් කළ එකක් විය හැකිය. ඔබ සුරැකි කිසිවකට බලපෑමක් නැත — ඒ වෙනුවට මේවායින් එකක් උත්සාහ කරන්න:",
      home: "මුල් පිටුවට යන්න",
      calculator: "ගණකය විවෘත කරන්න",
      guides: "ඉගෙනුම් මාර්ගෝපදේශ බලන්න",
    },
  },
  ta: {
    legalHeading: "சட்டத் தகவல்",
    privacyLink: "தனியுரிமைக் கொள்கை",
    disclaimerLink: "நிதி மறுப்பு அறிக்கை",
    termsLink: "பயன்பாட்டு விதிமுறைகள்",
    lastUpdatedLabel: "கடைசியாகப் புதுப்பிக்கப்பட்டது",
    lastUpdatedDate: "25 டிசம்பர் 2026",
    inShort: "சுருக்கமாக",
    onThisPage: "இந்தப் பக்கத்தில்",
    draftNotice: "வரைவு — வெளியீட்டுக்கு முன் தகுதிவாய்ந்த சட்ட நிபுணர் ஒருவரால் மதிப்பாய்வு செய்யப்பட வேண்டும்.",
    translationNote:
      "இந்த மொழிபெயர்ப்பு வசதிக்காக வழங்கப்படுகிறது; தாய்மொழியாளர்களாலும் சட்ட நிபுணராலும் மதிப்பாய்வு செய்யப்பட வேண்டியுள்ளது. ஆங்கிலப் பதிப்புக்கும் இதற்கும் இடையே வேறுபாடு இருந்தால், ஆங்கிலப் பதிப்பே மேலோங்கும்.",
    placeholderNote: "[அடைப்புக்குறிக்குள்] முன்னிலைப்படுத்தப்பட்ட உரை, வெளியீட்டுக்கு முன் நிரப்பப்படும் இடநிரப்பி ஆகும்.",
    alsoRead: "இதையும் படியுங்கள்",
    backHome: "முகப்புக்குத் திரும்பு",
    promise:
      "LankaSave ஒருபோதும் உங்களிடம் பணம், உங்கள் தே.அ.அ. இலக்கம் அல்லது வங்கி விவரங்கள், கடவுச்சொல் கேட்பதில்லை — முதலில் உங்களைத் தொடர்பு கொள்வதும் இல்லை.",
    notFound: {
      eyebrow: "பிழை 404",
      title: "அந்தப் பக்கத்தைக் கண்டுபிடிக்க முடியவில்லை",
      body: "இணைப்பு பழையதாகவோ தவறாகத் தட்டச்சு செய்யப்பட்டதாகவோ இருக்கலாம். நீங்கள் சேமித்த எதுவும் பாதிக்கப்படவில்லை — இவற்றில் ஒன்றை முயற்சிக்கவும்:",
      home: "முகப்புப் பக்கத்திற்குச் செல்",
      calculator: "கணிப்பானைத் திறக்கவும்",
      guides: "கற்றல் வழிகாட்டிகளைப் பார்க்கவும்",
    },
  },
};

/** The draft notice in all three languages, shown together at the top of each legal page. */
export const draftNotices: { locale: Locale; text: string }[] = (["en", "si", "ta"] as const).map((locale) => ({
  locale,
  text: legalUi[locale].draftNotice,
}));

// ---------------------------------------------------------------------------
// Privacy policy
// ---------------------------------------------------------------------------

// Decided 2026-11-18, so no longer a [[placeholder]]: the one address, shared
// with ./infoContent.ts and with the emails the site sends. The operator's
// legal name and registered address below are still open — they need the
// business registration, not a decision.
const EN_CONTACT = "hello@lankasave.lk";
const EN_OPERATOR = "[[operator's legal name — to be added before launch]]";
const EN_ADDRESS = "[[registered address — to be added before launch]]";

const SI_CONTACT = "hello@lankasave.lk";
const SI_OPERATOR = "[[ක්‍රියාකරුගේ නීතිමය නාමය — දියත් කිරීමට පෙර එක් කෙරේ]]";
const SI_ADDRESS = "[[ලියාපදිංචි ලිපිනය — දියත් කිරීමට පෙර එක් කෙරේ]]";

const TA_CONTACT = "hello@lankasave.lk";
const TA_OPERATOR = "[[இயக்குநரின் சட்டப்பூர்வ பெயர் — வெளியீட்டுக்கு முன் சேர்க்கப்படும்]]";
const TA_ADDRESS = "[[பதிவு செய்யப்பட்ட முகவரி — வெளியீட்டுக்கு முன் சேர்க்கப்படும்]]";

/**
 * The privacy policy as it should read for THIS deployment.
 *
 * The "Visitor statistics" section describes Umami, which only runs when
 * NEXT_PUBLIC_UMAMI_SRC and NEXT_PUBLIC_UMAMI_WEBSITE_ID are set (see
 * src/lib/umami.ts). A policy that describes analytics the site is not running
 * is as wrong as one that hides analytics it is — so the section is dropped
 * when the tracker is off. Everything else in the document is true either way.
 */
export function privacyDocument(locale: Locale): LegalDocument {
  const doc = privacyContent[locale];
  if (UMAMI) return doc;
  return { ...doc, sections: doc.sections.filter((section) => section.id !== "analytics") };
}

export const privacyContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Privacy policy",
    summary:
      "What LankaSave collects, why, how long we keep it and how you stay in control — written for the way the site actually works.",
    highlights: [
      "You can use the calculator and guides without an account. What you type stays in your browser unless you choose to save a plan to an account.",
      "If you create an account, we store your name, email address, a hashed (unreadable) password, your preferred language and the plans you save.",
      "No advertising and no third-party tracking scripts, and nothing we count about visits sets a cookie or leaves our own server — and we never sell or rent your personal data.",
      "You can download your data, and delete your plans or your whole account, from the account page at any time.",
    ],
    sections: [
      {
        id: "who-we-are",
        heading: "Who we are",
        blocks: [
          `LankaSave is a Sri Lanka-focused savings-goal planner. It is operated by ${EN_OPERATOR}, ${EN_ADDRESS} (“LankaSave”, “we”, “us”).`,
          `For the purposes of Sri Lanka's Personal Data Protection Act No. 9 of 2022 (“PDPA”), we are the controller of the personal data described in this policy. You can contact us at ${EN_CONTACT}.`,
        ],
      },
      {
        id: "without-an-account",
        heading: "Using LankaSave without an account",
        blocks: [
          "The calculator works entirely in your browser. The income, expenses, goal and other figures you type are processed on your device and are not sent to our servers unless you sign in and choose to save a plan.",
          "We store a few items only on your own device, in your browser's local storage:",
          {
            list: [
              "your language choice (English, Sinhala or Tamil);",
              "your light or dark theme choice;",
              "your calculator draft — only if you turn on “Save my progress in this browser”. Turning it off removes the draft;",
              "the figures on the My money page — only if you choose “Keep this on this device”. “Erase from this device” on that page removes them;",
              "when you open a saved plan from your account, its inputs are handed to the calculator through the browser's session storage and removed straight after.",
            ],
          },
          "This information never leaves your device. You can clear it at any time in your browser settings. On a shared device, don't save a draft — or clear it after use.",
        ],
      },
      {
        id: "account-data",
        heading: "Information we collect when you create an account",
        blocks: [
          {
            list: [
              "Account details: your name, email address, whether your email is verified, and your preferred language for emails.",
              "Your password — stored only as a one-way hash. We cannot read your password.",
              "Saved plans: the name you give each plan and its calculator inputs — goal amount, starting balance, monthly income, monthly expenses, debt repayments, safety buffer, time frame, monthly contribution and the return assumption you chose.",
              "Sign-in sessions: a session record with its expiry time, and the IP address and browser type (user agent) used to sign in, so we can keep your account secure.",
              "Security records: short-lived email verification and password reset tokens, and short-lived counters of sign-in attempts used to block password guessing.",
            ],
          },
          "We do not ask for your National Identity Card (NIC) number, bank account details, bank passwords or card numbers. Please do not enter them anywhere on LankaSave.",
          "Our hosting provider may also keep standard technical server logs (such as IP address, time and the page requested) to run and protect the service.",
        ],
      },
      {
        id: "cookies",
        heading: "Cookies",
        blocks: [
          "When you sign in, we set a session cookie so that you stay signed in. It is strictly necessary for accounts to work, is marked Secure and HttpOnly (page scripts cannot read it), and expires after at most 30 days or when you sign out.",
          "We set no advertising, analytics, social-media or other tracking cookies, and we load no third-party tracking scripts. Anything we count about visits works without cookies.",
        ],
      },
      // Describes the tracker wired up in src/lib/umami.ts, which loads only
      // when NEXT_PUBLIC_UMAMI_SRC and NEXT_PUBLIC_UMAMI_WEBSITE_ID are both
      // set at build time. If the decision goes the other way and Umami is
      // never installed, delete this section in all three languages.
      {
        id: "analytics",
        heading: "Visitor statistics",
        blocks: [
          "To know how many people use LankaSave and which pages and languages they actually need, we run our own copy of Umami — an open-source analytics tool — on our own server, on a subdomain of this site. There is no Google Analytics, no advertising network and no third-party analytics account: these counts stay with us and are never shared.",
          "It sets no cookies and does not try to identify you. A page view records the address of the page, the page or search engine that linked you to it, your screen size, your browser and operating system, and the country your connection comes from. The country is worked out from your IP address as the visit happens; the IP address itself is not stored. To tell one visit from another without naming anyone, Umami keeps a one-way hash of your IP address and browser type mixed with a secret value it replaces regularly — not the address itself.",
          "None of this is linked to your account, your saved plans or the figures you type into the calculator. We read it only as totals — visitors per day, which guides get read, which language is chosen, which browsers we still have to support — and there is no profile of you anywhere in it.",
        ],
      },
      {
        id: "how-we-use",
        heading: "How we use your information",
        blocks: [
          {
            list: [
              "to create and run your account and sign you in;",
              "to save, show, rename and delete your plans when you ask;",
              "to send service emails — email verification, password reset and important security or policy notices (we do not send marketing emails);",
              "to protect LankaSave and its users — for example by limiting sign-in attempts and investigating abuse;",
              "to meet our legal obligations.",
            ],
          },
          "We do not use your financial figures for advertising, profiling, credit decisions or any automated decision that affects you, and we do not share them with banks or product providers.",
        ],
      },
      {
        id: "legal-basis",
        heading: "Legal basis and consent",
        blocks: [
          "Under the PDPA we process personal data only on a lawful basis:",
          {
            list: [
              "Consent — you choose to create an account and to save each plan. You can withdraw consent at any time by deleting plans or your account.",
              "Providing the service you asked for — we need your email address and password to run your account.",
              "Legal obligations and legitimate security needs — for example keeping sign-in security records.",
            ],
          },
          "Withdrawing consent does not affect processing that took place before you withdrew it.",
        ],
      },
      {
        id: "sharing",
        heading: "Who we share it with",
        blocks: [
          "We do not sell, rent or trade your personal data. We share it only with service providers who process it on our behalf and under our instructions:",
          {
            list: [
              "Hosting provider — [[name and server location — to be added before launch]] — runs the website and database.",
              "Email delivery provider — [[name — to be added before launch]] — sends verification, password reset and service emails.",
            ],
          },
          "If a provider processes data outside Sri Lanka, we will transfer it only as the PDPA permits and with appropriate safeguards. We may also disclose information where the law requires it, for example to comply with a valid court order.",
        ],
      },
      {
        id: "retention",
        heading: "How long we keep it",
        blocks: [
          {
            list: [
              "Account details and saved plans: while your account exists. A plan you delete is removed straight away.",
              "Sign-in sessions: until you sign out or they expire (at most 30 days).",
              "Verification and password reset links: until used or expired (they are short-lived).",
              "Sign-in attempt counters: a short period, for security only.",
              "When you delete your account, your account details, sessions and saved plans are deleted from our live database straight away. Copies in backups are overwritten within [[backup retention period — to be added before launch]].",
              "Hosting server logs: [[retention period — to be confirmed with the hosting provider]].",
            ],
          },
        ],
      },
      {
        id: "your-rights",
        heading: "Your rights",
        blocks: [
          "Subject to the PDPA, you have the right to:",
          {
            list: [
              "access your personal data and get a copy — use the download (export) option on the account page to get your profile and saved plans as a file;",
              "correct inaccurate data — edit your name and plans in your account, or contact us;",
              "delete your data — delete individual plans, or delete your whole account (you will be asked for your password);",
              "withdraw consent and object to processing;",
              "ask us to review any decision about your data, and complain to the Data Protection Authority of Sri Lanka if you are not satisfied with our answer.",
            ],
          },
          `For anything you can't do yourself in your account, email ${EN_CONTACT}. We may need to confirm your identity before acting, and we will reply within the time the PDPA requires.`,
        ],
      },
      {
        id: "security",
        heading: "Security",
        blocks: [
          "We use HTTPS for all traffic, hash passwords, keep session cookies Secure and HttpOnly, limit repeated sign-in and reset attempts, require email verification and restrict access to the database. Plans are only ever shown to the account that saved them.",
          `No online service can be guaranteed 100% secure. Use a strong password you don't use anywhere else, and sign out on shared devices. If you find a security problem, please report it to ${EN_CONTACT}. If a breach affects your personal data, we will notify you and the authorities as the law requires.`,
        ],
      },
      {
        id: "children",
        heading: "Children",
        blocks: [
          "LankaSave accounts are meant for adults (18 or over). Young people can use the calculator and guides without an account. If you believe a child has created an account without a parent's or guardian's consent, contact us and we will delete it.",
        ],
      },
      {
        id: "changes",
        heading: "Changes to this policy",
        blocks: [
          "We will update this policy when the site or the law changes. The date at the top shows the latest version. For significant changes, we will tell account holders by email or with a notice on the site before the change takes effect.",
        ],
      },
      {
        id: "contact",
        heading: "Contact",
        blocks: [`Questions, requests or complaints: ${EN_CONTACT}. Postal address: ${EN_ADDRESS}.`],
      },
    ],
  },

  si: {
    title: "රහස්‍යතා ප්‍රතිපත්තිය",
    summary:
      "LankaSave එකතු කරන තොරතුරු, ඒ ඇයි, කොපමණ කලක් තබා ගන්නේද සහ ඔබට පාලනය රඳවා ගත හැකි ආකාරය — වෙබ් අඩවිය සැබවින්ම ක්‍රියා කරන ආකාරයට අනුව ලියා ඇත.",
    highlights: [
      "ගිණුමක් නොමැතිව ගණකය සහ මාර්ගෝපදේශ භාවිත කළ හැකිය. ඔබ ගිණුමකට සැලැස්මක් සුරැකීමට තෝරා නොගන්නේ නම්, ඔබ ඇතුළත් කරන දේ ඔබේ බ්‍රව්සරය තුළම පවතී.",
      "ඔබ ගිණුමක් සාදන්නේ නම්, අපි ඔබේ නම, විද්‍යුත් තැපැල් ලිපිනය, හැෂ් කළ (කියවිය නොහැකි) මුරපදය, ඔබ කැමති භාෂාව සහ ඔබ සුරකින සැලසුම් ගබඩා කරමු.",
      "දැන්වීම් නැත, තෙවන පාර්ශ්ව ලුහුබැඳීමේ ස්ක්‍රිප්ට් නැත. පැමිණීම් ගැන අපි ගණන් කරන කිසිවක් කුකී සකසන්නේද නැත, අපගේම සේවාදායකයෙන් පිටතට යන්නේද නැත — තවද අපි කිසි විටෙකත් ඔබේ පුද්ගලික දත්ත විකුණන්නේ හෝ කුලියට දෙන්නේ නැත.",
      "ගිණුම් පිටුවෙන් ඕනෑම වේලාවක ඔබේ දත්ත බාගත කර, ඔබේ සැලසුම් හෝ සම්පූර්ණ ගිණුම මකා දැමිය හැකිය.",
    ],
    sections: [
      {
        id: "who-we-are",
        heading: "අපි කවුද",
        blocks: [
          `LankaSave යනු ශ්‍රී ලංකාව කේන්ද්‍ර කරගත් ඉතිරිකිරීමේ ඉලක්ක සැලසුම් මෙවලමකි. එය ${SI_OPERATOR}, ${SI_ADDRESS} විසින් ක්‍රියාත්මක කරනු ලැබේ (“LankaSave”, “අපි”).`,
          `2022 අංක 9 දරන පුද්ගලික දත්ත ආරක්ෂණ පනතේ (“PDPA”) අරමුණු සඳහා, මෙම ප්‍රතිපත්තියේ විස්තර කර ඇති පුද්ගලික දත්තවල පාලකයා (controller) අපි වෙමු. ${SI_CONTACT} හරහා ඔබට අප හා සම්බන්ධ විය හැකිය.`,
        ],
      },
      {
        id: "without-an-account",
        heading: "ගිණුමක් නොමැතිව LankaSave භාවිත කිරීම",
        blocks: [
          "ගණකය සම්පූර්ණයෙන්ම ඔබේ බ්‍රව්සරය තුළ ක්‍රියා කරයි. ඔබ ඇතුළත් කරන ආදායම, වියදම්, ඉලක්කය සහ අනෙකුත් සංඛ්‍යා ඔබේ උපාංගයේම සකසනු ලබන අතර, ඔබ පුරනය වී (sign in) සැලැස්මක් සුරැකීමට තෝරා නොගන්නේ නම් ඒවා අපගේ සේවාදායක (servers) වෙත යවනු නොලැබේ.",
          "අපි අයිතම කිහිපයක් ඔබේම උපාංගයේ, බ්‍රව්සරයේ local storage තුළ පමණක් ගබඩා කරමු:",
          {
            list: [
              "ඔබේ භාෂා තේරීම (සිංහල, English හෝ தமிழ்);",
              "ඔබේ ආලෝක හෝ අඳුරු තේමා තේරීම;",
              "ඔබේ ගණක කෙටුම්පත — ඔබ “මෙම බ්‍රව්සරයේ මගේ ප්‍රගතිය සුරකින්න” සක්‍රිය කළහොත් පමණි. එය අක්‍රිය කළ විට කෙටුම්පත ඉවත් වේ;",
              "මගේ මුදල් පිටුවේ ගණන් — ඔබ “මේ උපාංගයේ සුරකින්න” තේරුවහොත් පමණි. එම පිටුවේ “මේ උපාංගයෙන් මකන්න” මඟින් ඒවා ඉවත් කළ හැක;",
              "ඔබේ ගිණුමෙන් සුරැකි සැලැස්මක් විවෘත කරන විට, එහි ආදාන බ්‍රව්සරයේ session storage හරහා ගණකයට ලබා දී වහාම ඉවත් කෙරේ.",
            ],
          },
          "මෙම තොරතුරු කිසි විටෙකත් ඔබේ උපාංගයෙන් පිටතට නොයයි. ඔබේ බ්‍රව්සර සැකසුම් හරහා ඕනෑම වේලාවක ඒවා මකා දැමිය හැකිය. බෙදාගත් උපාංගයක නම් කෙටුම්පතක් සුරකින්න එපා — නැතහොත් භාවිතයෙන් පසු එය මකා දමන්න.",
        ],
      },
      {
        id: "account-data",
        heading: "ඔබ ගිණුමක් සාදන විට අපි එකතු කරන තොරතුරු",
        blocks: [
          {
            list: [
              "ගිණුම් විස්තර: ඔබේ නම, විද්‍යුත් තැපැල් ලිපිනය, ඔබේ විද්‍යුත් තැපෑල තහවුරු කර ඇත්ද යන්න සහ විද්‍යුත් තැපැල් සඳහා ඔබ කැමති භාෂාව.",
              "ඔබේ මුරපදය — එක්-දිශා හැෂ් (one-way hash) එකක් ලෙස පමණක් ගබඩා කෙරේ. අපට ඔබේ මුරපදය කියවිය නොහැකිය.",
              "සුරැකි සැලසුම්: ඔබ එක් එක් සැලැස්මට දෙන නම සහ එහි ගණක ආදාන — ඉලක්ක මුදල, ආරම්භක ශේෂය, මාසික ආදායම, මාසික වියදම්, ණය ගෙවීම්, ආරක්ෂිත සංචිතය, කාල සීමාව, මාසික දායකත්වය සහ ඔබ තෝරාගත් ප්‍රතිලාභ උපකල්පනය.",
              "පුරනය වීමේ සැසි (sessions): කල් ඉකුත් වන වේලාව සහිත සැසි වාර්තාවක්, සහ ඔබේ ගිණුම ආරක්ෂිතව තබා ගැනීම සඳහා පුරනය වීමට භාවිත කළ IP ලිපිනය සහ බ්‍රව්සර වර්ගය (user agent).",
              "ආරක්ෂක වාර්තා: කෙටි කාලීන විද්‍යුත් තැපැල් තහවුරු කිරීමේ සහ මුරපද යළි සැකසීමේ ටෝකන, සහ මුරපද අනුමාන කිරීම් අවහිර කිරීමට භාවිත කරන කෙටි කාලීන පුරනය වීමේ උත්සාහ ගණන් කිරීම්.",
            ],
          },
          "අපි ඔබේ ජාතික හැඳුනුම්පත් (NIC) අංකය, බැංකු ගිණුම් විස්තර, බැංකු මුරපද හෝ කාඩ්පත් අංක ඉල්ලන්නේ නැත. කරුණාකර LankaSave හි කිසිම තැනක ඒවා ඇතුළත් නොකරන්න.",
          "සේවාව පවත්වාගෙන යාමට සහ ආරක්ෂා කිරීමට, අපගේ සත්කාරක සේවා සපයන්නා (hosting provider) සම්මත තාක්ෂණික සේවාදායක ලොග (IP ලිපිනය, වේලාව සහ ඉල්ලූ පිටුව වැනි) ද තබා ගත හැකිය.",
        ],
      },
      {
        id: "cookies",
        heading: "කුකී",
        blocks: [
          "ඔබ පුරනය වූ විට, ඔබ දිගටම පුරනය වී සිටීම සඳහා අපි සැසි කුකියක් සකසමු. ගිණුම් ක්‍රියා කිරීමට එය අත්‍යවශ්‍ය වේ; එය Secure සහ HttpOnly ලෙස සලකුණු කර ඇත (පිටු ස්ක්‍රිප්ට්වලට එය කියවිය නොහැක) සහ උපරිම දින 30කින් හෝ ඔබ නික්මුණු (sign out) විට කල් ඉකුත් වේ.",
          "අපි දැන්වීම්, විශ්ලේෂණ, සමාජ මාධ්‍ය හෝ වෙනත් ලුහුබැඳීමේ කුකී සකසන්නේ නැත; තෙවන පාර්ශ්ව ලුහුබැඳීමේ ස්ක්‍රිප්ට් පූරණය කරන්නේද නැත. පැමිණීම් ගැන අපි ගණන් කරන කිසිවක් කුකී නොමැතිව ක්‍රියා කරයි.",
        ],
      },
      {
        id: "analytics",
        heading: "අමුත්තන් පිළිබඳ සංඛ්‍යාලේඛන",
        blocks: [
          "LankaSave භාවිත කරන්නේ කී දෙනෙක්ද, ඔවුන්ට සැබවින්ම අවශ්‍ය පිටු සහ භාෂා මොනවාද යන්න දැන ගැනීම සඳහා, විවෘත කේත විශ්ලේෂණ මෙවලමක් වන Umami හි අපගේම පිටපතක් මෙම අඩවියේ උපවසමක (subdomain) — අපගේම සේවාදායකයේ — ධාවනය කරමු. Google Analytics නැත, දැන්වීම් ජාලයක් නැත, තෙවන පාර්ශ්ව විශ්ලේෂණ ගිණුමක් නැත: මෙම ගණන් අප සමඟම රැඳෙන අතර කිසි විටෙකත් බෙදා නොගනී.",
          "එය කුකී කිසිවක් සකසන්නේ නැත; ඔබ කවුරුන්ද යන්න හඳුනා ගැනීමට උත්සාහ කරන්නේද නැත. එක් පිටු නැරඹුමකින් සටහන් වන්නේ පිටුවේ ලිපිනය, ඔබ මෙහි පැමිණි පිටුව හෝ සෙවුම් යන්ත්‍රය, ඔබේ තිරයේ විශාලත්වය, ඔබේ බ්‍රව්සරය සහ මෙහෙයුම් පද්ධතිය, සහ ඔබේ සම්බන්ධතාවය පැමිණෙන රට පමණි. රට ගණනය කරන්නේ පැමිණීම සිදු වන මොහොතේ ඔබේ IP ලිපිනයෙන් වන නමුත්, IP ලිපිනයම ගබඩා නොකරයි. කිසිවකු නම් නොකර එක් පැමිණීමක් අනෙකෙන් වෙන් කර ගැනීමට, Umami ඔබේ IP ලිපිනය සහ බ්‍රව්සර වර්ගය, නිතර වෙනස් කරන රහස් අංකයක් සමඟ මිශ්‍ර කර ලබාගත් ආපසු හැරවිය නොහැකි (one-way) හැෂ් එකක් පමණක් තබා ගනී — ලිපිනයම නොවේ.",
          "මෙයින් කිසිවක් ඔබේ ගිණුම, ඔබ සුරකින සැලසුම් හෝ ගණකයට ඇතුළත් කරන සංඛ්‍යා සමඟ සම්බන්ධ නොවේ. අපි එය කියවන්නේ එකතුවක් ලෙස පමණි — දිනකට පැමිණෙන අමුත්තන්, කියවන මාර්ගෝපදේශ, තෝරා ගන්නා භාෂාව, තවමත් සහාය දැක්විය යුතු බ්‍රව්සර් — එහි ඔබ ගැන පැතිකඩක් කොතැනකවත් නැත.",
        ],
      },
      {
        id: "how-we-use",
        heading: "අපි ඔබේ තොරතුරු භාවිත කරන ආකාරය",
        blocks: [
          {
            list: [
              "ඔබේ ගිණුම සාදා පවත්වාගෙන යාමට සහ ඔබව පුරනය කිරීමට;",
              "ඔබ ඉල්ලන විට ඔබේ සැලසුම් සුරැකීමට, පෙන්වීමට, නැවත නම් කිරීමට සහ මකා දැමීමට;",
              "සේවා විද්‍යුත් තැපැල් යැවීමට — විද්‍යුත් තැපැල් තහවුරු කිරීම, මුරපද යළි සැකසීම සහ වැදගත් ආරක්ෂක හෝ ප්‍රතිපත්ති දැනුම්දීම් (අපි අලෙවිකරණ විද්‍යුත් තැපැල් නොයවමු);",
              "LankaSave සහ එහි පරිශීලකයන් ආරක්ෂා කිරීමට — උදාහරණයක් ලෙස පුරනය වීමේ උත්සාහ සීමා කිරීම සහ අපයෝජන විමර්ශනය කිරීම;",
              "අපගේ නීතිමය බැඳීම් සපුරාලීමට.",
            ],
          },
          "අපි ඔබේ මූල්‍ය සංඛ්‍යා දැන්වීම්, පැතිකඩ සැකසීම (profiling), ණය තීරණ හෝ ඔබට බලපාන කිසිදු ස්වයංක්‍රීය තීරණයක් සඳහා භාවිත නොකරන අතර, ඒවා බැංකු හෝ නිෂ්පාදන සැපයුම්කරුවන් සමඟ බෙදා නොගනිමු.",
        ],
      },
      {
        id: "legal-basis",
        heading: "නීතිමය පදනම සහ කැමැත්ත",
        blocks: [
          "PDPA යටතේ අපි පුද්ගලික දත්ත සකසන්නේ නීත්‍යනුකූල පදනමක් මත පමණි:",
          {
            list: [
              "කැමැත්ත — ගිණුමක් සෑදීමට සහ එක් එක් සැලැස්ම සුරැකීමට ඔබම තෝරා ගනී. සැලසුම් හෝ ඔබේ ගිණුම මකා දැමීමෙන් ඕනෑම වේලාවක ඔබේ කැමැත්ත ඉල්ලා අස්කර ගත හැකිය.",
              "ඔබ ඉල්ලූ සේවාව සැපයීම — ඔබේ ගිණුම පවත්වාගෙන යාමට අපට ඔබේ විද්‍යුත් තැපැල් ලිපිනය සහ මුරපදය අවශ්‍ය වේ.",
              "නීතිමය බැඳීම් සහ නීත්‍යනුකූල ආරක්ෂක අවශ්‍යතා — උදාහරණයක් ලෙස පුරනය වීමේ ආරක්ෂක වාර්තා තබා ගැනීම.",
            ],
          },
          "කැමැත්ත ඉල්ලා අස්කර ගැනීම, එසේ කිරීමට පෙර සිදු වූ සැකසීමට බලපාන්නේ නැත.",
        ],
      },
      {
        id: "sharing",
        heading: "අපි එය බෙදා ගන්නේ කා සමඟද",
        blocks: [
          "අපි ඔබේ පුද්ගලික දත්ත විකුණන්නේ, කුලියට දෙන්නේ හෝ හුවමාරු කරන්නේ නැත. අප වෙනුවෙන් සහ අපගේ උපදෙස් යටතේ ඒවා සකසන සේවා සපයන්නන් සමඟ පමණක් අපි ඒවා බෙදා ගනිමු:",
          {
            list: [
              "සත්කාරක සේවා සපයන්නා — [[නම සහ සේවාදායක පිහිටීම — දියත් කිරීමට පෙර එක් කෙරේ]] — වෙබ් අඩවිය සහ දත්ත සමුදාය ධාවනය කරයි.",
              "විද්‍යුත් තැපැල් බෙදාහැරීමේ සේවා සපයන්නා — [[නම — දියත් කිරීමට පෙර එක් කෙරේ]] — තහවුරු කිරීමේ, මුරපද යළි සැකසීමේ සහ සේවා විද්‍යුත් තැපැල් යවයි.",
            ],
          },
          "සපයන්නෙකු ශ්‍රී ලංකාවෙන් පිටත දත්ත සකසන්නේ නම්, අපි ඒවා මාරු කරන්නේ PDPA මගින් අවසර දී ඇති පරිදි සහ සුදුසු ආරක්ෂණ පියවර සහිතව පමණි. නීතිය මගින් අවශ්‍ය වන විට ද — උදාහරණයක් ලෙස වලංගු අධිකරණ නියෝගයකට අනුකූල වීමට — අපි තොරතුරු හෙළි කළ හැකිය.",
        ],
      },
      {
        id: "retention",
        heading: "අපි එය කොපමණ කලක් තබා ගන්නේද",
        blocks: [
          {
            list: [
              "ගිණුම් විස්තර සහ සුරැකි සැලසුම්: ඔබේ ගිණුම පවතින තාක් කල්. ඔබ මකා දමන සැලැස්මක් වහාම ඉවත් කෙරේ.",
              "පුරනය වීමේ සැසි: ඔබ නික්මෙන තුරු හෝ ඒවා කල් ඉකුත් වන තුරු (උපරිම දින 30).",
              "තහවුරු කිරීමේ සහ මුරපද යළි සැකසීමේ සබැඳි: භාවිත කරන තුරු හෝ කල් ඉකුත් වන තුරු (ඒවා කෙටි කාලීන වේ).",
              "පුරනය වීමේ උත්සාහ ගණන් කිරීම්: ආරක්ෂාව සඳහා පමණක්, කෙටි කාලයක්.",
              "ඔබ ඔබේ ගිණුම මකා දැමූ විට, ඔබේ ගිණුම් විස්තර, සැසි සහ සුරැකි සැලසුම් අපගේ සජීවී දත්ත සමුදායෙන් වහාම මකා දැමේ. උපස්ථ (backups) තුළ ඇති පිටපත් [[උපස්ථ රඳවා තබා ගැනීමේ කාලය — දියත් කිරීමට පෙර එක් කෙරේ]] ඇතුළත උඩින් ලියැවේ.",
              "සත්කාරක සේවාදායක ලොග: [[රඳවා තබා ගැනීමේ කාලය — සත්කාරක සේවා සපයන්නා සමඟ තහවුරු කළ යුතුය]].",
            ],
          },
        ],
      },
      {
        id: "your-rights",
        heading: "ඔබේ අයිතිවාසිකම්",
        blocks: [
          "PDPA ට යටත්ව, ඔබට පහත අයිතිවාසිකම් ඇත:",
          {
            list: [
              "ඔබේ පුද්ගලික දත්ත වෙත ප්‍රවේශ වී පිටපතක් ලබා ගැනීම — ඔබේ පැතිකඩ සහ සුරැකි සැලසුම් ගොනුවක් ලෙස ලබා ගැනීමට ගිණුම් පිටුවේ බාගැනීමේ (අපනයන) විකල්පය භාවිත කරන්න;",
              "සාවද්‍ය දත්ත නිවැරදි කිරීම — ඔබේ ගිණුමේ ඔබේ නම සහ සැලසුම් සංස්කරණය කරන්න, නැතහොත් අප අමතන්න;",
              "ඔබේ දත්ත මකා දැමීම — තනි සැලසුම් මකන්න, නැතහොත් ඔබේ සම්පූර්ණ ගිණුම මකන්න (ඔබේ මුරපදය ඉල්ලනු ලැබේ);",
              "කැමැත්ත ඉල්ලා අස්කර ගැනීම සහ සැකසීමට විරුද්ධ වීම;",
              "ඔබේ දත්ත සම්බන්ධ ඕනෑම තීරණයක් සමාලෝචනය කරන ලෙස අපෙන් ඉල්ලීම, සහ අපගේ පිළිතුර ගැන ඔබ සෑහීමකට පත් නොවන්නේ නම් ශ්‍රී ලංකා දත්ත ආරක්ෂණ අධිකාරියට පැමිණිලි කිරීම.",
            ],
          },
          `ඔබේ ගිණුම තුළ ඔබටම කළ නොහැකි ඕනෑම දෙයක් සඳහා ${SI_CONTACT} වෙත ලියන්න. ක්‍රියා කිරීමට පෙර ඔබේ අනන්‍යතාව තහවුරු කිරීමට අපට සිදු විය හැකි අතර, PDPA මගින් නියම කර ඇති කාලය තුළ අපි පිළිතුරු දෙන්නෙමු.`,
        ],
      },
      {
        id: "security",
        heading: "ආරක්ෂාව",
        blocks: [
          "අපි සියලු සන්නිවේදනය සඳහා HTTPS භාවිත කරමු, මුරපද හැෂ් කරමු, සැසි කුකී Secure සහ HttpOnly ලෙස තබමු, නැවත නැවත කරන පුරනය වීමේ සහ යළි සැකසීමේ උත්සාහ සීමා කරමු, විද්‍යුත් තැපැල් තහවුරු කිරීම අනිවාර්ය කරමු සහ දත්ත සමුදායට ප්‍රවේශය සීමා කරමු. සැලසුම් පෙන්වන්නේ ඒවා සුරැකි ගිණුමට පමණි.",
          `කිසිදු මාර්ගගත සේවාවක් 100% ආරක්ෂිත බවට සහතික විය නොහැක. වෙනත් කිසිම තැනක භාවිත නොකරන ශක්තිමත් මුරපදයක් භාවිත කර, බෙදාගත් උපාංගවලදී නික්මෙන්න. ඔබ ආරක්ෂක ගැටලුවක් සොයා ගත්තොත්, කරුණාකර ${SI_CONTACT} වෙත දන්වන්න. දත්ත කඩකිරීමක් ඔබේ පුද්ගලික දත්තවලට බලපාන්නේ නම්, නීතියෙන් නියම කර ඇති පරිදි අපි ඔබට සහ බලධාරීන්ට දැනුම් දෙන්නෙමු.`,
        ],
      },
      {
        id: "children",
        heading: "ළමයින්",
        blocks: [
          "LankaSave ගිණුම් වැඩිහිටියන් (වයස අවුරුදු 18 හෝ ඊට වැඩි) සඳහා වේ. තරුණ අයට ගිණුමක් නොමැතිව ගණකය සහ මාර්ගෝපදේශ භාවිත කළ හැකිය. දෙමාපියෙකුගේ හෝ භාරකරුවෙකුගේ කැමැත්තකින් තොරව ළමයෙකු ගිණුමක් සාදා ඇතැයි ඔබ විශ්වාස කරන්නේ නම්, අප අමතන්න; අපි එය මකා දමන්නෙමු.",
        ],
      },
      {
        id: "changes",
        heading: "මෙම ප්‍රතිපත්තියේ වෙනස්කම්",
        blocks: [
          "වෙබ් අඩවිය හෝ නීතිය වෙනස් වන විට අපි මෙම ප්‍රතිපත්තිය යාවත්කාලීන කරන්නෙමු. ඉහළින් ඇති දිනය නවතම අනුවාදය පෙන්වයි. සැලකිය යුතු වෙනස්කම් සඳහා, වෙනස බලාත්මක වීමට පෙර අපි ගිණුම් හිමියන්ට විද්‍යුත් තැපෑලෙන් හෝ වෙබ් අඩවියේ දැනුම්දීමකින් දන්වන්නෙමු.",
        ],
      },
      {
        id: "contact",
        heading: "සම්බන්ධ වන්න",
        blocks: [`ප්‍රශ්න, ඉල්ලීම් හෝ පැමිණිලි: ${SI_CONTACT}. තැපැල් ලිපිනය: ${SI_ADDRESS}.`],
      },
    ],
  },

  ta: {
    title: "தனியுரிமைக் கொள்கை",
    summary:
      "LankaSave எதைச் சேகரிக்கிறது, ஏன், எவ்வளவு காலம் வைத்திருக்கிறது, நீங்கள் எவ்வாறு கட்டுப்பாட்டில் இருக்கிறீர்கள் — இணையதளம் உண்மையில் செயல்படும் விதத்தின்படி எழுதப்பட்டது.",
    highlights: [
      "கணக்கு இல்லாமலேயே கணிப்பானையும் வழிகாட்டிகளையும் பயன்படுத்தலாம். ஒரு திட்டத்தைக் கணக்கில் சேமிக்க நீங்கள் தேர்வு செய்யாவிட்டால், நீங்கள் உள்ளிடுவது உங்கள் உலாவியிலேயே இருக்கும்.",
      "நீங்கள் கணக்கை உருவாக்கினால், உங்கள் பெயர், மின்னஞ்சல் முகவரி, ஹாஷ் செய்யப்பட்ட (படிக்க முடியாத) கடவுச்சொல், நீங்கள் விரும்பும் மொழி மற்றும் நீங்கள் சேமிக்கும் திட்டங்களை நாங்கள் சேமிக்கிறோம்.",
      "விளம்பரங்கள் இல்லை, மூன்றாம் தரப்புக் கண்காணிப்பு ஸ்கிரிப்ட்கள் இல்லை. வருகைகள் பற்றி நாங்கள் எண்ணுவது எதுவும் குக்கீயை அமைப்பதில்லை, எங்கள் சொந்த சேவையகத்தை விட்டு வெளியே செல்வதும் இல்லை — உங்கள் தனிப்பட்ட தரவை நாங்கள் ஒருபோதும் விற்பதோ வாடகைக்கு விடுவதோ இல்லை.",
      "கணக்குப் பக்கத்திலிருந்து எந்த நேரத்திலும் உங்கள் தரவைப் பதிவிறக்கலாம், உங்கள் திட்டங்களை அல்லது முழுக் கணக்கையும் நீக்கலாம்.",
    ],
    sections: [
      {
        id: "who-we-are",
        heading: "நாங்கள் யார்",
        blocks: [
          `LankaSave என்பது இலங்கையை மையமாகக் கொண்ட சேமிப்பு இலக்குத் திட்டமிடல் கருவி. இது ${TA_OPERATOR}, ${TA_ADDRESS} ஆல் இயக்கப்படுகிறது (“LankaSave”, “நாங்கள்”).`,
          `2022 ஆம் ஆண்டின் 9 ஆம் இலக்க தனிப்பட்ட தரவுப் பாதுகாப்புச் சட்டத்தின் (“PDPA”) நோக்கங்களுக்காக, இந்தக் கொள்கையில் விவரிக்கப்பட்டுள்ள தனிப்பட்ட தரவின் கட்டுப்பாட்டாளர் (controller) நாங்களே. எங்களை ${TA_CONTACT} இல் தொடர்பு கொள்ளலாம்.`,
        ],
      },
      {
        id: "without-an-account",
        heading: "கணக்கு இல்லாமல் LankaSave-ஐப் பயன்படுத்துதல்",
        blocks: [
          "கணிப்பான் முழுவதுமாக உங்கள் உலாவியிலேயே இயங்குகிறது. நீங்கள் உள்ளிடும் வருமானம், செலவுகள், இலக்கு மற்றும் பிற தொகைகள் உங்கள் சாதனத்திலேயே செயலாக்கப்படுகின்றன; நீங்கள் உள்நுழைந்து ஒரு திட்டத்தைச் சேமிக்கத் தேர்வு செய்யாவிட்டால் அவை எங்கள் சேவையகங்களுக்கு (servers) அனுப்பப்படுவதில்லை.",
          "சில விவரங்களை உங்கள் சொந்தச் சாதனத்தில், உலாவியின் local storage இல் மட்டுமே சேமிக்கிறோம்:",
          {
            list: [
              "உங்கள் மொழித் தேர்வு (සිංහල, English அல்லது தமிழ்);",
              "உங்கள் வெளிர் அல்லது இருண்ட தீம் தேர்வு;",
              "உங்கள் கணிப்பான் வரைவு — “இந்த உலாவியில் என் முன்னேற்றத்தைச் சேமிக்கவும்” என்பதை நீங்கள் இயக்கினால் மட்டுமே. அதை அணைத்தால் வரைவு நீக்கப்படும்;",
              "என் பணம் பக்கத்தின் தொகைகள் — நீங்கள் “இந்தச் சாதனத்தில் சேமிக்கவும்” என்பதைத் தேர்ந்தெடுத்தால் மட்டும். அந்தப் பக்கத்தின் “இந்தச் சாதனத்திலிருந்து அழி” அவற்றை நீக்கும்;",
              "உங்கள் கணக்கிலிருந்து சேமித்த திட்டத்தைத் திறக்கும்போது, அதன் உள்ளீடுகள் உலாவியின் session storage வழியாகக் கணிப்பானுக்கு அனுப்பப்பட்டு உடனே நீக்கப்படும்.",
            ],
          },
          "இந்தத் தகவல் ஒருபோதும் உங்கள் சாதனத்தை விட்டு வெளியேறுவதில்லை. உங்கள் உலாவி அமைப்புகளில் எந்த நேரத்திலும் அதை அழிக்கலாம். பகிரப்பட்ட சாதனத்தில் வரைவைச் சேமிக்க வேண்டாம் — அல்லது பயன்படுத்திய பின் அழித்துவிடுங்கள்.",
        ],
      },
      {
        id: "account-data",
        heading: "நீங்கள் கணக்கை உருவாக்கும்போது நாங்கள் சேகரிக்கும் தகவல்",
        blocks: [
          {
            list: [
              "கணக்கு விவரங்கள்: உங்கள் பெயர், மின்னஞ்சல் முகவரி, உங்கள் மின்னஞ்சல் சரிபார்க்கப்பட்டதா என்பது, மின்னஞ்சல்களுக்கு நீங்கள் விரும்பும் மொழி.",
              "உங்கள் கடவுச்சொல் — ஒருவழி ஹாஷ் (one-way hash) ஆக மட்டுமே சேமிக்கப்படுகிறது. உங்கள் கடவுச்சொல்லை எங்களால் படிக்க முடியாது.",
              "சேமித்த திட்டங்கள்: ஒவ்வொரு திட்டத்திற்கும் நீங்கள் கொடுக்கும் பெயர் மற்றும் அதன் கணிப்பான் உள்ளீடுகள் — இலக்குத் தொகை, ஆரம்ப இருப்பு, மாத வருமானம், மாதச் செலவுகள், கடன் தவணைகள், பாதுகாப்பு இருப்பு, கால அளவு, மாதப் பங்களிப்பு மற்றும் நீங்கள் தேர்ந்தெடுத்த வருமான அனுமானம்.",
              "உள்நுழைவு அமர்வுகள் (sessions): காலாவதி நேரத்துடன் கூடிய அமர்வுப் பதிவு, மேலும் உங்கள் கணக்கைப் பாதுகாப்பாக வைத்திருக்க, உள்நுழையப் பயன்படுத்திய IP முகவரி மற்றும் உலாவி வகை (user agent).",
              "பாதுகாப்புப் பதிவுகள்: குறுகிய காலம் மட்டுமே செல்லுபடியாகும் மின்னஞ்சல் சரிபார்ப்பு மற்றும் கடவுச்சொல் மீட்டமைப்பு டோக்கன்கள், கடவுச்சொல் ஊகிப்பைத் தடுக்கப் பயன்படும் குறுகிய கால உள்நுழைவு முயற்சி எண்ணிக்கைகள்.",
            ],
          },
          "உங்கள் தேசிய அடையாள அட்டை (NIC) இலக்கம், வங்கிக் கணக்கு விவரங்கள், வங்கிக் கடவுச்சொற்கள் அல்லது அட்டை இலக்கங்களை நாங்கள் கேட்பதில்லை. LankaSave-இல் எங்கும் அவற்றை உள்ளிட வேண்டாம்.",
          "சேவையை இயக்கவும் பாதுகாக்கவும், எங்கள் ஹோஸ்டிங் வழங்குநர் வழக்கமான தொழில்நுட்பச் சேவையகப் பதிவுகளையும் (IP முகவரி, நேரம், கோரப்பட்ட பக்கம் போன்றவை) வைத்திருக்கலாம்.",
        ],
      },
      {
        id: "cookies",
        heading: "குக்கீகள்",
        blocks: [
          "நீங்கள் உள்நுழையும்போது, நீங்கள் உள்நுழைந்த நிலையில் இருக்க ஓர் அமர்வுக் குக்கீயை அமைக்கிறோம். கணக்குகள் இயங்க இது கண்டிப்பாக அவசியம்; இது Secure மற்றும் HttpOnly எனக் குறிக்கப்பட்டுள்ளது (பக்க ஸ்கிரிப்ட்களால் இதைப் படிக்க முடியாது); அதிகபட்சம் 30 நாட்களில் அல்லது நீங்கள் வெளியேறும்போது காலாவதியாகும்.",
          "விளம்பர, பகுப்பாய்வு, சமூக ஊடக அல்லது பிற கண்காணிப்புக் குக்கீகளை நாங்கள் அமைப்பதில்லை; மூன்றாம் தரப்புக் கண்காணிப்பு ஸ்கிரிப்ட்களையும் ஏற்றுவதில்லை. வருகைகள் பற்றி நாங்கள் எண்ணுவது எதுவும் குக்கீகள் இல்லாமல் இயங்குகிறது.",
        ],
      },
      {
        id: "analytics",
        heading: "பார்வையாளர் புள்ளிவிவரங்கள்",
        blocks: [
          "LankaSave-ஐ எத்தனை பேர் பயன்படுத்துகிறார்கள், அவர்களுக்கு உண்மையில் எந்தப் பக்கங்களும் மொழிகளும் தேவை என்பதை அறிய, திறந்த மூல பகுப்பாய்வுக் கருவியான Umami-யின் எங்கள் சொந்த நகலை இந்த இணையதளத்தின் ஒரு துணை டொமைனில் (subdomain) — எங்கள் சொந்த சேவையகத்தில் — இயக்குகிறோம். Google Analytics இல்லை, விளம்பர வலையமைப்பு இல்லை, மூன்றாம் தரப்புப் பகுப்பாய்வுக் கணக்கு இல்லை: இந்த எண்ணிக்கைகள் எங்களுடனேயே இருக்கும், ஒருபோதும் பிறருடன் பங்கிடப்படுவதில்லை.",
          "அது எந்தக் குக்கீயையும் அமைப்பதில்லை, நீங்கள் யார் என்பதை அறிய முயல்வதும் இல்லை. ஒரு பக்கப் பார்வையில் பதிவாவது: பக்கத்தின் முகவரி, உங்களை இங்கு அழைத்து வந்த பக்கம் அல்லது தேடுபொறி, உங்கள் திரை அளவு, உங்கள் உலாவி மற்றும் இயக்க முறைமை, உங்கள் இணைப்பு வரும் நாடு — இவை மட்டுமே. நாடு, வருகை நிகழும் தருணத்தில் உங்கள் IP முகவரியிலிருந்து கணக்கிடப்படுகிறது; IP முகவரியே சேமிக்கப்படுவதில்லை. யாரையும் பெயரிடாமல் ஒரு வருகையை மற்றொன்றிலிருந்து வேறுபடுத்த, உங்கள் IP முகவரியையும் உலாவி வகையையும், அடிக்கடி மாற்றப்படும் ஒரு இரகசிய மதிப்புடன் கலந்து உருவாக்கிய ஒருவழி (one-way) ஹாஷ் மட்டுமே Umami வைத்திருக்கிறது — முகவரியை அல்ல.",
          "இவற்றில் எதுவும் உங்கள் கணக்கு, நீங்கள் சேமித்த திட்டங்கள் அல்லது கணிப்பானில் நீங்கள் உள்ளிடும் எண்களுடன் இணைக்கப்படுவதில்லை. நாங்கள் இதை மொத்தங்களாக மட்டுமே பார்க்கிறோம் — ஒரு நாளுக்கான பார்வையாளர்கள், படிக்கப்படும் வழிகாட்டிகள், தேர்ந்தெடுக்கப்படும் மொழி, இன்னும் ஆதரிக்க வேண்டிய உலாவிகள் — அதில் உங்களைப் பற்றிய சுயவிவரம் எங்குமே இல்லை.",
        ],
      },
      {
        id: "how-we-use",
        heading: "உங்கள் தகவலை நாங்கள் எவ்வாறு பயன்படுத்துகிறோம்",
        blocks: [
          {
            list: [
              "உங்கள் கணக்கை உருவாக்கி இயக்கவும், உங்களை உள்நுழையச் செய்யவும்;",
              "நீங்கள் கேட்கும்போது உங்கள் திட்டங்களைச் சேமிக்க, காட்ட, மறுபெயரிட மற்றும் நீக்க;",
              "சேவை மின்னஞ்சல்களை அனுப்ப — மின்னஞ்சல் சரிபார்ப்பு, கடவுச்சொல் மீட்டமைப்பு, முக்கியமான பாதுகாப்பு அல்லது கொள்கை அறிவிப்புகள் (சந்தைப்படுத்தல் மின்னஞ்சல்களை நாங்கள் அனுப்புவதில்லை);",
              "LankaSave-ஐயும் அதன் பயனர்களையும் பாதுகாக்க — உதாரணமாக உள்நுழைவு முயற்சிகளைக் கட்டுப்படுத்துதல், துஷ்பிரயோகத்தை விசாரித்தல்;",
              "எங்கள் சட்டப்பூர்வக் கடமைகளை நிறைவேற்ற.",
            ],
          },
          "உங்கள் நிதித் தொகைகளை விளம்பரம், விவரக்குறிப்பு (profiling), கடன் முடிவுகள் அல்லது உங்களைப் பாதிக்கும் எந்தத் தானியங்கி முடிவுக்கும் நாங்கள் பயன்படுத்துவதில்லை; அவற்றை வங்கிகளுடனோ தயாரிப்பு வழங்குநர்களுடனோ பகிர்வதுமில்லை.",
        ],
      },
      {
        id: "legal-basis",
        heading: "சட்ட அடிப்படையும் ஒப்புதலும்",
        blocks: [
          "PDPA இன் கீழ், சட்டப்பூர்வ அடிப்படையில் மட்டுமே தனிப்பட்ட தரவைச் செயலாக்குகிறோம்:",
          {
            list: [
              "ஒப்புதல் — கணக்கை உருவாக்கவும் ஒவ்வொரு திட்டத்தையும் சேமிக்கவும் நீங்களே தேர்வு செய்கிறீர்கள். திட்டங்களை அல்லது உங்கள் கணக்கை நீக்குவதன் மூலம் எந்த நேரத்திலும் ஒப்புதலைத் திரும்பப் பெறலாம்.",
              "நீங்கள் கேட்ட சேவையை வழங்குதல் — உங்கள் கணக்கை இயக்க உங்கள் மின்னஞ்சல் முகவரியும் கடவுச்சொல்லும் தேவை.",
              "சட்டப்பூர்வக் கடமைகளும் நியாயமான பாதுகாப்புத் தேவைகளும் — உதாரணமாக உள்நுழைவுப் பாதுகாப்புப் பதிவுகளை வைத்திருத்தல்.",
            ],
          },
          "ஒப்புதலைத் திரும்பப் பெறுவது, அதற்கு முன் நடந்த செயலாக்கத்தைப் பாதிக்காது.",
        ],
      },
      {
        id: "sharing",
        heading: "யாருடன் பகிர்கிறோம்",
        blocks: [
          "உங்கள் தனிப்பட்ட தரவை நாங்கள் விற்பதோ, வாடகைக்கு விடுவதோ, பரிமாறுவதோ இல்லை. எங்கள் சார்பாகவும் எங்கள் அறிவுறுத்தல்களின் கீழும் அதைச் செயலாக்கும் சேவை வழங்குநர்களுடன் மட்டுமே பகிர்கிறோம்:",
          {
            list: [
              "ஹோஸ்டிங் வழங்குநர் — [[பெயர் மற்றும் சேவையக இருப்பிடம் — வெளியீட்டுக்கு முன் சேர்க்கப்படும்]] — இணையதளத்தையும் தரவுத்தளத்தையும் இயக்குகிறது.",
              "மின்னஞ்சல் விநியோக வழங்குநர் — [[பெயர் — வெளியீட்டுக்கு முன் சேர்க்கப்படும்]] — சரிபார்ப்பு, கடவுச்சொல் மீட்டமைப்பு மற்றும் சேவை மின்னஞ்சல்களை அனுப்புகிறது.",
            ],
          },
          "ஒரு வழங்குநர் இலங்கைக்கு வெளியே தரவைச் செயலாக்கினால், PDPA அனுமதிக்கும் விதத்திலும் பொருத்தமான பாதுகாப்பு நடவடிக்கைகளுடனும் மட்டுமே அதை மாற்றுவோம். சட்டம் கோரும்போது — உதாரணமாகச் செல்லுபடியான நீதிமன்ற உத்தரவுக்கு இணங்க — தகவலை வெளிப்படுத்தலாம்.",
        ],
      },
      {
        id: "retention",
        heading: "எவ்வளவு காலம் வைத்திருக்கிறோம்",
        blocks: [
          {
            list: [
              "கணக்கு விவரங்களும் சேமித்த திட்டங்களும்: உங்கள் கணக்கு இருக்கும் வரை. நீங்கள் நீக்கும் திட்டம் உடனே அகற்றப்படும்.",
              "உள்நுழைவு அமர்வுகள்: நீங்கள் வெளியேறும் வரை அல்லது அவை காலாவதியாகும் வரை (அதிகபட்சம் 30 நாட்கள்).",
              "சரிபார்ப்பு மற்றும் கடவுச்சொல் மீட்டமைப்பு இணைப்புகள்: பயன்படுத்தப்படும் வரை அல்லது காலாவதியாகும் வரை (இவை குறுகிய காலம் மட்டுமே செல்லுபடியாகும்).",
              "உள்நுழைவு முயற்சி எண்ணிக்கைகள்: பாதுகாப்புக்காக மட்டும், குறுகிய காலம்.",
              "உங்கள் கணக்கை நீக்கும்போது, உங்கள் கணக்கு விவரங்கள், அமர்வுகள் மற்றும் சேமித்த திட்டங்கள் எங்கள் நேரடித் தரவுத்தளத்திலிருந்து உடனே நீக்கப்படும். காப்புப் பிரதிகளில் (backups) உள்ள நகல்கள் [[காப்புப் பிரதி வைத்திருக்கும் காலம் — வெளியீட்டுக்கு முன் சேர்க்கப்படும்]] க்குள் மேலெழுதப்படும்.",
              "ஹோஸ்டிங் சேவையகப் பதிவுகள்: [[வைத்திருக்கும் காலம் — ஹோஸ்டிங் வழங்குநருடன் உறுதிப்படுத்தப்பட வேண்டும்]].",
            ],
          },
        ],
      },
      {
        id: "your-rights",
        heading: "உங்கள் உரிமைகள்",
        blocks: [
          "PDPA க்கு உட்பட்டு, உங்களுக்குப் பின்வரும் உரிமைகள் உள்ளன:",
          {
            list: [
              "உங்கள் தனிப்பட்ட தரவை அணுகி நகலைப் பெறுதல் — உங்கள் சுயவிவரத்தையும் சேமித்த திட்டங்களையும் கோப்பாகப் பெற, கணக்குப் பக்கத்தில் உள்ள பதிவிறக்க (ஏற்றுமதி) வசதியைப் பயன்படுத்தவும்;",
              "தவறான தரவைத் திருத்துதல் — உங்கள் கணக்கில் பெயரையும் திட்டங்களையும் திருத்தலாம், அல்லது எங்களைத் தொடர்பு கொள்ளலாம்;",
              "உங்கள் தரவை நீக்குதல் — தனித்தனித் திட்டங்களை நீக்கலாம், அல்லது முழுக் கணக்கையும் நீக்கலாம் (உங்கள் கடவுச்சொல் கேட்கப்படும்);",
              "ஒப்புதலைத் திரும்பப் பெறுதல் மற்றும் செயலாக்கத்தை ஆட்சேபித்தல்;",
              "உங்கள் தரவு தொடர்பான எந்த முடிவையும் மறுபரிசீலனை செய்யுமாறு எங்களைக் கேட்டல், எங்கள் பதிலில் திருப்தி இல்லையெனில் இலங்கை தரவுப் பாதுகாப்பு அதிகாரசபையிடம் முறையிடுதல்.",
            ],
          },
          `உங்கள் கணக்கில் நீங்களே செய்ய முடியாத எதற்கும் ${TA_CONTACT} க்கு எழுதுங்கள். நடவடிக்கை எடுப்பதற்கு முன் உங்கள் அடையாளத்தை உறுதிப்படுத்த வேண்டியிருக்கலாம்; PDPA கோரும் காலத்திற்குள் பதிலளிப்போம்.`,
        ],
      },
      {
        id: "security",
        heading: "பாதுகாப்பு",
        blocks: [
          "அனைத்துத் தொடர்புகளுக்கும் HTTPS பயன்படுத்துகிறோம், கடவுச்சொற்களை ஹாஷ் செய்கிறோம், அமர்வுக் குக்கீகளை Secure மற்றும் HttpOnly ஆக வைத்திருக்கிறோம், மீண்டும் மீண்டும் செய்யப்படும் உள்நுழைவு மற்றும் மீட்டமைப்பு முயற்சிகளைக் கட்டுப்படுத்துகிறோம், மின்னஞ்சல் சரிபார்ப்பைக் கட்டாயமாக்குகிறோம், தரவுத்தள அணுகலைக் கட்டுப்படுத்துகிறோம். திட்டங்கள் அவற்றைச் சேமித்த கணக்குக்கு மட்டுமே காட்டப்படும்.",
          `எந்த இணையச் சேவையும் 100% பாதுகாப்பானது என உத்தரவாதம் அளிக்க முடியாது. வேறு எங்கும் பயன்படுத்தாத வலுவான கடவுச்சொல்லைப் பயன்படுத்துங்கள்; பகிரப்பட்ட சாதனங்களில் வெளியேறுங்கள். பாதுகாப்புச் சிக்கலைக் கண்டால், ${TA_CONTACT} க்குத் தெரிவியுங்கள். தரவு மீறல் உங்கள் தனிப்பட்ட தரவைப் பாதித்தால், சட்டம் கோருவதன்படி உங்களுக்கும் அதிகாரிகளுக்கும் அறிவிப்போம்.`,
        ],
      },
      {
        id: "children",
        heading: "சிறுவர்கள்",
        blocks: [
          "LankaSave கணக்குகள் வயது வந்தோருக்கானவை (18 வயது அல்லது அதற்கு மேல்). இளையோர் கணக்கு இல்லாமலேயே கணிப்பானையும் வழிகாட்டிகளையும் பயன்படுத்தலாம். பெற்றோர் அல்லது பாதுகாவலரின் ஒப்புதல் இல்லாமல் ஒரு சிறுவர் கணக்கை உருவாக்கியுள்ளதாக நீங்கள் நம்பினால், எங்களைத் தொடர்பு கொள்ளுங்கள்; அதை நீக்குவோம்.",
        ],
      },
      {
        id: "changes",
        heading: "இந்தக் கொள்கையில் மாற்றங்கள்",
        blocks: [
          "இணையதளம் அல்லது சட்டம் மாறும்போது இந்தக் கொள்கையைப் புதுப்பிப்போம். மேலே உள்ள திகதி சமீபத்திய பதிப்பைக் காட்டுகிறது. குறிப்பிடத்தக்க மாற்றங்களுக்கு, மாற்றம் நடைமுறைக்கு வருவதற்கு முன் கணக்கு வைத்திருப்பவர்களுக்கு மின்னஞ்சல் மூலமோ இணையதள அறிவிப்பு மூலமோ தெரிவிப்போம்.",
        ],
      },
      {
        id: "contact",
        heading: "தொடர்பு",
        blocks: [`கேள்விகள், கோரிக்கைகள் அல்லது முறைப்பாடுகள்: ${TA_CONTACT}. அஞ்சல் முகவரி: ${TA_ADDRESS}.`],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Terms of use
// ---------------------------------------------------------------------------

export const termsContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Terms of use",
    summary:
      "The rules for using LankaSave — and an important reminder that its calculations are illustrations, not financial advice.",
    highlights: [
      "LankaSave is a free planning tool. Its results are illustrations based on your inputs and assumptions — not financial advice.",
      "Product rates and terms are dated snapshots. Always confirm the current details with the bank or provider before you decide.",
      "Use the site lawfully and keep your account secure.",
      "These terms are governed by the laws of Sri Lanka.",
    ],
    sections: [
      {
        id: "about",
        heading: "About these terms",
        blocks: [
          `These terms apply to your use of the LankaSave website (the “service”), operated by ${EN_OPERATOR}, ${EN_ADDRESS}. By using the service you agree to them. If you do not agree, please do not use it.`,
          "Our Privacy policy explains how we handle personal data and forms part of these terms.",
        ],
      },
      {
        id: "not-advice",
        heading: "Not financial advice",
        blocks: [
          "LankaSave helps you explore savings goals. It does not provide financial, investment, tax or legal advice, and we are not a licensed investment adviser, bank or broker.",
          {
            list: [
              "Calculations are illustrations. They depend on the figures and return assumptions you enter, use simplified methods and, unless stated, leave out most taxes and fees.",
              "Product information (rates, minimums, terms) is a dated snapshot gathered from public sources. It may be out of date or incomplete. Always verify it directly with the provider before acting.",
              "Past or quoted rates do not guarantee future returns. Investments other than insured deposits can lose value.",
              "Nothing on the site is an offer, recommendation or solicitation to buy any product. Listing a provider does not mean it endorses, or is affiliated with, LankaSave.",
            ],
          },
          "You are responsible for your own financial decisions. Consider getting advice from a qualified professional for your situation.",
        ],
      },
      {
        id: "accounts",
        heading: "Accounts",
        blocks: [
          {
            list: [
              "You must give a real email address that you control, and verify it.",
              "Keep your password secret and don't share your account. You are responsible for activity under your account.",
              `Tell us promptly at ${EN_CONTACT} if you think your account has been misused.`,
              "Accounts are for individuals aged 18 or over.",
              "You can delete your account at any time from the account page.",
            ],
          },
        ],
      },
      {
        id: "acceptable-use",
        heading: "Acceptable use",
        blocks: [
          "You agree not to:",
          {
            list: [
              "break any law, or use the service for fraud;",
              "try to access other people's accounts or data, or parts of the service you are not authorised to use;",
              "probe, scan or test the service's security without our permission, or interfere with its operation (for example by overloading it);",
              "use bots or scripts to create accounts, send requests in bulk or copy the site's content at scale;",
              "upload malicious code, or enter other people's personal data without their permission;",
              "present LankaSave's results as financial advice, or as coming from us when they don't.",
            ],
          },
          "We may suspend or close accounts that break these rules, and remove content that does.",
        ],
      },
      {
        id: "content",
        heading: "Your plans and our content",
        blocks: [
          "The plans you save remain yours. You allow us to store and process them only to provide the service to you.",
          "The site's text, guides, calculations, design and logo belong to LankaSave or its licensors. You may use them for your own personal, non-commercial planning. Bank and product names belong to their owners.",
        ],
      },
      {
        id: "availability",
        heading: "Availability and changes to the service",
        blocks: [
          "We aim to keep LankaSave available and accurate, but we provide it “as is” and “as available”. We may change, suspend or stop features at any time — for example to fix errors or improve security.",
        ],
      },
      {
        id: "liability",
        heading: "Limitation of liability",
        blocks: [
          "To the fullest extent permitted by the laws of Sri Lanka:",
          {
            list: [
              "we are not liable for losses arising from financial decisions you make using the service's calculations or product information;",
              "we are not liable for indirect or consequential loss, or for loss of profits, savings or opportunity;",
              "we are not responsible for third-party websites we link to.",
            ],
          },
          "Nothing in these terms limits any liability that cannot be limited by law, including your rights as a consumer.",
        ],
      },
      {
        id: "ending",
        heading: "Ending your use",
        blocks: [
          "You may stop using the service and delete your account at any time. We may suspend or end your access if you seriously or repeatedly break these terms, or if we close the service; where reasonable, we will give you notice so you can download your data first.",
        ],
      },
      {
        id: "governing-law",
        heading: "Governing law",
        blocks: [
          "These terms are governed by the laws of the Democratic Socialist Republic of Sri Lanka. Disputes are subject to the jurisdiction of the courts of Sri Lanka [[specific court — to be confirmed by a legal adviser]].",
        ],
      },
      {
        id: "changes",
        heading: "Changes to these terms",
        blocks: [
          "We may update these terms. The date at the top shows the latest version. For significant changes, we will tell account holders by email or with a notice on the site before they take effect. Continuing to use the service after that means you accept the updated terms.",
        ],
      },
      {
        id: "contact",
        heading: "Contact",
        blocks: [`Questions about these terms: ${EN_CONTACT}.`],
      },
    ],
  },

  si: {
    title: "භාවිත නියම",
    summary:
      "LankaSave භාවිත කිරීමේ නීති — සහ එහි ගණනය කිරීම් මූල්‍ය උපදෙස් නොව නිදර්ශන පමණක් බවට වැදගත් සිහිකැඳවීමක්.",
    highlights: [
      "LankaSave යනු නොමිලේ ලබා දෙන සැලසුම් මෙවලමකි. එහි ප්‍රතිඵල ඔබේ ආදාන සහ උපකල්පන මත පදනම් වූ නිදර්ශන වේ — මූල්‍ය උපදෙස් නොවේ.",
      "නිෂ්පාදන අනුපාත සහ කොන්දේසි දිනය සඳහන් කළ සටහන් (snapshots) වේ. තීරණයක් ගැනීමට පෙර, වත්මන් විස්තර සෑම විටම බැංකුව හෝ සැපයුම්කරු සමඟ තහවුරු කරගන්න.",
      "වෙබ් අඩවිය නීත්‍යනුකූලව භාවිත කර, ඔබේ ගිණුම ආරක්ෂිතව තබා ගන්න.",
      "මෙම නියම ශ්‍රී ලංකාවේ නීතිවලට යටත් වේ.",
    ],
    sections: [
      {
        id: "about",
        heading: "මෙම නියම ගැන",
        blocks: [
          `මෙම නියම ${SI_OPERATOR}, ${SI_ADDRESS} විසින් ක්‍රියාත්මක කරනු ලබන LankaSave වෙබ් අඩවිය (“සේවාව”) ඔබ භාවිත කිරීමට අදාළ වේ. සේවාව භාවිත කිරීමෙන් ඔබ ඒවාට එකඟ වේ. ඔබ එකඟ නොවන්නේ නම්, කරුණාකර එය භාවිත නොකරන්න.`,
          "අපි පුද්ගලික දත්ත හසුරුවන ආකාරය අපගේ රහස්‍යතා ප්‍රතිපත්තිය පැහැදිලි කරන අතර, එය මෙම නියමවල කොටසකි.",
        ],
      },
      {
        id: "not-advice",
        heading: "මූල්‍ය උපදෙස් නොවේ",
        blocks: [
          "LankaSave ඔබට ඉතිරිකිරීමේ ඉලක්ක ගවේෂණය කිරීමට උදව් කරයි. එය මූල්‍ය, ආයෝජන, බදු හෝ නීති උපදෙස් සපයන්නේ නැති අතර, අපි බලපත්‍රලාභී ආයෝජන උපදේශකයෙකු, බැංකුවක් හෝ තැරැව්කරුවෙකු නොවෙමු.",
          {
            list: [
              "ගණනය කිරීම් නිදර්ශන වේ. ඒවා ඔබ ඇතුළත් කරන සංඛ්‍යා සහ ප්‍රතිලාභ උපකල්පන මත රඳා පවතින අතර, සරල කළ ක්‍රම භාවිත කරයි; වෙනත් ලෙස සඳහන් කර නොමැති නම්, බොහෝ බදු සහ ගාස්තු ඇතුළත් නොවේ.",
              "නිෂ්පාදන තොරතුරු (අනුපාත, අවම මුදල්, කොන්දේසි) පොදු මූලාශ්‍රවලින් එකතු කළ, දිනය සඳහන් කළ සටහනකි. එය යල් පැන ගිය හෝ අසම්පූර්ණ විය හැකිය. ක්‍රියා කිරීමට පෙර සෑම විටම සැපයුම්කරු සමඟ සෘජුවම එය තහවුරු කරගන්න.",
              "අතීත හෝ ප්‍රකාශිත අනුපාත අනාගත ප්‍රතිලාභ සහතික නොකරයි. රක්ෂිත තැන්පතු හැර වෙනත් ආයෝජනවල වටිනාකම අඩු විය හැකිය.",
              "වෙබ් අඩවියේ කිසිවක් කිසිදු නිෂ්පාදනයක් මිලදී ගැනීමට කරන පිරිනැමීමක්, නිර්දේශයක් හෝ ආරාධනාවක් නොවේ. සැපයුම්කරුවෙකු ලැයිස්තුගත කිරීමෙන් එය LankaSave අනුමත කරන බවක් හෝ ඊට අනුබද්ධ බවක් අදහස් නොවේ.",
            ],
          },
          "ඔබේ මූල්‍ය තීරණ සඳහා ඔබ වගකිව යුතුය. ඔබේ තත්ත්වය සඳහා සුදුසුකම් ලත් වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගැනීම සලකා බලන්න.",
        ],
      },
      {
        id: "accounts",
        heading: "ගිණුම්",
        blocks: [
          {
            list: [
              "ඔබ පාලනය කරන සැබෑ විද්‍යුත් තැපැල් ලිපිනයක් ලබා දී එය තහවුරු කළ යුතුය.",
              "ඔබේ මුරපදය රහසිගතව තබා ගන්න; ඔබේ ගිණුම බෙදා නොගන්න. ඔබේ ගිණුම යටතේ සිදු වන ක්‍රියාකාරකම් සඳහා ඔබ වගකිව යුතුය.",
              `ඔබේ ගිණුම අවභාවිත වී ඇතැයි ඔබ සිතන්නේ නම්, ${SI_CONTACT} වෙත වහාම අපට දන්වන්න.`,
              "ගිණුම් වයස අවුරුදු 18 හෝ ඊට වැඩි පුද්ගලයන් සඳහා වේ.",
              "ගිණුම් පිටුවෙන් ඕනෑම වේලාවක ඔබේ ගිණුම මකා දැමිය හැකිය.",
            ],
          },
        ],
      },
      {
        id: "acceptable-use",
        heading: "පිළිගත හැකි භාවිතය",
        blocks: [
          "ඔබ පහත දේ නොකිරීමට එකඟ වේ:",
          {
            list: [
              "කිසියම් නීතියක් කඩ කිරීම, හෝ වංචාව සඳහා සේවාව භාවිත කිරීම;",
              "වෙනත් අයගේ ගිණුම් හෝ දත්ත වෙත, හෝ ඔබට අවසර නැති සේවාවේ කොටස් වෙත ප්‍රවේශ වීමට උත්සාහ කිරීම;",
              "අපගේ අවසරයකින් තොරව සේවාවේ ආරක්ෂාව විමසා බැලීම, ස්කෑන් කිරීම හෝ පරීක්ෂා කිරීම, හෝ එහි ක්‍රියාකාරිත්වයට බාධා කිරීම (උදාහරණයක් ලෙස එය අධිබර කිරීම);",
              "ගිණුම් සෑදීමට, තොග වශයෙන් ඉල්ලීම් යැවීමට හෝ වෙබ් අඩවියේ අන්තර්ගතය විශාල වශයෙන් පිටපත් කිරීමට බොට් හෝ ස්ක්‍රිප්ට් භාවිත කිරීම;",
              "අනිෂ්ට කේත උඩුගත කිරීම, හෝ වෙනත් අයගේ පුද්ගලික දත්ත ඔවුන්ගේ අවසරයකින් තොරව ඇතුළත් කිරීම;",
              "LankaSave හි ප්‍රතිඵල මූල්‍ය උපදෙස් ලෙස, හෝ අපගෙන් නොලැබුණු විට අපගෙන් ලැබුණු දෙයක් ලෙස ඉදිරිපත් කිරීම.",
            ],
          },
          "මෙම නීති කඩ කරන ගිණුම් අත්හිටුවීමට හෝ වසා දැමීමට, සහ එවැනි අන්තර්ගතය ඉවත් කිරීමට අපට හැකිය.",
        ],
      },
      {
        id: "content",
        heading: "ඔබේ සැලසුම් සහ අපගේ අන්තර්ගතය",
        blocks: [
          "ඔබ සුරකින සැලසුම් ඔබටම අයත් වේ. ඔබට සේවාව සැපයීම සඳහා පමණක් ඒවා ගබඩා කර සැකසීමට ඔබ අපට ඉඩ දෙයි.",
          "වෙබ් අඩවියේ පෙළ, මාර්ගෝපදේශ, ගණනය කිරීම්, නිර්මාණය සහ ලාංඡනය LankaSave හෝ එහි බලපත්‍රදායකයන්ට අයත් වේ. ඔබේම පෞද්ගලික, වාණිජ නොවන සැලසුම් සඳහා ඔබට ඒවා භාවිත කළ හැකිය. බැංකු සහ නිෂ්පාදන නම් ඒවායේ හිමිකරුවන්ට අයත් වේ.",
        ],
      },
      {
        id: "availability",
        heading: "සේවාව ලබා ගත හැකි වීම සහ වෙනස්කම්",
        blocks: [
          "LankaSave ලබා ගත හැකි සහ නිවැරදිව තබා ගැනීමට අපි උත්සාහ කරන නමුත්, එය “පවතින ආකාරයෙන්” සහ “ලබා ගත හැකි ආකාරයෙන්” සපයනු ලැබේ. දෝෂ නිවැරදි කිරීමට හෝ ආරක්ෂාව වැඩි දියුණු කිරීමට වැනි හේතු සඳහා, ඕනෑම වේලාවක විශේෂාංග වෙනස් කිරීමට, තාවකාලිකව නැවැත්වීමට හෝ නතර කිරීමට අපට හැකිය.",
        ],
      },
      {
        id: "liability",
        heading: "වගකීම් සීමා කිරීම",
        blocks: [
          "ශ්‍රී ලංකාවේ නීති මගින් අවසර දී ඇති උපරිම මට්ටමට:",
          {
            list: [
              "සේවාවේ ගණනය කිරීම් හෝ නිෂ්පාදන තොරතුරු භාවිත කර ඔබ ගන්නා මූල්‍ය තීරණවලින් ඇති වන පාඩු සඳහා අපි වගකියනු නොලැබේ;",
              "වක්‍ර හෝ ප්‍රතිවිපාක පාඩු, හෝ ලාභ, ඉතිරිකිරීම් හෝ අවස්ථා අහිමි වීම සඳහා අපි වගකියනු නොලැබේ;",
              "අප සබැඳි දෙන තෙවන පාර්ශ්ව වෙබ් අඩවි සඳහා අපි වගකියනු නොලැබේ.",
            ],
          },
          "නීතියෙන් සීමා කළ නොහැකි කිසිදු වගකීමක් — පාරිභෝගිකයෙකු ලෙස ඔබේ අයිතිවාසිකම් ද ඇතුළුව — මෙම නියමවල කිසිවකින් සීමා නොවේ.",
        ],
      },
      {
        id: "ending",
        heading: "භාවිතය අවසන් කිරීම",
        blocks: [
          "ඔබට ඕනෑම වේලාවක සේවාව භාවිත කිරීම නතර කර ඔබේ ගිණුම මකා දැමිය හැකිය. ඔබ මෙම නියම බරපතල ලෙස හෝ නැවත නැවත කඩ කරන්නේ නම්, හෝ අපි සේවාව වසා දමන්නේ නම්, ඔබේ ප්‍රවේශය අත්හිටුවීමට හෝ අවසන් කිරීමට අපට හැකිය; සාධාරණ අවස්ථාවලදී, ඔබට පළමුව ඔබේ දත්ත බාගත කර ගත හැකි වන පරිදි අපි කල්තියා දැනුම් දෙන්නෙමු.",
        ],
      },
      {
        id: "governing-law",
        heading: "පාලන නීතිය",
        blocks: [
          "මෙම නියම ශ්‍රී ලංකා ප්‍රජාතාන්ත්‍රික සමාජවාදී ජනරජයේ නීතිවලට යටත් වේ. ආරවුල් ශ්‍රී ලංකාවේ අධිකරණවල අධිකරණ බලයට යටත් වේ [[නිශ්චිත අධිකරණය — නීති උපදේශකයෙකු විසින් තහවුරු කළ යුතුය]].",
        ],
      },
      {
        id: "changes",
        heading: "මෙම නියමවල වෙනස්කම්",
        blocks: [
          "අපට මෙම නියම යාවත්කාලීන කළ හැකිය. ඉහළින් ඇති දිනය නවතම අනුවාදය පෙන්වයි. සැලකිය යුතු වෙනස්කම් සඳහා, ඒවා බලාත්මක වීමට පෙර අපි ගිණුම් හිමියන්ට විද්‍යුත් තැපෑලෙන් හෝ වෙබ් අඩවියේ දැනුම්දීමකින් දන්වන්නෙමු. ඉන් පසුවත් සේවාව භාවිත කිරීම යනු ඔබ යාවත්කාලීන කළ නියම පිළිගන්නා බවයි.",
        ],
      },
      {
        id: "contact",
        heading: "සම්බන්ධ වන්න",
        blocks: [`මෙම නියම පිළිබඳ ප්‍රශ්න: ${SI_CONTACT}.`],
      },
    ],
  },

  ta: {
    title: "பயன்பாட்டு விதிமுறைகள்",
    summary:
      "LankaSave-ஐப் பயன்படுத்துவதற்கான விதிகள் — அதன் கணக்கீடுகள் நிதி ஆலோசனை அல்ல, எடுத்துக்காட்டுகள் மட்டுமே என்ற முக்கியமான நினைவூட்டலுடன்.",
    highlights: [
      "LankaSave ஓர் இலவசத் திட்டமிடல் கருவி. அதன் முடிவுகள் உங்கள் உள்ளீடுகள் மற்றும் அனுமானங்களை அடிப்படையாகக் கொண்ட எடுத்துக்காட்டுகள் — நிதி ஆலோசனை அல்ல.",
      "தயாரிப்பு வீதங்களும் நிபந்தனைகளும் திகதியிடப்பட்ட பட நிலைகள் (snapshots). முடிவெடுப்பதற்கு முன், தற்போதைய விவரங்களை எப்போதும் வங்கி அல்லது வழங்குநரிடம் உறுதிப்படுத்துங்கள்.",
      "இணையதளத்தைச் சட்டப்பூர்வமாகப் பயன்படுத்துங்கள்; உங்கள் கணக்கைப் பாதுகாப்பாக வைத்திருங்கள்.",
      "இந்த விதிமுறைகள் இலங்கைச் சட்டங்களால் நிர்வகிக்கப்படுகின்றன.",
    ],
    sections: [
      {
        id: "about",
        heading: "இந்த விதிமுறைகள் பற்றி",
        blocks: [
          `${TA_OPERATOR}, ${TA_ADDRESS} ஆல் இயக்கப்படும் LankaSave இணையதளத்தை (“சேவை”) நீங்கள் பயன்படுத்துவதற்கு இந்த விதிமுறைகள் பொருந்தும். சேவையைப் பயன்படுத்துவதன் மூலம் இவற்றை ஏற்றுக்கொள்கிறீர்கள். நீங்கள் ஏற்காவிட்டால், தயவுசெய்து அதைப் பயன்படுத்த வேண்டாம்.`,
          "தனிப்பட்ட தரவை நாங்கள் எவ்வாறு கையாளுகிறோம் என்பதை எங்கள் தனியுரிமைக் கொள்கை விளக்குகிறது; அது இந்த விதிமுறைகளின் ஒரு பகுதியாகும்.",
        ],
      },
      {
        id: "not-advice",
        heading: "நிதி ஆலோசனை அல்ல",
        blocks: [
          "சேமிப்பு இலக்குகளை ஆராய LankaSave உதவுகிறது. இது நிதி, முதலீடு, வரி அல்லது சட்ட ஆலோசனை வழங்குவதில்லை; நாங்கள் உரிமம் பெற்ற முதலீட்டு ஆலோசகரோ, வங்கியோ, தரகரோ அல்ல.",
          {
            list: [
              "கணக்கீடுகள் எடுத்துக்காட்டுகள் மட்டுமே. அவை நீங்கள் உள்ளிடும் தொகைகள் மற்றும் வருமான அனுமானங்களைச் சார்ந்தவை, எளிமைப்படுத்தப்பட்ட முறைகளைப் பயன்படுத்துகின்றன; வேறுவிதமாகக் குறிப்பிடப்படாவிட்டால், பெரும்பாலான வரிகளும் கட்டணங்களும் சேர்க்கப்படவில்லை.",
              "தயாரிப்புத் தகவல் (வீதங்கள், குறைந்தபட்சத் தொகைகள், நிபந்தனைகள்) பொது மூலங்களிலிருந்து சேகரிக்கப்பட்ட, திகதியிடப்பட்ட பட நிலை (snapshot). அது காலாவதியானதாகவோ முழுமையற்றதாகவோ இருக்கலாம். செயல்படுவதற்கு முன் எப்போதும் வழங்குநரிடம் நேரடியாக உறுதிப்படுத்துங்கள்.",
              "கடந்தகால அல்லது அறிவிக்கப்பட்ட வீதங்கள் எதிர்கால வருமானத்திற்கு உத்தரவாதம் அல்ல. காப்புறுதி செய்யப்பட்ட வைப்புகள் தவிர்ந்த பிற முதலீடுகளின் மதிப்பு குறையக்கூடும்.",
              "இணையதளத்தில் உள்ள எதுவும் எந்தத் தயாரிப்பையும் வாங்குவதற்கான சலுகையோ, பரிந்துரையோ, அழைப்போ அல்ல. ஒரு வழங்குநர் பட்டியலிடப்பட்டிருப்பது, அது LankaSave-ஐ அங்கீகரிக்கிறது அல்லது அதனுடன் இணைந்தது என்று பொருளல்ல.",
            ],
          },
          "உங்கள் நிதி முடிவுகளுக்கு நீங்களே பொறுப்பு. உங்கள் சூழ்நிலைக்கு ஏற்ப, தகுதிவாய்ந்த நிபுணரிடம் ஆலோசனை பெறுவதைக் கருத்தில் கொள்ளுங்கள்.",
        ],
      },
      {
        id: "accounts",
        heading: "கணக்குகள்",
        blocks: [
          {
            list: [
              "நீங்கள் கட்டுப்படுத்தும் உண்மையான மின்னஞ்சல் முகவரியை வழங்கி, அதைச் சரிபார்க்க வேண்டும்.",
              "உங்கள் கடவுச்சொல்லை இரகசியமாக வைத்திருங்கள்; உங்கள் கணக்கைப் பகிர வேண்டாம். உங்கள் கணக்கின் கீழ் நடைபெறும் செயல்பாடுகளுக்கு நீங்களே பொறுப்பு.",
              `உங்கள் கணக்கு தவறாகப் பயன்படுத்தப்பட்டதாக நீங்கள் கருதினால், ${TA_CONTACT} இல் உடனே எங்களுக்குத் தெரிவியுங்கள்.`,
              "கணக்குகள் 18 வயது அல்லது அதற்கு மேற்பட்டவர்களுக்கானவை.",
              "கணக்குப் பக்கத்திலிருந்து எந்த நேரத்திலும் உங்கள் கணக்கை நீக்கலாம்.",
            ],
          },
        ],
      },
      {
        id: "acceptable-use",
        heading: "ஏற்கத்தக்க பயன்பாடு",
        blocks: [
          "பின்வருவனவற்றைச் செய்ய மாட்டீர்கள் என ஒப்புக்கொள்கிறீர்கள்:",
          {
            list: [
              "எந்தச் சட்டத்தையும் மீறுதல், அல்லது மோசடிக்குச் சேவையைப் பயன்படுத்துதல்;",
              "பிறரின் கணக்குகள் அல்லது தரவை, அல்லது உங்களுக்கு அனுமதி இல்லாத சேவைப் பகுதிகளை அணுக முயலுதல்;",
              "எங்கள் அனுமதியின்றிச் சேவையின் பாதுகாப்பை ஆய்வு செய்தல், ஸ்கேன் செய்தல் அல்லது சோதித்தல், அல்லது அதன் செயல்பாட்டில் குறுக்கிடுதல் (உதாரணமாக அதிகச் சுமையேற்றுதல்);",
              "கணக்குகளை உருவாக்க, மொத்தமாகக் கோரிக்கைகளை அனுப்ப அல்லது இணையதள உள்ளடக்கத்தைப் பெருமளவில் நகலெடுக்க போட்கள் அல்லது ஸ்கிரிப்ட்களைப் பயன்படுத்துதல்;",
              "தீங்கிழைக்கும் குறியீட்டைப் பதிவேற்றுதல், அல்லது பிறரின் தனிப்பட்ட தரவை அவர்களின் அனுமதியின்றி உள்ளிடுதல்;",
              "LankaSave-இன் முடிவுகளை நிதி ஆலோசனையாகவோ, எங்களிடமிருந்து வராதபோது எங்களிடமிருந்து வந்ததாகவோ காட்டுதல்.",
            ],
          },
          "இந்த விதிகளை மீறும் கணக்குகளை இடைநிறுத்தவோ மூடவோ, அத்தகைய உள்ளடக்கத்தை அகற்றவோ எங்களுக்கு உரிமை உண்டு.",
        ],
      },
      {
        id: "content",
        heading: "உங்கள் திட்டங்களும் எங்கள் உள்ளடக்கமும்",
        blocks: [
          "நீங்கள் சேமிக்கும் திட்டங்கள் உங்களுடையவையே. உங்களுக்குச் சேவையை வழங்குவதற்காக மட்டுமே அவற்றைச் சேமித்துச் செயலாக்க எங்களை அனுமதிக்கிறீர்கள்.",
          "இணையதளத்தின் உரை, வழிகாட்டிகள், கணக்கீடுகள், வடிவமைப்பு மற்றும் இலச்சினை LankaSave அல்லது அதன் உரிமம் வழங்குநர்களுக்குச் சொந்தமானவை. உங்கள் சொந்த, வணிக நோக்கமற்ற திட்டமிடலுக்கு அவற்றைப் பயன்படுத்தலாம். வங்கி மற்றும் தயாரிப்புப் பெயர்கள் அவற்றின் உரிமையாளர்களுக்குச் சொந்தமானவை.",
        ],
      },
      {
        id: "availability",
        heading: "சேவையின் கிடைப்பும் மாற்றங்களும்",
        blocks: [
          "LankaSave-ஐக் கிடைக்கக்கூடியதாகவும் துல்லியமாகவும் வைத்திருக்க முயல்கிறோம், ஆனால் அது “உள்ளபடியே” மற்றும் “கிடைக்கும்படியே” வழங்கப்படுகிறது. பிழைகளைத் திருத்த அல்லது பாதுகாப்பை மேம்படுத்த போன்ற காரணங்களுக்காக, எந்த நேரத்திலும் அம்சங்களை மாற்றலாம், இடைநிறுத்தலாம் அல்லது நிறுத்தலாம்.",
        ],
      },
      {
        id: "liability",
        heading: "பொறுப்பு வரம்பு",
        blocks: [
          "இலங்கைச் சட்டங்கள் அனுமதிக்கும் முழு அளவிற்கு:",
          {
            list: [
              "சேவையின் கணக்கீடுகள் அல்லது தயாரிப்புத் தகவலைப் பயன்படுத்தி நீங்கள் எடுக்கும் நிதி முடிவுகளால் ஏற்படும் இழப்புகளுக்கு நாங்கள் பொறுப்பல்ல;",
              "மறைமுக அல்லது விளைவு சார்ந்த இழப்புகளுக்கோ, இலாபம், சேமிப்பு அல்லது வாய்ப்பு இழப்புக்கோ நாங்கள் பொறுப்பல்ல;",
              "நாங்கள் இணைப்புக் கொடுக்கும் மூன்றாம் தரப்பு இணையதளங்களுக்கு நாங்கள் பொறுப்பல்ல.",
            ],
          },
          "சட்டத்தால் வரம்பிட முடியாத எந்தப் பொறுப்பையும் — நுகர்வோராக உங்கள் உரிமைகள் உட்பட — இந்த விதிமுறைகளில் உள்ள எதுவும் வரம்பிடாது.",
        ],
      },
      {
        id: "ending",
        heading: "பயன்பாட்டை முடித்தல்",
        blocks: [
          "எந்த நேரத்திலும் சேவையைப் பயன்படுத்துவதை நிறுத்தி உங்கள் கணக்கை நீக்கலாம். நீங்கள் இந்த விதிமுறைகளைக் கடுமையாக அல்லது மீண்டும் மீண்டும் மீறினால், அல்லது நாங்கள் சேவையை மூடினால், உங்கள் அணுகலை இடைநிறுத்தலாம் அல்லது முடிக்கலாம்; நியாயமான சந்தர்ப்பங்களில், முதலில் உங்கள் தரவைப் பதிவிறக்கிக்கொள்ளும் வகையில் முன்கூட்டியே அறிவிப்போம்.",
        ],
      },
      {
        id: "governing-law",
        heading: "ஆளும் சட்டம்",
        blocks: [
          "இந்த விதிமுறைகள் இலங்கை ஜனநாயக சோசலிசக் குடியரசின் சட்டங்களால் நிர்வகிக்கப்படுகின்றன. தகராறுகள் இலங்கை நீதிமன்றங்களின் நியாயாதிக்கத்திற்கு உட்பட்டவை [[குறிப்பிட்ட நீதிமன்றம் — சட்ட ஆலோசகரால் உறுதிப்படுத்தப்பட வேண்டும்]].",
        ],
      },
      {
        id: "changes",
        heading: "இந்த விதிமுறைகளில் மாற்றங்கள்",
        blocks: [
          "இந்த விதிமுறைகளை நாங்கள் புதுப்பிக்கலாம். மேலே உள்ள திகதி சமீபத்திய பதிப்பைக் காட்டுகிறது. குறிப்பிடத்தக்க மாற்றங்களுக்கு, அவை நடைமுறைக்கு வருவதற்கு முன் கணக்கு வைத்திருப்பவர்களுக்கு மின்னஞ்சல் மூலமோ இணையதள அறிவிப்பு மூலமோ தெரிவிப்போம். அதன் பிறகும் சேவையைப் பயன்படுத்துவது, புதுப்பிக்கப்பட்ட விதிமுறைகளை ஏற்றுக்கொள்வதாகும்.",
        ],
      },
      {
        id: "contact",
        heading: "தொடர்பு",
        blocks: [`இந்த விதிமுறைகள் பற்றிய கேள்விகள்: ${TA_CONTACT}.`],
      },
    ],
  },
};

/**
 * The financial disclaimer.
 *
 * The plan this site was specified from lists it as a page, and it is one — but
 * the short version also renders inline beneath every calculator result and
 * every guide (`dict.hero.disclaimer`, `guidesI18n`), because a disclaimer a
 * reader has to navigate to is one they will not read. This page is the long
 * form, for the footer link and for anyone who wants the whole position.
 *
 * The `promise` section is not boilerplate and is not here for legal cover. A
 * security review of this project ranked a scam clone — someone copying these
 * guides and this rate table onto a lookalike domain and adding a page that
 * asks for a "processing fee" — as the single most likely way LankaSave causes
 * real harm to a real person. Nothing in the code can prevent or detect that.
 * One plainly stated promise can: a clone that asks for money is then
 * self-evidently not us, and the reader has something concrete to check
 * against.
 */
export const disclaimerContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Financial disclaimer",
    summary:
      "What LankaSave is, what it is not, and the one promise that lets you tell a fake LankaSave from this one.",
    highlights: [
      "Educational information and calculators. Not financial advice, and not a recommendation to buy anything.",
      // The same sentence the footer carries on every page, read from one place.
      legalUi.en.promise,
      "Every rate shown carries the provider's own source link and the date it was last read. Confirm it with the provider before you act.",
      "The decision, and its consequences, are yours. For advice about your own situation, see a licensed professional.",
    ],
    sections: [
      {
        id: "what-this-is",
        heading: "What LankaSave is",
        blocks: [
          "LankaSave is a free, independent website that explains how saving and investing work in Sri Lanka. It has three parts: written guides, calculators you drive with your own numbers, and a small dated snapshot of rates that providers have published themselves.",
          "Everything here is general information. It is written for anyone, which is exactly why it cannot be right for everyone: it knows nothing about your income, your debts, your dependants, your tax position or how soon you might need the money.",
        ],
      },
      {
        id: "what-this-is-not",
        heading: "What LankaSave is not",
        blocks: [
          "LankaSave is not a bank, a finance company, a broker, a fund manager, a custodian, or a licensed investment adviser, and it is not licensed or supervised as any of those by the Central Bank of Sri Lanka or the Securities and Exchange Commission of Sri Lanka.",
          {
            list: [
              "It does not give financial, investment, tax or legal advice.",
              "It does not recommend a provider, a product or a purchase.",
              "It does not accept, hold, invest or transfer anyone's money.",
              "It does not open accounts, buy or sell anything, or act on your behalf.",
              "It does not guarantee a return, and no figure on this site is a promise about the future.",
            ],
          },
          "If a page here ever reads like a recommendation, treat that as a drafting fault on our side rather than advice — and tell us, using the contact page.",
        ],
      },
      {
        id: "promise",
        heading: "What we will never ask you for",
        blocks: [
          "This matters more than anything else on this page, so it is stated plainly:",
          {
            list: [
              "LankaSave will never ask you to pay a fee, a deposit, a commission or a charge of any kind.",
              "LankaSave will never ask for your NIC number, bank account number, card number, PIN, OTP or online banking password.",
              "LankaSave will never telephone, message or email you first to offer you a loan, an investment, a refund or a prize.",
              "LankaSave has no agents, no representatives and no partners authorised to ask you for any of the above on its behalf.",
            ],
          },
          "So if anything claiming to be LankaSave asks you for money or for those details, it is not us — whatever the website, the logo or the name looks like. Our guides and our rate table are public, which means anyone can copy them onto a site of their own; a copied page can look exactly right and still be a trap. The asking is the tell.",
          "Check the address in your browser before you trust a page, and if you find a site using this name to ask people for money, please report it through our contact page so we can warn others.",
        ],
      },
      {
        id: "about-the-numbers",
        heading: "About the numbers",
        blocks: [
          "Calculator results are illustrations built entirely from the figures and assumptions you enter. Change an assumption and the answer changes — which is the point of them. They are not forecasts, and none of them is an official projection.",
          "Rates are shown as snapshots, each with a link to the provider's own page and the date somebody last read it there. A rate can change the day after it is read, and a checked date is a record of when it was true, not a promise that it still is.",
          "Unless a page says otherwise, figures are before tax and before fees. Withholding tax on deposit interest, a fund's management fee, early-withdrawal penalties and bank charges all reduce what you actually keep.",
        ],
      },
      {
        id: "your-decision",
        heading: "The decision is yours",
        blocks: [
          "Nothing here removes your own judgement from the decision, and nothing here transfers its consequences to us. Before you commit money, confirm the current terms with the provider in writing, and consider advice from a licensed professional who can look at your whole position.",
          "We try hard to be accurate and to show our sources, but we cannot promise that every figure on every page is current or free of error, and we are not liable for a decision made on the strength of one. Where a figure here and the provider's own disclosure disagree, the provider's is the one that counts.",
        ],
      },
    ],
  },
  si: {
    title: "මූල්‍ය වගකීම් ප්‍රතික්ෂේපය",
    summary:
      "LankaSave කුමක්ද, කුමක් නොවේද, සහ ව්‍යාජ LankaSave එකක් මෙයින් වෙන් කර හඳුනාගත හැකි එකම පොරොන්දුව.",
    highlights: [
      "අධ්‍යාපනික තොරතුරු සහ ගණක යන්ත්‍ර. මූල්‍ය උපදෙස් නොවේ, කිසිවක් මිලදී ගැනීමට නිර්දේශයක්ද නොවේ.",
      legalUi.si.promise,
      "පෙන්වන සෑම අනුපාතයක් සමඟම සැපයුම්කරුගේම මූලාශ්‍ර සබැඳිය සහ එය අවසන් වරට කියවූ දිනය ඇත. ක්‍රියා කිරීමට පෙර සැපයුම්කරු සමඟ තහවුරු කරගන්න.",
      "තීරණය සහ එහි ප්‍රතිවිපාක ඔබේය. ඔබේම තත්වය ගැන උපදෙස් සඳහා බලපත්‍රලාභී වෘත්තිකයෙකු හමුවන්න.",
    ],
    sections: [
      {
        id: "what-this-is",
        heading: "LankaSave කුමක්ද",
        blocks: [
          "LankaSave යනු ශ්‍රී ලංකාවේ ඉතිරි කිරීම සහ ආයෝජනය කෙසේ ක්‍රියා කරන්නේද යන්න පැහැදිලි කරන නොමිලේ, ස්වාධීන වෙබ් අඩවියකි. එහි කොටස් තුනක් ඇත: ලිඛිත මාර්ගෝපදේශ, ඔබේම සංඛ්‍යා යොදා ඔබම ක්‍රියාත්මක කරන ගණක යන්ත්‍ර, සහ සැපයුම්කරුවන් විසින්ම ප්‍රකාශ කර ඇති අනුපාතවල කුඩා, දින සහිත සටහනක්.",
          "මෙහි ඇති සියල්ල සාමාන්‍ය තොරතුරුය. එය කවුරුත් සඳහා ලියා ඇති අතර, හරියටම ඒ නිසාම එය සැමට නිවැරදි විය නොහැක: එය ඔබේ ආදායම, ඔබේ ණය, ඔබ මත යැපෙන්නන්, ඔබේ බදු තත්වය, හෝ ඔබට මුදල් කොපමණ ඉක්මනින් අවශ්‍ය විය හැකිද යන්න ගැන කිසිවක් නොදනී.",
        ],
      },
      {
        id: "what-this-is-not",
        heading: "LankaSave කුමක් නොවේද",
        blocks: [
          "LankaSave බැංකුවක්, මූල්‍ය සමාගමක්, තැරැව්කරුවෙක්, අරමුදල් කළමනාකරුවෙක්, භාරකරුවෙක්, හෝ බලපත්‍රලාභී ආයෝජන උපදේශකයෙක් නොවේ; ශ්‍රී ලංකා මහ බැංකුව හෝ ශ්‍රී ලංකා සුරැකුම්පත් හා විනිමය කොමිෂන් සභාව විසින් ඒ කිසිවක් ලෙස බලපත්‍ර ලබා දී හෝ අධීක්ෂණය කර ද නැත.",
          {
            list: [
              "එය මූල්‍ය, ආයෝජන, බදු හෝ නීතිමය උපදෙස් ලබා නොදේ.",
              "එය සැපයුම්කරුවෙක්, නිෂ්පාදනයක් හෝ මිලදී ගැනීමක් නිර්දේශ නොකරයි.",
              "එය කිසිවකුගේ මුදල් භාර නොගනී, රඳවා නොගනී, ආයෝජන නොකරයි, හෝ මාරු නොකරයි.",
              "එය ගිණුම් නොඅරියි, කිසිවක් මිලදී නොගනී හෝ නොවිකුණයි, හෝ ඔබ වෙනුවෙන් ක්‍රියා නොකරයි.",
              "එය ප්‍රතිලාභයක් සහතික නොකරයි, සහ මෙම අඩවියේ කිසිදු සංඛ්‍යාවක් අනාගතය ගැන පොරොන්දුවක් නොවේ.",
            ],
          },
          "මෙහි පිටුවක් කවදා හෝ නිර්දේශයක් සේ කියවේ නම්, එය උපදෙසක් ලෙස නොව අපේ පැත්තෙන් වූ ලිවීමේ දෝෂයක් ලෙස සලකන්න — සහ සම්බන්ධ වීමේ පිටුව හරහා අපට දන්වන්න.",
        ],
      },
      {
        id: "promise",
        heading: "අපි කිසිදා ඔබගෙන් නොඉල්ලන දේ",
        blocks: [
          "මෙම පිටුවේ අන් සියල්ලටම වඩා මෙය වැදගත් වන නිසා, එය සරලව කියනු ලැබේ:",
          {
            list: [
              "LankaSave කිසිදා ඔබගෙන් ගාස්තුවක්, තැන්පතුවක්, කොමිස් මුදලක් හෝ කිසිදු ආකාරයක අයකිරීමක් ගෙවන්නට නොකියයි.",
              "LankaSave කිසිදා ඔබේ ජාතික හැඳුනුම්පත් අංකය, බැංකු ගිණුම් අංකය, කාඩ්පත් අංකය, PIN, OTP හෝ අන්තර්ජාල බැංකුකරණ මුරපදය නොඉල්ලයි.",
              "LankaSave කිසිදා ණයක්, ආයෝජනයක්, මුදල් ආපසු ගෙවීමක් හෝ ත්‍යාගයක් ඉදිරිපත් කරන්නට ඔබට පළමුව දුරකථනයෙන්, පණිවිඩයකින් හෝ විද්‍යුත් තැපෑලෙන් සම්බන්ධ නොවේ.",
              "ඉහත කිසිවක් එහි නමින් ඔබගෙන් ඉල්ලීමට බලය ලත් නියෝජිතයන්, නියෝජිත ආයතන හෝ හවුල්කරුවන් LankaSaveට නැත.",
            ],
          },
          "එබැවින් LankaSave යැයි කියාගන්නා කිසිවක් ඔබගෙන් මුදල් හෝ එම විස්තර ඉල්ලන්නේ නම්, එය අපි නොවේ — වෙබ් අඩවිය, ලාංඡනය හෝ නම කෙසේ පෙනුණත්. අපේ මාර්ගෝපදේශ සහ අපේ අනුපාත වගුව ප්‍රසිද්ධියේ ඇත; ඒ කියන්නේ කවුරුත් ඒවා තමන්ගේ අඩවියකට පිටපත් කරගත හැකි බවය. පිටපත් කළ පිටුවක් හරියටම නිවැරදි සේ පෙනී සිටිය හැකි අතර තවමත් උගුලක් විය හැක. ඉල්ලීමම තමයි ලකුණ.",
          "පිටුවක් විශ්වාස කිරීමට පෙර ඔබේ බ්‍රව්සරයේ ලිපිනය පරීක්ෂා කරන්න; මෙම නම භාවිත කර මිනිසුන්ගෙන් මුදල් ඉල්ලන අඩවියක් හමු වුවහොත්, අනෙක් අයට අපට අවවාද කළ හැකි වනු පිණිස එය සම්බන්ධ වීමේ පිටුව හරහා වාර්තා කරන්න.",
        ],
      },
      {
        id: "about-the-numbers",
        heading: "සංඛ්‍යා ගැන",
        blocks: [
          "ගණක යන්ත්‍රවල ප්‍රතිඵල සම්පූර්ණයෙන්ම ඔබ ඇතුළත් කරන සංඛ්‍යා සහ උපකල්පන මත ගොඩනඟන නිදර්ශනයන්ය. උපකල්පනයක් වෙනස් කළ විට පිළිතුර වෙනස් වේ — ඒවායේ අරමුණ ඒයයි. ඒවා අනාවැකි නොවේ, ඒ කිසිවක් නිල පුරෝකථනයක්ද නොවේ.",
          "අනුපාත පෙන්වන්නේ සටහන් ලෙසය; සෑම එකක් සමඟම සැපයුම්කරුගේම පිටුවට සබැඳියක් සහ යමෙකු අවසන් වරට එය එහි කියවූ දිනය ඇත. අනුපාතයක් කියවූ ඊළඟ දිනයේම වෙනස් විය හැක; පරීක්ෂා කළ දිනය යනු එය සත්‍ය වූ කවදාද යන වාර්තාවකි, එය තවමත් සත්‍ය බවට පොරොන්දුවක් නොවේ.",
          "පිටුවක වෙනත් ලෙස සඳහන් නොකරන්නේ නම්, සංඛ්‍යා බදුවලට පෙර සහ ගාස්තුවලට පෙර ඒවාය. තැන්පතු පොලිය මත රඳවා ගැනීමේ බද්ද, අරමුදලක කළමනාකරණ ගාස්තුව, කලින් මුදල් ගැනීමේ දඩ සහ බැංකු අයකිරීම් යන සියල්ල ඔබට ඇත්තටම ඉතිරි වන ප්‍රමාණය අඩු කරයි.",
        ],
      },
      {
        id: "your-decision",
        heading: "තීරණය ඔබේය",
        blocks: [
          "මෙහි කිසිවක් තීරණයෙන් ඔබේම විනිශ්චය ඉවත් නොකරයි, සහ මෙහි කිසිවක් එහි ප්‍රතිවිපාක අපට පැවරීමක්ද නොවේ. මුදල් යෙදීමට පෙර, වත්මන් කොන්දේසි සැපයුම්කරුගෙන් ලිඛිතව තහවුරු කරගන්න, සහ ඔබේ මුළු තත්වය දෙස බැලිය හැකි බලපත්‍රලාභී වෘත්තිකයෙකුගේ උපදෙස් ගැනද සලකා බලන්න.",
          "නිවැරදි වීමටත් අපේ මූලාශ්‍ර පෙන්වීමටත් අපි මහත් උත්සාහයක් දරමු; එනමුත් සෑම පිටුවක සෑම සංඛ්‍යාවක්ම වත්මන් හෝ දෝෂ රහිත බවට පොරොන්දු විය නොහැකි අතර, එකක් මත පදනම්ව ගත් තීරණයකට අපි වගකිව යුතු ද නොවේ. මෙහි ඇති සංඛ්‍යාවක් සහ සැපයුම්කරුගේම හෙළිදරව්ව නොගැළපේ නම්, වලංගු වන්නේ සැපයුම්කරුගේ එකය.",
        ],
      },
    ],
  },
  ta: {
    title: "நிதி மறுப்பு அறிக்கை",
    summary:
      "LankaSave என்ன, என்ன அல்ல, போலியான LankaSave ஒன்றை இதிலிருந்து பிரித்தறியத் தரும் ஒரே உறுதிமொழி.",
    highlights: [
      "கல்வித் தகவலும் கணிப்பான்களும். நிதி ஆலோசனை அல்ல; எதையும் வாங்கும் பரிந்துரையும் அல்ல.",
      legalUi.ta.promise,
      "காட்டப்படும் ஒவ்வொரு வீதத்துடனும் வழங்குநரின் சொந்த மூலாதார இணைப்பும், அது கடைசியாக வாசிக்கப்பட்ட திகதியும் உள்ளது. செயல்படுவதற்கு முன் வழங்குநரிடம் உறுதிப்படுத்துங்கள்.",
      "முடிவும் அதன் விளைவுகளும் உங்களுடையவை. உங்கள் நிலை பற்றிய ஆலோசனைக்கு அனுமதி பெற்ற தொழில்முறை நிபுணரைச் சந்திக்கவும்.",
    ],
    sections: [
      {
        id: "what-this-is",
        heading: "LankaSave என்ன",
        blocks: [
          "LankaSave என்பது இலங்கையில் சேமிப்பும் முதலீடும் எவ்வாறு இயங்குகின்றன என்பதை விளக்கும் இலவச, சுதந்திரமான இணையத்தளம். இதில் மூன்று பகுதிகள்: எழுதப்பட்ட வழிகாட்டிகள், உங்கள் சொந்த எண்களால் நீங்களே இயக்கும் கணிப்பான்கள், வழங்குநர்களே வெளியிட்ட வீதங்களின் சிறிய, திகதியிடப்பட்ட பட்டியல்.",
          "இங்குள்ள அனைத்தும் பொதுவான தகவல். எல்லோருக்கும் என எழுதப்பட்டது; சரியாக அதே காரணத்தால் அது எல்லோருக்கும் பொருந்த முடியாது: உங்கள் வருமானம், கடன்கள், சார்ந்திருப்பவர்கள், வரி நிலை, எவ்வளவு விரைவில் உங்களுக்குப் பணம் தேவைப்படும் என்பன பற்றி அதற்கு எதுவும் தெரியாது.",
        ],
      },
      {
        id: "what-this-is-not",
        heading: "LankaSave என்ன அல்ல",
        blocks: [
          "LankaSave ஒரு வங்கியோ, நிதி நிறுவனமோ, தரகரோ, நிதி நிர்வாகியோ, பொறுப்பாளரோ, அனுமதி பெற்ற முதலீட்டு ஆலோசகரோ அல்ல; இலங்கை மத்திய வங்கியாலோ, இலங்கைப் பிணையங்கள் பரிவர்த்தனை ஆணைக்குழுவாலோ அவற்றில் எதுவாகவும் அனுமதி அளிக்கப்பட்டதோ மேற்பார்வை செய்யப்படுவதோ இல்லை.",
          {
            list: [
              "அது நிதி, முதலீடு, வரி அல்லது சட்ட ஆலோசனை வழங்குவதில்லை.",
              "அது ஒரு வழங்குநரையோ, தயாரிப்பையோ, வாங்குதலையோ பரிந்துரைப்பதில்லை.",
              "அது யாருடைய பணத்தையும் பெறுவதில்லை, வைத்திருப்பதில்லை, முதலீடு செய்வதில்லை, மாற்றுவதில்லை.",
              "அது கணக்குகளைத் திறப்பதில்லை, எதையும் வாங்குவதோ விற்பதோ இல்லை, உங்கள் சார்பாகச் செயல்படுவதும் இல்லை.",
              "அது வருமானத்தை உறுதிப்படுத்துவதில்லை; இந்தத் தளத்தின் எந்த எண்ணும் எதிர்காலம் பற்றிய உறுதிமொழி அல்ல.",
            ],
          },
          "இங்குள்ள ஒரு பக்கம் எப்போதாவது பரிந்துரையாகப் படித்தால், அதை ஆலோசனையாக அல்ல, எங்கள் தரப்பின் எழுத்துப் பிழையாகவே கருதுங்கள் — தொடர்புப் பக்கம் வழியாக எங்களுக்குத் தெரிவியுங்கள்.",
        ],
      },
      {
        id: "promise",
        heading: "நாங்கள் ஒருபோதும் உங்களிடம் கேட்காதவை",
        blocks: [
          "இந்தப் பக்கத்தின் மற்ற எல்லாவற்றையும் விட இது முக்கியம்; எனவே இது தெளிவாகச் சொல்லப்படுகிறது:",
          {
            list: [
              "LankaSave ஒருபோதும் உங்களிடம் கட்டணமோ, வைப்போ, தரகுப் பணமோ, எந்த வகையான செலவோ செலுத்தச் சொல்வதில்லை.",
              "LankaSave ஒருபோதும் உங்கள் தேசிய அடையாள அட்டை இலக்கம், வங்கிக் கணக்கு இலக்கம், அட்டை இலக்கம், PIN, OTP அல்லது இணைய வங்கிக் கடவுச்சொல்லைக் கேட்பதில்லை.",
              "LankaSave ஒருபோதும் கடன், முதலீடு, பணத் திரும்பல் அல்லது பரிசு வழங்குவதற்காக உங்களை முதலில் தொலைபேசியிலோ, செய்தியிலோ, மின்னஞ்சலிலோ தொடர்பு கொள்வதில்லை.",
              "மேற்சொன்ன எதையும் அதன் பெயரில் உங்களிடம் கேட்க அதிகாரம் பெற்ற முகவர்கள், பிரதிநிதிகள், கூட்டாளிகள் LankaSave-க்கு இல்லை.",
            ],
          },
          "எனவே LankaSave என்று கூறிக்கொள்ளும் எதுவும் உங்களிடம் பணமோ அந்த விவரங்களோ கேட்டால், அது நாங்கள் அல்ல — இணையத்தளம், சின்னம், பெயர் எப்படித் தோன்றினாலும். எங்கள் வழிகாட்டிகளும் வீதப் பட்டியலும் பகிரங்கமானவை; அதாவது யாரும் அவற்றைத் தங்கள் தளத்திற்குப் படியெடுக்க முடியும். படியெடுக்கப்பட்ட பக்கம் சரியாகவே தோன்றியும் ஒரு பொறியாக இருக்கலாம். கேட்பதுதான் அடையாளம்.",
          "ஒரு பக்கத்தை நம்புவதற்கு முன் உங்கள் உலாவியில் உள்ள முகவரியைப் பாருங்கள்; இந்தப் பெயரைப் பயன்படுத்தி மக்களிடம் பணம் கேட்கும் தளம் ஒன்றைக் கண்டால், மற்றவர்களை எச்சரிக்க எங்களுக்கு உதவும்படி தொடர்புப் பக்கம் வழியாக அதைத் தெரிவியுங்கள்.",
        ],
      },
      {
        id: "about-the-numbers",
        heading: "எண்கள் பற்றி",
        blocks: [
          "கணிப்பான்களின் முடிவுகள் நீங்கள் இடும் எண்களையும் ஊகங்களையும் முற்றிலுமாக அடிப்படையாகக் கொண்ட எடுத்துக்காட்டுகள். ஒரு ஊகத்தை மாற்றினால் விடை மாறும் — அதுவே அவற்றின் நோக்கம். அவை முன்னறிவிப்புகள் அல்ல; அவற்றில் எதுவும் அதிகாரபூர்வ முன்கணிப்பும் அல்ல.",
          "வீதங்கள் திகதியிடப்பட்ட பட்டியலாகவே காட்டப்படுகின்றன; ஒவ்வொன்றுடனும் வழங்குநரின் சொந்தப் பக்கத்திற்கான இணைப்பும், யாரோ கடைசியாக அதை அங்கு வாசித்த திகதியும் உள்ளது. ஒரு வீதம் வாசிக்கப்பட்ட அடுத்த நாளே மாறலாம்; சரிபார்த்த திகதி என்பது அது எப்போது உண்மையாக இருந்தது என்ற பதிவு, அது இன்னும் உண்மை என்ற உறுதிமொழி அல்ல.",
          "ஒரு பக்கம் வேறுவிதமாகச் சொல்லாவிட்டால், எண்கள் வரிக்கு முன்னும் கட்டணங்களுக்கு முன்னுமானவை. வைப்பு வட்டிமீதான நிறுத்தி வைக்கும் வரி, நிதியின் நிர்வாகக் கட்டணம், முன்னதாகப் பணம் எடுப்பதற்கான அபராதம், வங்கிக் கட்டணங்கள் — அனைத்தும் உங்களுக்கு உண்மையில் மிஞ்சுவதைக் குறைக்கின்றன.",
        ],
      },
      {
        id: "your-decision",
        heading: "முடிவு உங்களுடையது",
        blocks: [
          "இங்குள்ள எதுவும் முடிவிலிருந்து உங்கள் சொந்த பகுத்தறிவை நீக்குவதில்லை; இங்குள்ள எதுவும் அதன் விளைவுகளை எங்களுக்கு மாற்றுவதும் இல்லை. பணத்தை ஈடுபடுத்துவதற்கு முன், தற்போதைய நிபந்தனைகளை வழங்குநரிடம் எழுத்து மூலம் உறுதிப்படுத்துங்கள்; உங்கள் முழு நிலையையும் பார்க்கக்கூடிய அனுமதி பெற்ற தொழில்முறை நிபுணரின் ஆலோசனையையும் கருத்தில் கொள்ளுங்கள்.",
          "துல்லியமாக இருக்கவும் எங்கள் மூலாதாரங்களைக் காட்டவும் நாங்கள் கடுமையாக முயல்கிறோம்; எனினும் ஒவ்வொரு பக்கத்திலும் ஒவ்வொரு எண்ணும் தற்போதையது அல்லது பிழையற்றது என உறுதியளிக்க முடியாது; ஒன்றை நம்பி எடுக்கப்பட்ட முடிவுக்கு நாங்கள் பொறுப்பாளிகளும் அல்ல. இங்குள்ள எண்ணும் வழங்குநரின் சொந்த வெளிப்படுத்தலும் முரண்பட்டால், செல்லுபடியாவது வழங்குநரின் எண்ணே.",
        ],
      },
    ],
  },
};
