// The UI strings used by the guide index and article pages, and the lookup that
// puts a guide into the reader's language.
//
// The translated prose itself lives in ./guides/translations — one file per
// locale — and the glossary every translation keeps to is in that folder's
// types.ts. The English text in ./guides is authoritative.

import type { Guide } from "./guides";
import { getGuide } from "./guides";
import { si } from "./guides/translations/si";
import { ta } from "./guides/translations/ta";
import type { GuideTranslation } from "./guides/translations/types";
import type { Locale } from "./i18n/locale";

export type { GuideTranslation };

export type TranslatedLocale = Exclude<Locale, "en">;

export interface GuideUiStrings {
  learningGuides: string;
  indexIntro: string;
  minRead: string; // "{n}" replaced at render time
  backToGuides: string;
  moreGuides: string;
  disclaimer: string;
  reviewNotice: string;
  /** Heading above a sourced guide's reference list. */
  sourcesHeading: string;
  /** "{date}" replaced with the day the source was last read. */
  checkedOn: string;
}

export const guideUi: Record<Locale, GuideUiStrings> = {
  en: {
    learningGuides: "Learning guides",
    indexIntro:
      "Original, Sri Lanka-specific explanations, written to be read once and still be accurate a year from now — not a thin page generated for every possible search term.",
    minRead: "{n} min read",
    backToGuides: "← Learning guides",
    moreGuides: "More guides",
    disclaimer:
      "Original, Sri Lanka-specific explanation — not personalized financial advice, and not a substitute for checking current rates, tax rules and product terms with your provider.",
    reviewNotice:
      "Machine-assisted translation — awaiting review by a native speaker. The English version is authoritative.",
    sourcesHeading: "Sources",
    checkedOn: "read {date}",
  },
  si: {
    learningGuides: "ඉගෙනුම් මාර්ගෝපදේශ",
    indexIntro:
      "ශ්‍රී ලංකාවට විශේෂිත, මුල් පැහැදිලි කිරීම් — එක් වරක් කියවා, වසරකට පසුවත් නිවැරදිව පවතින ලෙස ලියා ඇත; හැකි සෑම සෙවුම් පදයක් සඳහාම නිපදවූ තුනී පිටු නොවේ.",
    minRead: "විනාඩි {n} කියවීමක්",
    backToGuides: "← ඉගෙනුම් මාර්ගෝපදේශ",
    moreGuides: "තවත් මාර්ගෝපදේශ",
    disclaimer:
      "ශ්‍රී ලංකාවට විශේෂිත, මුල් පැහැදිලි කිරීමකි — පුද්ගලීකරණය කළ මූල්‍ය උපදෙස් නොවන අතර, වත්මන් අනුපාත, බදු නීති සහ නිෂ්පාදන කොන්දේසි ඔබේ සැපයුම්කරු සමඟ පරීක්ෂා කිරීමට ආදේශකයක්ද නොවේ.",
    reviewNotice:
      "යන්ත්‍ර ආධාරයෙන් කළ පරිවර්තනයකි — සිංහල මව් භාෂාව කතා කරන්නෙකුගේ සමාලෝචනය සඳහා බලාපොරොත්තුවෙන් සිටී. ඉංග්‍රීසි සංස්කරණය බලයලත් සංස්කරණයයි.",
    sourcesHeading: "මූලාශ්‍ර",
    checkedOn: "{date} දින කියවන ලදි",
  },
  ta: {
    learningGuides: "கற்றல் வழிகாட்டிகள்",
    indexIntro:
      "இலங்கைக்கே உரிய, சுயமாக எழுதப்பட்ட விளக்கங்கள் — ஒருமுறை வாசித்தாலும் ஒரு வருடத்துக்குப் பின்னரும் சரியாக இருக்கும் வகையில் எழுதப்பட்டவை; சாத்தியமான ஒவ்வொரு தேடல் சொல்லுக்கும் உருவாக்கப்பட்ட மேலோட்டமான பக்கங்கள் அல்ல.",
    minRead: "{n} நிமிட வாசிப்பு",
    backToGuides: "← கற்றல் வழிகாட்டிகள்",
    moreGuides: "மேலும் வழிகாட்டிகள்",
    disclaimer:
      "இலங்கைக்கே உரிய, சுயமாக எழுதப்பட்ட விளக்கம் — இது தனிப்பட்ட நிதி ஆலோசனை அல்ல; தற்போதைய விகிதங்கள், வரி விதிகள், தயாரிப்பு நிபந்தனைகளை உங்கள் வழங்குநருடன் சரிபார்ப்பதற்கு மாற்றீடும் அல்ல.",
    reviewNotice:
      "இயந்திர உதவியுடன் செய்யப்பட்ட மொழிபெயர்ப்பு — தமிழ் தாய்மொழியாளர் ஒருவரின் மீளாய்வுக்காகக் காத்திருக்கிறது. ஆங்கிலப் பதிப்பே அதிகாரபூர்வமானது.",
    sourcesHeading: "மூலாதாரங்கள்",
    checkedOn: "{date} அன்று வாசிக்கப்பட்டது",
  },
};

export function formatMinRead(locale: Locale, minutes: number): string {
  return guideUi[locale].minRead.replace("{n}", String(minutes));
}
export const guideTranslations: Record<TranslatedLocale, Record<string, GuideTranslation>> = { si, ta };

/** Whether a full translation exists for this guide in this locale. */
export function isGuideTranslated(slug: string, locale: Locale): boolean {
  return locale !== "en" && Boolean(guideTranslations[locale][slug]);
}

/**
 * Returns the guide in the requested locale, falling back to English for the
 * whole guide or any missing field. Sections fall back individually when a
 * translation has fewer sections than the English source.
 */
export function localizeGuide(guide: Guide, locale: Locale): Guide {
  if (locale === "en") return guide;
  const t = guideTranslations[locale][guide.slug];
  if (!t) return guide;
  return {
    ...guide,
    title: t.title || guide.title,
    summary: t.summary || guide.summary,
    sections: guide.sections.map((section, i) => {
      const ts = t.sections?.[i];
      return {
        heading: ts?.heading || section.heading,
        body: ts?.body?.length ? ts.body : section.body,
      };
    }),
  };
}

export function getLocalizedGuide(slug: string, locale: Locale): Guide | undefined {
  const guide = getGuide(slug);
  return guide ? localizeGuide(guide, locale) : undefined;
}
