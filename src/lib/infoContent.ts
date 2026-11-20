// The four public trust pages — About, Methodology, Editorial policy and
// Contact — in English, Sinhala and Tamil. Owned by the publishing workstream,
// like ./legalContent.ts, and kept out of i18n/dictionary.ts on purpose: the
// locale layout hands the whole dictionary to every page, so page-length prose
// in there would ship with the home page too. A page reads one language here.
//
// HARD RULE, same as ./legalContent.ts and ./jsonLd.tsx: nothing on these pages
// may be invented. Every claim below is either visible elsewhere in this repo
// (products.ts provenance, calculator.ts arithmetic, plans.ts matching,
// guidesI18n.ts translation status) or a commitment about future behaviour.
// Deliberately absent, because there is no honest source for them: company
// registration number, office or postal address, telephone number, staff names,
// founding date, visitor or user numbers. The site is run by one person; the
// operator's legal name and registered address are left to the privacy policy,
// which already carries them as [[placeholders]] for the pre-launch review.
//
// The document shape, the UI strings (legalUi: "In short", "On this page",
// "Back to home") and the renderer are shared with the legal pages.
import type { Locale } from "./i18n/locale";
import type { LegalDocument } from "./legalContent";

// The site's one address, decided 2026-11-18: the same mailbox receives mail
// from readers AND sends the verification and password-reset emails
// (SMTP_USER / EMAIL_FROM in .env.example), so there is one inbox to watch and
// one reputation to keep. ./legalContent.ts prints the same address.
//
// TODO (before launch, not a guess): the mailbox itself does not exist yet. It
// is created in Plesk once lankasave.lk is on the subscription — docs/DEPLOY.md
// part D. The domain is .lk first, with .com added later and redirected to it,
// so this address stays as it is.
const CONTACT_EMAIL = "hello@lankasave.lk";

/** Footer labels for this group of pages. Short enough to live in a client bundle. */
export interface InfoNav {
  heading: string;
  about: string;
  methodology: string;
  editorial: string;
  contact: string;
}

export const infoNav: Record<Locale, InfoNav> = {
  en: {
    heading: "About this site",
    about: "About LankaSave",
    methodology: "Methodology",
    editorial: "Editorial policy",
    contact: "Contact",
  },
  si: {
    heading: "මෙම අඩවිය ගැන",
    about: "LankaSave ගැන",
    methodology: "ක්‍රමවේදය",
    editorial: "කර්තෘ ප්‍රතිපත්තිය",
    contact: "සම්බන්ධ වන්න",
  },
  ta: {
    heading: "இந்த இணையதளம் பற்றி",
    about: "LankaSave பற்றி",
    methodology: "முறையியல்",
    editorial: "ஆசிரியக் கொள்கை",
    contact: "தொடர்பு",
  },
};

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

export const aboutContent: Record<Locale, LegalDocument> = {
  en: {
    title: "About LankaSave",
    summary:
      "What LankaSave is, why it exists and who is behind it — a provider-neutral savings goal planner for Sri Lanka, built and run by one person.",
    highlights: [
      "A free goal planner for saving in rupees: enter your budget and your target, see an affordable monthly contribution, and compare dated deposit and savings rates.",
      "Provider-neutral. No bank, finance company or fund manager pays to appear here, and none has approved what you read.",
      "Run by one person — not a company, a newsroom or a team of analysts — and open about what is still unfinished.",
      "Published in Sinhala, English and Tamil, with the same figures and the same qualifications in all three.",
    ],
    sections: [
      {
        id: "what-it-is",
        heading: "What LankaSave is",
        blocks: [
          "LankaSave is a free goal planner for people saving in Sri Lankan rupees. You enter your income, your regular costs and what you are saving towards; it works out a monthly contribution you can afford, shows when that would reach the goal, and lists dated deposit and savings options you can compare.",
          {
            list: [
              "A budget-to-goal calculator that runs entirely in your browser — no sign-up, no NIC number, no bank credentials.",
              "A dated snapshot of Sri Lankan deposit and savings products, each row carrying the provider's own published rate page and the day it was read.",
              "Original learning guides that explain the words a provider uses — AER, maturity, withholding tax, liquidity — in plain language.",
            ],
          },
          "Everything is free to read, and the whole site is published in Sinhala, English and Tamil rather than in English with the other two bolted on.",
        ],
      },
      {
        id: "why",
        heading: "Why it exists",
        blocks: [
          "Comparing savings options in Sri Lanka usually means opening a dozen provider websites, finding a rate table or PDF that may be months old, and working out by hand whether a rate quoted one way can be compared with a rate quoted another. Most of the tools that offer to help are English-only, and many are run by someone who earns a commission on what you choose.",
          "LankaSave exists to do that boring part honestly: show every figure with the page it came from and the date it was read, turn a goal into a monthly amount you can actually afford, and say plainly when a number is an assumption rather than a promise. Where something cannot be verified, the site says so instead of filling the gap.",
        ],
      },
      {
        id: "who",
        heading: "Who runs it",
        blocks: [
          "LankaSave is built and run by one person. There is no newsroom, no team of analysts and no sales team, and nobody here is a licensed financial adviser or a registered investment broker.",
          "That limit is worth knowing. A one-person project rechecks rates by hand, publishes when the recheck is done, and answers email more slowly than a company with a support desk. In exchange, nothing on the site is shaped by an advertiser or a listing fee. The operator's legal name and registered address will be published in the privacy policy before launch.",
        ],
      },
      {
        id: "stage",
        heading: "Where the project is now",
        blocks: [
          "The site is still at the research and product-specification stage, and says so in the three places where it matters:",
          {
            list: [
              "The product figures are a limited snapshot of selected providers — not a live feed, and not a ranking of the whole market.",
              "The calculator's projections are illustrative arithmetic, not a forecast and not a promised return.",
              "Accounts and saved plans are built but switched off on this preview, and “LankaSave” is a working brand name: the domain, company-name and trademark checks are not finished.",
            ],
          },
          "The methodology page sets out exactly how the numbers are produced; the editorial policy sets out how the site is paid for.",
        ],
      },
      {
        id: "not",
        heading: "What LankaSave is not",
        blocks: [
          "LankaSave does not:",
          {
            list: [
              "give personal financial advice, or tell you which product to choose;",
              "open, hold, transfer or withdraw money, or connect to any bank account;",
              "ask for your NIC number, bank login, card number or passwords — never enter those here;",
              "take a commission, referral fee or listing payment from any provider.",
            ],
          },
        ],
      },
    ],
  },

  si: {
    title: "LankaSave ගැන",
    summary:
      "LankaSave යනු කුමක්ද, එය ඇති වූයේ ඇයි සහ එය පිටුපස සිටින්නේ කවුද — ශ්‍රී ලංකාව සඳහා වූ, සැපයුම්කරුවන්ට නැඹුරු නොවන ඉතිරිකිරීමේ ඉලක්ක සැලසුම් මෙවලමක්, එක් පුද්ගලයෙකු විසින් ගොඩනඟා ක්‍රියාත්මක කරනු ලැබේ.",
    highlights: [
      "රුපියල්වලින් ඉතිරි කිරීම සඳහා නොමිලේ ලැබෙන ඉලක්ක සැලසුම් මෙවලමක්: ඔබේ අයවැය සහ ඉලක්කය ඇතුළත් කර, දැරිය හැකි මාසික දායකත්වයක් දැක, දින සහිත තැන්පතු හා ඉතිරිකිරීමේ අනුපාත සංසන්දනය කරන්න.",
      "සැපයුම්කරුවන්ට නැඹුරු නොවේ. කිසිදු බැංකුවක්, මුදල් සමාගමක් හෝ අරමුදල් කළමනාකරුවෙක් මෙහි පෙනී සිටීමට ගෙවන්නේ නැත, තවද ඔබ කියවන දෙයට කිසිවෙකු අනුමැතිය දී නැත.",
      "එක් පුද්ගලයෙකු විසින් ක්‍රියාත්මක කෙරේ — සමාගමක්, පුවත් කාර්යාලයක් හෝ විශ්ලේෂක කණ්ඩායමක් නොවේ — තවද තවම අසම්පූර්ණ දේ ගැන විවෘතව කියයි.",
      "සිංහල, English සහ தமிழ් යන භාෂා තුනෙන්ම, එකම සංඛ්‍යා සහ එකම සීමා කිරීම් සහිතව පළ කෙරේ.",
    ],
    sections: [
      {
        id: "what-it-is",
        heading: "LankaSave යනු කුමක්ද",
        blocks: [
          "LankaSave යනු ශ්‍රී ලංකා රුපියල්වලින් ඉතිරි කරන අය සඳහා වූ නොමිලේ ලැබෙන ඉලක්ක සැලසුම් මෙවලමකි. ඔබේ ආදායම, නිත්‍ය වියදම් සහ ඔබ ඉතිරි කරන්නේ කුමක් සඳහාද යන්න ඇතුළත් කරන්න; එය ඔබට දැරිය හැකි මාසික දායකත්වයක් ගණනය කර, එයින් ඉලක්කයට ළඟා වන්නේ කවදාද යන්න පෙන්වා, ඔබට සංසන්දනය කළ හැකි දින සහිත තැන්පතු හා ඉතිරිකිරීමේ විකල්ප ලැයිස්තුගත කරයි.",
          {
            list: [
              "සම්පූර්ණයෙන්ම ඔබේ බ්‍රව්සරය තුළ ක්‍රියා කරන අයවැය-සිට-ඉලක්කය ගණකයක් — ලියාපදිංචියක් නැත, ජාතික හැඳුනුම්පත් (NIC) අංකයක් නැත, බැංකු පුරනය වීමේ විස්තර නැත.",
              "ශ්‍රී ලාංකික තැන්පතු හා ඉතිරිකිරීමේ නිෂ්පාදනවල දින සහිත සංක්ෂිප්ත චිත්‍රයක් — එක් එක් පේළිය සමඟ සැපයුම්කරුගේම ප්‍රකාශිත අනුපාත පිටුව සහ එය කියවූ දිනය ද ඇත.",
              "සැපයුම්කරුවෙකු භාවිත කරන වචන — AER, කල්පිරීම, රඳවා ගැනීමේ බද්ද (withholding tax), ද්‍රවශීලතාව — සරල භාෂාවෙන් පැහැදිලි කරන, මේ අඩවිය සඳහාම ලියූ ඉගෙනුම් මාර්ගෝපදේශ.",
            ],
          },
          "සියල්ල නොමිලේ කියවිය හැකි අතර, මුළු අඩවියම සිංහල, English සහ தமிழ் යන භාෂා තුනෙන් පළ කෙරේ — ඉංග්‍රීසියට අනෙක් දෙක පසුව එකතු කළ ආකාරයෙන් නොවේ.",
        ],
      },
      {
        id: "why",
        heading: "එය ඇති වූයේ ඇයි",
        blocks: [
          "ශ්‍රී ලංකාවේ ඉතිරිකිරීමේ විකල්ප සංසන්දනය කිරීම යනු සාමාන්‍යයෙන් සැපයුම්කරුවන්ගේ වෙබ් අඩවි දුසිමක් විවෘත කිරීම, මාස කිහිපයක් පැරණි විය හැකි අනුපාත වගුවක් හෝ PDF එකක් සොයා ගැනීම, සහ එක් ආකාරයකින් ප්‍රකාශිත අනුපාතයක් තවත් ආකාරයකින් ප්‍රකාශිත අනුපාතයක් සමඟ සැසඳිය හැකිද යන්න අතින් ගණනය කිරීමයි. උදව් කිරීමට ඉදිරිපත් වන මෙවලම් බොහොමයක් ඉංග්‍රීසියෙන් පමණක් වන අතර, බොහෝ ඒවා ඔබ තෝරන දෙයින් කොමිස් ලබන අයෙකු විසින් ක්‍රියාත්මක කෙරේ.",
          "LankaSave ඇති වූයේ එම අමාරු කොටස අවංකව කිරීමටයි: සෑම සංඛ්‍යාවක්ම එය ලැබුණු පිටුව සහ එය කියවූ දිනය සමඟ පෙන්වීම, ඉලක්කයක් ඔබට සැබවින්ම දැරිය හැකි මාසික මුදලක් බවට පරිවර්තනය කිරීම, සහ සංඛ්‍යාවක් පොරොන්දුවක් නොව උපකල්පනයක් වන විට එය පැහැදිලිව කීම. යමක් තහවුරු කළ නොහැකි විට, එම හිඩැස පුරවනවා වෙනුවට අඩවිය එසේ බව කියයි.",
        ],
      },
      {
        id: "who",
        heading: "එය ක්‍රියාත්මක කරන්නේ කවුද",
        blocks: [
          "LankaSave ගොඩනඟා ක්‍රියාත්මක කරන්නේ එක් පුද්ගලයෙකු විසිනි. පුවත් කාර්යාලයක්, විශ්ලේෂක කණ්ඩායමක් හෝ අලෙවි කණ්ඩායමක් නැත; තවද මෙහි කිසිවෙකු බලපත්‍රලාභී මූල්‍ය උපදේශකයෙකු හෝ ලියාපදිංචි ආයෝජන තැරැව්කරුවෙකු නොවේ.",
          "එම සීමාව දැන සිටීම වටී. එක් පුද්ගලයෙකුගේ ව්‍යාපෘතියක් අනුපාත අතින් නැවත පරීක්ෂා කරයි, එම පරීක්ෂාව අවසන් වූ විට පළ කරයි, සහ සේවා කේන්ද්‍රයක් ඇති සමාගමකට වඩා සෙමින් විද්‍යුත් තැපෑලට පිළිතුරු දෙයි. ඒ වෙනුවට, අඩවියේ කිසිවක් දැන්වීම්කරුවෙකු හෝ ලැයිස්තුගත කිරීමේ ගාස්තුවක් මගින් හැඩගස්වා නැත. ක්‍රියාකරුගේ නීතිමය නාමය සහ ලියාපදිංචි ලිපිනය දියත් කිරීමට පෙර රහස්‍යතා ප්‍රතිපත්තියේ පළ කෙරේ.",
        ],
      },
      {
        id: "stage",
        heading: "ව්‍යාපෘතිය දැන් සිටින තැන",
        blocks: [
          "අඩවිය තවමත් පර්යේෂණ හා නිෂ්පාදන පිරිවිතර අවධියේ පවතින අතර, එය වැදගත් වන තැන් තුනේදීම එසේ බව කියයි:",
          {
            list: [
              "නිෂ්පාදන සංඛ්‍යා යනු තෝරාගත් සැපයුම්කරුවන්ගේ සීමිත සංක්ෂිප්ත චිත්‍රයකි — සජීවී දත්ත ප්‍රවාහයක් නොවේ, මුළු වෙළඳපොළේ ශ්‍රේණිගත කිරීමක් ද නොවේ.",
              "ගණකයේ පුරෝකථන යනු නිදර්ශනාත්මක ගණිතයකි; අනාවැකියක් හෝ පොරොන්දු වූ ප්‍රතිලාභයක් නොවේ.",
              "ගිණුම් සහ සුරැකි සැලසුම් ගොඩනඟා ඇති නමුත් මෙම පෙරදසුනේ අක්‍රිය කර ඇත; තවද “LankaSave” යනු තාවකාලික වෙළඳ නාමයකි — වසම, සමාගම් නාමය සහ වෙළඳ ලකුණු පරීක්ෂාවන් තවම අවසන් නැත.",
            ],
          },
          "සංඛ්‍යා නිපදවන්නේ හරියටම කෙසේද යන්න ක්‍රමවේද පිටුව දක්වයි; අඩවියේ වියදම් දරන්නේ කෙසේද යන්න කර්තෘ ප්‍රතිපත්තිය දක්වයි.",
        ],
      },
      {
        id: "not",
        heading: "LankaSave නොවන දේ",
        blocks: [
          "LankaSave මගින් සිදු නොකරන දේ:",
          {
            list: [
              "පුද්ගලික මූල්‍ය උපදෙස් දීම, හෝ ඔබ තෝරා ගත යුතු නිෂ්පාදනය කුමක්ද යන්න කීම;",
              "මුදල් තැන්පත් කිරීම, රඳවා ගැනීම, මාරු කිරීම හෝ ආපසු ගැනීම, හෝ කිසිදු බැංකු ගිණුමකට සම්බන්ධ වීම;",
              "ඔබේ ජාතික හැඳුනුම්පත් අංකය, බැංකු පුරනය වීමේ විස්තර, කාඩ්පත් අංකය හෝ මුරපද ඉල්ලීම — ඒවා කිසි විටෙකත් මෙහි ඇතුළත් නොකරන්න;",
              "කිසිදු සැපයුම්කරුවෙකුගෙන් කොමිස්, යොමු කිරීමේ ගාස්තු හෝ ලැයිස්තුගත කිරීමේ ගෙවීම් ලබා ගැනීම.",
            ],
          },
        ],
      },
    ],
  },

  ta: {
    title: "LankaSave பற்றி",
    summary:
      "LankaSave என்றால் என்ன, அது எதற்காக உருவானது, அதன் பின்னால் யார் — இலங்கைக்கான, வழங்குநர் சாரா சேமிப்பு இலக்குத் திட்டமிடல் கருவி, ஒரே ஒரு நபரால் உருவாக்கப்பட்டு இயக்கப்படுகிறது.",
    highlights: [
      "ரூபாயில் சேமிப்பதற்கான இலவச இலக்குத் திட்டமிடல் கருவி: உங்கள் வரவு-செலவையும் இலக்கையும் உள்ளிட்டு, உங்களால் தாங்கக்கூடிய மாதப் பங்களிப்பைப் பார்த்து, திகதியிடப்பட்ட வைப்பு மற்றும் சேமிப்பு விகிதங்களை ஒப்பிடுங்கள்.",
      "வழங்குநர் சாரா. எந்த வங்கியும், நிதி நிறுவனமும், நிதி முகாமையாளரும் இங்கு இடம்பெறப் பணம் செலுத்துவதில்லை; நீங்கள் படிப்பதை யாரும் அனுமதித்ததும் இல்லை.",
      "ஒரே ஒரு நபரால் இயக்கப்படுகிறது — நிறுவனமோ, செய்தியகமோ, ஆய்வாளர் குழுவோ அல்ல — இன்னும் முடிவுறாதவை பற்றியும் வெளிப்படையாகச் சொல்கிறது.",
      "සිංහල, English, தமிழ் — மூன்று மொழிகளிலும், அதே தொகைகளுடனும் அதே கட்டுப்பாடுகளுடனும் வெளியிடப்படுகிறது.",
    ],
    sections: [
      {
        id: "what-it-is",
        heading: "LankaSave என்றால் என்ன",
        blocks: [
          "LankaSave என்பது இலங்கை ரூபாயில் சேமிப்பவர்களுக்கான இலவச இலக்குத் திட்டமிடல் கருவி. உங்கள் வருமானம், வழக்கமான செலவுகள், எதற்காகச் சேமிக்கிறீர்கள் என்பதை உள்ளிடுங்கள்; உங்களால் தாங்கக்கூடிய மாதப் பங்களிப்பைக் கணக்கிட்டு, அதன்மூலம் இலக்கை எப்போது அடைவீர்கள் என்பதைக் காட்டி, நீங்கள் ஒப்பிடக்கூடிய திகதியிடப்பட்ட வைப்பு மற்றும் சேமிப்புத் தெரிவுகளைப் பட்டியலிடுகிறது.",
          {
            list: [
              "முழுவதுமாக உங்கள் உலாவியில் இயங்கும் பட்ஜெட்-முதல்-இலக்கு கணிப்பான் — பதிவு இல்லை, தேசிய அடையாள அட்டை (NIC) இலக்கம் இல்லை, வங்கி உள்நுழைவு விவரங்கள் இல்லை.",
              "இலங்கை வைப்பு மற்றும் சேமிப்பு தயாரிப்புகளின் திகதியிடப்பட்ட ஒரு பட நிலை — ஒவ்வொரு வரிசையுடனும் வழங்குநரின் சொந்த அறிவிப்புப் பக்கமும், அது படிக்கப்பட்ட நாளும் இணைந்திருக்கும்.",
              "வழங்குநர் பயன்படுத்தும் சொற்களை — AER, முதிர்வு, பிடித்து வைத்தல் வரி (withholding tax), திரவத்தன்மை — எளிய மொழியில் விளக்கும், இந்த இணையதளத்துக்காகவே எழுதப்பட்ட வழிகாட்டிகள்.",
            ],
          },
          "அனைத்தையும் இலவசமாகப் படிக்கலாம்; முழு இணையதளமும் සිංහල, English, தமிழ் ஆகிய மூன்று மொழிகளிலும் வெளியிடப்படுகிறது — ஆங்கிலத்தோடு மற்ற இரண்டையும் பின்னர் இணைத்த முறையில் அல்ல.",
        ],
      },
      {
        id: "why",
        heading: "அது எதற்காக உருவானது",
        blocks: [
          "இலங்கையில் சேமிப்புத் தெரிவுகளை ஒப்பிடுவது என்றால், பொதுவாக ஒரு டஜன் வழங்குநர் இணையதளங்களைத் திறப்பது, சில மாதங்கள் பழமையாக இருக்கக்கூடிய விகிதப் பட்டியலையோ PDF ஐயோ தேடுவது, ஒரு முறையில் அறிவிக்கப்பட்ட விகிதத்தை வேறு முறையில் அறிவிக்கப்பட்ட விகிதத்துடன் ஒப்பிட முடியுமா என்பதைக் கையால் கணக்கிடுவது. உதவ முன்வரும் கருவிகள் பெரும்பாலும் ஆங்கிலத்தில் மட்டுமே உள்ளன; பலவற்றை, நீங்கள் தேர்ந்தெடுப்பதில் தரகுப் பணம் பெறுபவர்களே இயக்குகிறார்கள்.",
          "அந்தச் சிரமமான பகுதியை நேர்மையாகச் செய்வதற்காகவே LankaSave உருவானது: ஒவ்வொரு தொகையையும் அது வந்த பக்கத்துடனும் அது படிக்கப்பட்ட திகதியுடனும் காட்டுவது, ஓர் இலக்கை உங்களால் உண்மையில் தாங்கக்கூடிய மாதத் தொகையாக மாற்றுவது, ஒரு தொகை உறுதிமொழி அல்ல அனுமானம் என்பதைத் தெளிவாகச் சொல்வது. எதையும் உறுதிப்படுத்த முடியாதபோது, அந்த இடைவெளியை நிரப்புவதற்குப் பதிலாக அப்படியே சொல்லப்படும்.",
        ],
      },
      {
        id: "who",
        heading: "அதை இயக்குவது யார்",
        blocks: [
          "LankaSave ஒரே ஒரு நபரால் உருவாக்கப்பட்டு இயக்கப்படுகிறது. செய்தியகம் இல்லை, ஆய்வாளர் குழு இல்லை, விற்பனைக் குழு இல்லை; இங்கு யாரும் உரிமம் பெற்ற நிதி ஆலோசகரோ பதிவுசெய்யப்பட்ட முதலீட்டுத் தரகரோ அல்ல.",
          "அந்த வரம்பை அறிந்திருப்பது முக்கியம். ஒரு நபரின் திட்டம் விகிதங்களைக் கையால் மீளாய்வு செய்கிறது, அந்த மீளாய்வு முடிந்ததும் வெளியிடுகிறது, உதவி மேசை உள்ள நிறுவனத்தைவிட மெதுவாக மின்னஞ்சலுக்குப் பதிலளிக்கிறது. அதற்குப் பதிலாக, இந்த இணையதளத்தில் எதுவும் விளம்பரதாரரால் அல்லது பட்டியல் கட்டணத்தால் வடிவமைக்கப்படவில்லை. இயக்குநரின் சட்டப்பூர்வ பெயரும் பதிவுசெய்யப்பட்ட முகவரியும் வெளியீட்டுக்கு முன் தனியுரிமைக் கொள்கையில் வெளியிடப்படும்.",
        ],
      },
      {
        id: "stage",
        heading: "திட்டம் இப்போது இருக்கும் நிலை",
        blocks: [
          "இணையதளம் இன்னும் ஆய்வு மற்றும் தயாரிப்பு விவரக்குறிப்பு நிலையில் உள்ளது; முக்கியமான மூன்று இடங்களிலும் அதை அப்படியே சொல்கிறது:",
          {
            list: [
              "தயாரிப்புத் தொகைகள் தேர்ந்தெடுக்கப்பட்ட வழங்குநர்களின் வரையறுக்கப்பட்ட பட நிலை — நேரடித் தரவுத் தொடர் அல்ல, முழுச் சந்தையின் தரவரிசையும் அல்ல.",
              "கணிப்பானின் முன்கணிப்புகள் விளக்கக் கணக்கு மட்டுமே; முன்னறிவிப்பும் அல்ல, உறுதியளிக்கப்பட்ட வருமானமும் அல்ல.",
              "கணக்குகளும் சேமித்த திட்டங்களும் உருவாக்கப்பட்டுள்ளன, ஆனால் இந்த முன்தோற்றத்தில் அணைக்கப்பட்டுள்ளன; மேலும் “LankaSave” என்பது தற்காலிக வணிகப் பெயர் — களப் பெயர், நிறுவனப் பெயர், வணிக முத்திரைச் சரிபார்ப்புகள் இன்னும் முடியவில்லை.",
            ],
          },
          "தொகைகள் எவ்வாறு உருவாக்கப்படுகின்றன என்பதை முறையியல் பக்கம் விளக்குகிறது; இணையதளத்தின் செலவு எவ்வாறு ஈடுசெய்யப்படுகிறது என்பதை ஆசிரியக் கொள்கை விளக்குகிறது.",
        ],
      },
      {
        id: "not",
        heading: "LankaSave அல்லாதவை",
        blocks: [
          "LankaSave செய்யாதவை:",
          {
            list: [
              "தனிப்பட்ட நிதி ஆலோசனை வழங்குவது, அல்லது எந்த தயாரிப்பைத் தேர்ந்தெடுக்க வேண்டும் எனச் சொல்வது;",
              "பணத்தை வைப்பிடுவது, வைத்திருப்பது, மாற்றுவது அல்லது எடுப்பது, அல்லது எந்த வங்கிக் கணக்குடனும் இணைவது;",
              "உங்கள் NIC இலக்கம், வங்கி உள்நுழைவு விவரங்கள், அட்டை இலக்கம் அல்லது கடவுச்சொற்களைக் கேட்பது — அவற்றை ஒருபோதும் இங்கு உள்ளிடாதீர்கள்;",
              "எந்த வழங்குநரிடமிருந்தும் தரகு, பரிந்துரைக் கட்டணம் அல்லது பட்டியல் கட்டணம் பெறுவது.",
            ],
          },
        ],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Methodology
// ---------------------------------------------------------------------------

export const methodologyContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Methodology",
    summary:
      "How LankaSave collects rates, what “verified on” means, how often figures are rechecked, and exactly what the calculator assumes.",
    highlights: [
      "Every rate is read by hand from the provider's own published page — never from an aggregator, a news article or a screenshot.",
      "A rate is stored with the page it was read from and the date it was read. A row with no verified source says so instead of linking elsewhere.",
      "“Verified on” is the day a person last matched this page against the provider's; the rate's own effective date is shown separately.",
      "The calculator is deterministic arithmetic with stated assumptions — no taxes, fees, inflation or rate changes — not a forecast.",
    ],
    sections: [
      {
        id: "rates",
        heading: "Where the rates come from",
        blocks: [
          "Every rate published here is read by hand from the provider's own rate page — a bank's, finance company's or fund manager's own website — and never from a comparison site, a news article, a social-media post or a screenshot.",
          {
            list: [
              "The figure is recorded exactly as the provider states it, together with the basis it is quoted on (for example an annual rate and its AER, paid at maturity).",
              "The provider's own effective date is recorded as the provider writes it.",
              "The URL that was read and the date it was read are stored with the rate, as one unit.",
              "Conditions the provider states, such as a minimum deposit, are recorded; where the provider states none for that term, the row says so rather than guessing.",
            ],
          },
          "A rate with no link, or a link with no date, is not provenance. Where nobody has checked a row against the provider's own page, the site shows “Source not verified” rather than linking to something else and calling it the provider's figure.",
        ],
      },
      {
        id: "verified-on",
        heading: "What “verified on” means",
        blocks: [
          "“Verified on 17 November 2026” means a person opened that provider's own page on that date and confirmed that the rate, the basis and the effective date shown here matched what the provider published. It does not mean the rate changed on that date, and it is not a promise that the rate is still the same today.",
          "The rate's own effective date — “Effective 9 June 2026” — is a different thing: the day the provider says the rate started applying. Both are shown because either one alone misleads. Deposit rates in Sri Lanka move with policy rates and can change without notice, so always confirm the current rate and conditions with the provider before you deposit anything.",
        ],
      },
      {
        id: "cadence",
        heading: "How often the figures are rechecked",
        blocks: [
          "Rechecking is manual. Each row carries its own checked date and the product section carries the date of the snapshot as a whole, so you can see how old the oldest figure is instead of trusting a vague “updated regularly”.",
          "Because one person does that rechecking, no fixed interval is promised, and no figure is shown that has not been re-read. If a date on the page looks old to you, treat it as old — that is what the date is there for.",
        ],
      },
      {
        id: "coverage",
        heading: "What the snapshot covers, and what it does not",
        blocks: [
          "The product table is a deliberately limited sample, grouped so that like can be compared with like:",
          {
            list: [
              "Fixed deposits, on comparable rupee terms.",
              "Money-market funds and accounts, where the return is variable rather than fixed.",
              "Longer-term growth funds, where the value can fall as well as rise.",
            ],
          },
          "It is not an exhaustive list of Sri Lanka's savings market, nothing in it is ordered by anything a provider has paid for, and a provider's absence is not a judgement about that provider. Kinds are never blended into a single score, because a fixed deposit and a growth fund are not the same promise.",
        ],
      },
      {
        id: "calculator",
        heading: "What the calculator assumes",
        blocks: [
          "The calculator is deterministic arithmetic — the same inputs always give the same result — and it runs entirely in your browser. It assumes:",
          {
            list: [
              "Your contribution is the same every month and is added at the end of each month.",
              "The return you choose is a constant annual rate for the whole period, converted to a monthly rate as (1 + annual) ^ (1/12) − 1, so that twelve months compound to exactly the annual figure.",
              "Your starting balance earns that same rate from the first month.",
              "No withholding tax, no fees, no inflation, no exchange-rate movement and no change of rate part-way through.",
              "Every amount is in Sri Lankan rupees, and every month counts the same — there is no day-count adjustment.",
            ],
          },
          "The affordable monthly contribution is simply your income minus your regular costs, debt repayments and the buffer you choose to keep. The projection built on it illustrates those assumptions; it does not forecast what any product will pay you. Tax and fees alone can leave a real result noticeably below the figure shown.",
        ],
      },
      {
        id: "plans",
        heading: "How plan suggestions are matched",
        blocks: [
          "After the four steps, up to three plan families can be shown — Capital Preservation, Flexible Savings and Long-Term Growth. They are filtered on what you told the calculator, not ranked for you:",
          {
            list: [
              "A plan appears only if it passes the liquidity and loss-tolerance answers you gave.",
              "When the goal cannot be met by the deadline, the site says the plan falls short; it does not quietly substitute a riskier plan to make the date work.",
              "Candidate products inside a plan come from the same dated snapshot, carrying the same sources and dates.",
            ],
          },
          "A “best rate” label compares the quoted rates in that snapshot and nothing else. It takes no account of tax, fees, lock-in, minimum deposits or the strength of the provider.",
        ],
      },
      {
        id: "corrections",
        heading: "Mistakes and corrections",
        blocks: [
          `If a rate, date, basis or source link here is wrong, write to ${CONTACT_EMAIL} with the provider's page and what it says. A correction updates the figure and its checked date together, so the page never shows a new number under an old date.`,
        ],
      },
    ],
  },

  si: {
    title: "ක්‍රමවේදය",
    summary:
      "LankaSave අනුපාත රැස් කරන ආකාරය, “තහවුරු කළ දිනය” යන්නෙහි අර්ථය, සංඛ්‍යා නැවත පරීක්ෂා කරන වාර ගණන, සහ ගණකය උපකල්පනය කරන්නේ හරියටම කුමක්ද.",
    highlights: [
      "සෑම අනුපාතයක්ම සැපයුම්කරුගේම ප්‍රකාශිත පිටුවෙන් අතින් කියවනු ලැබේ — සංසන්දන අඩවියකින්, පුවත් ලිපියකින් හෝ තිර රුවකින් කිසි විටෙකත් නොවේ.",
      "අනුපාතයක් එය කියවූ පිටුව සහ කියවූ දිනය සමඟ ගබඩා කෙරේ. තහවුරු කළ මූලාශ්‍රයක් නැති පේළියක් වෙනත් තැනකට සබැඳීම වෙනුවට එසේ බව කියයි.",
      "“තහවුරු කළ දිනය” යනු පුද්ගලයෙකු අවසන් වරට මෙම පිටුව සැපයුම්කරුගේ පිටුව සමඟ ගැළපූ දිනයයි; අනුපාතයේම බලාත්මක දිනය වෙනම පෙන්වනු ලැබේ.",
      "ගණකය යනු ප්‍රකාශිත උපකල්පන සහිත නිශ්චිත ගණිතයකි — බදු, ගාස්තු, උද්ධමනය හෝ අනුපාත වෙනස්වීම් ඇතුළත් නැත — අනාවැකියක් නොවේ.",
    ],
    sections: [
      {
        id: "rates",
        heading: "අනුපාත ලැබෙන්නේ කොහෙන්ද",
        blocks: [
          "මෙහි පළ කරන සෑම අනුපාතයක්ම සැපයුම්කරුගේම අනුපාත පිටුවෙන් — බැංකුවක, මුදල් සමාගමක හෝ අරමුදල් කළමනාකරුවෙකුගේම වෙබ් අඩවියෙන් — අතින් කියවනු ලැබේ; සංසන්දන අඩවියකින්, පුවත් ලිපියකින්, සමාජ මාධ්‍ය පළ කිරීමකින් හෝ තිර රුවකින් කිසි විටෙකත් නොවේ.",
          {
            list: [
              "සංඛ්‍යාව සැපයුම්කරු එය ප්‍රකාශ කරන ආකාරයටම, එය ප්‍රකාශිත පදනම සමඟම වාර්තා කෙරේ (උදාහරණයක් ලෙස වාර්ෂික අනුපාතය සහ එහි AER, කල්පිරීමේදී ගෙවීම).",
              "සැපයුම්කරුගේම බලාත්මක දිනය, සැපයුම්කරු එය ලියන ආකාරයටම වාර්තා කෙරේ.",
              "කියවූ URL එක සහ එය කියවූ දිනය, එක් ඒකකයක් ලෙස අනුපාතය සමඟ ගබඩා කෙරේ.",
              "අවම තැන්පතුව වැනි සැපයුම්කරු ප්‍රකාශ කරන කොන්දේසි වාර්තා කෙරේ; එම කාල සීමාව සඳහා සැපයුම්කරු කිසිවක් ප්‍රකාශ නොකරන විට, අනුමාන කිරීම වෙනුවට පේළිය එසේ බව කියයි.",
            ],
          },
          "සබැඳියක් නැති අනුපාතයක්, හෝ දිනයක් නැති සබැඳියක්, මූලාශ්‍ර සාක්ෂියක් නොවේ. සැපයුම්කරුගේම පිටුවට එරෙහිව කිසිවෙකු පේළියක් පරීක්ෂා කර නැති විට, වෙනත් යමකට සබැඳී එය සැපයුම්කරුගේ සංඛ්‍යාව ලෙස හඳුන්වනවා වෙනුවට අඩවිය “මූලාශ්‍රය තහවුරු කර නැත” ලෙස පෙන්වයි.",
        ],
      },
      {
        id: "verified-on",
        heading: "“තහවුරු කළ දිනය” යන්නෙහි අර්ථය",
        blocks: [
          "“2026 නොවැම්බර් 17 දින තහවුරු කළ” යන්නෙන් අදහස් වන්නේ, පුද්ගලයෙකු එදින සැපයුම්කරුගේම පිටුව විවෘත කර, මෙහි පෙන්වන අනුපාතය, පදනම සහ බලාත්මක දිනය සැපයුම්කරු පළ කළ දේට ගැළපෙන බව තහවුරු කළ බවයි. එදින අනුපාතය වෙනස් වූ බවක් එයින් අදහස් නොවන අතර, අද දක්වාත් එම අනුපාතය එසේම පවතින බවට පොරොන්දුවක් ද නොවේ.",
          "අනුපාතයේම බලාත්මක දිනය — “2026 ජූනි 9 සිට බලාත්මක” — වෙනස් දෙයකි: එය සැපයුම්කරු පවසන පරිදි අනුපාතය අදාළ වීමට පටන් ගත් දිනයයි. ඒ දෙකෙන් එකක් පමණක් නොමඟ යවන බැවින්, දෙකම පෙන්වනු ලැබේ. ශ්‍රී ලංකාවේ තැන්පතු අනුපාත ප්‍රතිපත්ති පොලී අනුපාත සමඟ වෙනස් වන අතර දැනුම්දීමකින් තොරව වෙනස් විය හැකිය; එබැවින් මුදලක් තැන්පත් කිරීමට පෙර වර්තමාන අනුපාතය සහ කොන්දේසි සැපයුම්කරුගෙන් සැම විටම තහවුරු කරගන්න.",
        ],
      },
      {
        id: "cadence",
        heading: "සංඛ්‍යා නැවත පරීක්ෂා කරන වාර ගණන",
        blocks: [
          "නැවත පරීක්ෂා කිරීම අතින් සිදු කෙරේ. එක් එක් පේළියට එහිම පරීක්ෂා කළ දිනය ඇති අතර, නිෂ්පාදන කොටසට සමස්ත සංක්ෂිප්ත චිත්‍රයේ දිනය ඇත — එබැවින් “නිතිපතා යාවත්කාලීන කෙරේ” වැනි නොපැහැදිලි ප්‍රකාශයක් විශ්වාස කිරීම වෙනුවට, පැරණිම සංඛ්‍යාව කොතරම් පැරණිද යන්න ඔබට පෙනේ.",
          "එම නැවත පරීක්ෂා කිරීම එක් පුද්ගලයෙකු කරන බැවින්, නියමිත කාල පරතරයක් පොරොන්දු නොවන අතර, නැවත කියවා නැති සංඛ්‍යාවක් පෙන්වන්නේ ද නැත. පිටුවේ දිනයක් ඔබට පැරණි යැයි පෙනේ නම්, එය පැරණි ලෙසම සලකන්න — දිනය එහි ඇත්තේ ඒ සඳහාමයි.",
        ],
      },
      {
        id: "coverage",
        heading: "සංක්ෂිප්ත චිත්‍රය ආවරණය කරන දේ සහ නොකරන දේ",
        blocks: [
          "නිෂ්පාදන වගුව යනු, සමාන දේ සමාන දේ සමඟ සැසඳිය හැකි වන පරිදි කාණ්ඩගත කළ, හිතාමතාම සීමා කළ නියැදියකි:",
          {
            list: [
              "ස්ථාවර තැන්පතු (FD), සැසඳිය හැකි රුපියල් කාල සීමාවන් මත.",
              "මුදල් වෙළඳපොළ අරමුදල් සහ ගිණුම්, එහි ප්‍රතිලාභය ස්ථාවර නොව විචල්‍ය වේ.",
              "දිගුකාලීන වර්ධන අරමුදල්, එහි වටිනාකම ඉහළ යාමට මෙන්ම පහත වැටීමටද හැකිය.",
            ],
          },
          "එය ශ්‍රී ලංකාවේ ඉතිරිකිරීමේ වෙළඳපොළේ සම්පූර්ණ ලැයිස්තුවක් නොවේ, එහි කිසිවක් සැපයුම්කරුවෙකු ගෙවූ දෙයක් මත පෙළගස්වා නැත, තවද සැපයුම්කරුවෙකු නොමැති වීම එම සැපයුම්කරු ගැන තක්සේරුවක් ද නොවේ. ස්ථාවර තැන්පතුවක් සහ වර්ධන අරමුදලක් එකම පොරොන්දුව නොවන බැවින්, කාණ්ඩ කිසි විටෙකත් එක් ලකුණකට මිශ්‍ර නොකෙරේ.",
        ],
      },
      {
        id: "calculator",
        heading: "ගණකය උපකල්පනය කරන දේ",
        blocks: [
          "ගණකය යනු නිශ්චිත ගණිතයකි — එකම ආදාන සැම විටම එකම ප්‍රතිඵලය දෙයි — තවද එය සම්පූර්ණයෙන්ම ඔබේ බ්‍රව්සරය තුළ ක්‍රියා කරයි. එය උපකල්පනය කරන්නේ:",
          {
            list: [
              "ඔබේ දායකත්වය සෑම මාසයකම එක සමාන වන අතර එය එක් එක් මාසය අවසානයේ එකතු කෙරේ.",
              "ඔබ තෝරන ප්‍රතිලාභය මුළු කාලය සඳහාම නියත වාර්ෂික අනුපාතයක් වන අතර, මාස දොළහක් සංයුක්ත වී හරියටම එම වාර්ෂික සංඛ්‍යාව ලැබෙන පරිදි (1 + වාර්ෂික) ^ (1/12) − 1 ලෙස මාසික අනුපාතයක් බවට පරිවර්තනය කෙරේ.",
              "ඔබේ ආරම්භක ශේෂය පළමු මාසයේ සිටම එම අනුපාතයම උපයයි.",
              "රඳවා ගැනීමේ බද්දක් නැත, ගාස්තු නැත, උද්ධමනය නැත, විනිමය අනුපාත චලනයක් නැත, මැද කාලයේ අනුපාත වෙනසක් ද නැත.",
              "සෑම මුදලක්ම ශ්‍රී ලංකා රුපියල්වලින් වන අතර, සෑම මාසයක්ම එක සමානව ගණන් ගනී — දින ගණන් කිරීමේ ගැළපීමක් නැත.",
            ],
          },
          "දැරිය හැකි මාසික දායකත්වය යනු ඔබේ ආදායමෙන් ඔබේ නිත්‍ය වියදම්, ණය ගෙවීම් සහ ඔබ තබා ගැනීමට තෝරන ආරක්ෂිත සංචිතය අඩු කිරීමයි. ඒ මත ගොඩනඟන පුරෝකථනය එම උපකල්පන නිදර්ශනය කරයි; කිසිදු නිෂ්පාදනයක් ඔබට ගෙවන දේ එය පුරෝකථනය නොකරයි. බද්ද සහ ගාස්තු පමණක්ම සැබෑ ප්‍රතිඵලය පෙන්වන සංඛ්‍යාවට වඩා සැලකිය යුතු ලෙස පහත් කළ හැකිය.",
        ],
      },
      {
        id: "plans",
        heading: "සැලසුම් යෝජනා ගැළපෙන ආකාරය",
        blocks: [
          "පියවර හතරෙන් පසු, සැලසුම් පවුල් තුනක් දක්වා පෙන්විය හැකිය — ප්‍රාග්ධන සුරැකීම, නම්‍යශීලී ඉතිරිකිරීම සහ දිගුකාලීන වර්ධනය. ඒවා ඔබ ගණකයට පැවසූ දේ මත පෙරනු ලැබේ; ඔබ වෙනුවෙන් ශ්‍රේණිගත කරනු නොලැබේ:",
          {
            list: [
              "ඔබ දුන් ද්‍රවශීලතාව සහ අලාභ ඉවසීම පිළිබඳ පිළිතුරු සපුරන්නේ නම් පමණක් සැලැස්මක් පෙනේ.",
              "නියමිත කාල සීමාව තුළ ඉලක්කයට ළඟා විය නොහැකි විට, සැලැස්ම අඩු බව අඩවිය කියයි; දිනය ගැළපීම සඳහා වැඩි අවදානම් සහිත සැලැස්මක් නිහඬව ආදේශ නොකරයි.",
              "සැලැස්මක් තුළ ඇති අපේක්ෂිත නිෂ්පාදන එකම දින සහිත සංක්ෂිප්ත චිත්‍රයෙන් එන අතර, එකම මූලාශ්‍ර සහ දින ඒවා සමඟ ඇත.",
            ],
          },
          "“හොඳම අනුපාතය” යන ලේබලය එම සංක්ෂිප්ත චිත්‍රයේ ප්‍රකාශිත අනුපාත පමණක් සංසන්දනය කරයි. එය බද්ද, ගාස්තු, අගුළු දැමූ කාලය, අවම තැන්පතු හෝ සැපයුම්කරුගේ ශක්තිය සැලකිල්ලට නොගනී.",
        ],
      },
      {
        id: "corrections",
        heading: "වැරදි සහ නිවැරදි කිරීම්",
        blocks: [
          `මෙහි ඇති අනුපාතයක්, දිනයක්, පදනමක් හෝ මූලාශ්‍ර සබැඳියක් වැරදි නම්, සැපයුම්කරුගේ පිටුව සහ එහි ඇති දේ සමඟ ${CONTACT_EMAIL} වෙත ලියන්න. නිවැරදි කිරීමක් සංඛ්‍යාව සහ එහි පරීක්ෂා කළ දිනය එකවර යාවත්කාලීන කරයි — එබැවින් පැරණි දිනයක් යටතේ නව සංඛ්‍යාවක් පිටුවේ කිසි විටෙකත් නොපෙනේ.`,
        ],
      },
    ],
  },

  ta: {
    title: "முறையியல்",
    summary:
      "LankaSave விகிதங்களைச் சேகரிக்கும் முறை, “சரிபார்க்கப்பட்ட திகதி” என்பதன் பொருள், தொகைகள் எத்தனை முறை மீளாய்வு செய்யப்படுகின்றன, கணிப்பான் எதை அனுமானிக்கிறது என்பவை.",
    highlights: [
      "ஒவ்வொரு விகிதமும் வழங்குநரின் சொந்த அறிவிப்புப் பக்கத்திலிருந்தே கையால் படிக்கப்படுகிறது — ஒப்பீட்டு இணையதளம், செய்திக் கட்டுரை, திரைப்பிடிப்பு (screenshot) ஆகியவற்றிலிருந்து ஒருபோதும் இல்லை.",
      "ஒரு விகிதம், அது படிக்கப்பட்ட பக்கத்துடனும் படிக்கப்பட்ட திகதியுடனும் சேமிக்கப்படுகிறது. சரிபார்க்கப்பட்ட மூலம் இல்லாத வரிசை, வேறு எங்கோ இணைப்பதற்குப் பதிலாக அதை அப்படியே சொல்கிறது.",
      "“சரிபார்க்கப்பட்ட திகதி” என்பது, ஒரு நபர் இந்தப் பக்கத்தை வழங்குநரின் பக்கத்துடன் கடைசியாகப் பொருத்திப் பார்த்த நாள்; விகிதத்தின் சொந்த அமலாகும் திகதி தனியாகக் காட்டப்படுகிறது.",
      "கணிப்பான் என்பது அறிவிக்கப்பட்ட அனுமானங்களுடன் கூடிய நிர்ணயிக்கப்பட்ட கணக்கு — வரி, கட்டணம், பணவீக்கம், விகித மாற்றம் எதுவும் இல்லை — இது முன்னறிவிப்பு அல்ல.",
    ],
    sections: [
      {
        id: "rates",
        heading: "விகிதங்கள் எங்கிருந்து வருகின்றன",
        blocks: [
          "இங்கு வெளியிடப்படும் ஒவ்வொரு விகிதமும் வழங்குநரின் சொந்த விகிதப் பக்கத்திலிருந்து — வங்கி, நிதி நிறுவனம் அல்லது நிதி முகாமையாளரின் சொந்த இணையதளத்திலிருந்து — கையால் படிக்கப்படுகிறது; ஒப்பீட்டு இணையதளம், செய்திக் கட்டுரை, சமூக ஊடகப் பதிவு அல்லது திரைப்பிடிப்பு (screenshot) ஆகியவற்றிலிருந்து ஒருபோதும் இல்லை.",
          {
            list: [
              "வழங்குநர் அறிவிக்கும் அதே வடிவில், அது அறிவிக்கப்பட்ட அடிப்படையுடனும் (உதாரணமாக ஆண்டு விகிதமும் அதன் AER உம், முதிர்வில் செலுத்தப்படுவது) தொகை பதிவுசெய்யப்படுகிறது.",
              "வழங்குநரின் சொந்த அமலாகும் திகதி, வழங்குநர் எழுதும் அதே வடிவில் பதிவுசெய்யப்படுகிறது.",
              "படிக்கப்பட்ட URL உம் அது படிக்கப்பட்ட திகதியும், ஒரே அலகாக விகிதத்துடன் சேமிக்கப்படுகின்றன.",
              "குறைந்தபட்ச வைப்புத் தொகை போன்ற வழங்குநர் அறிவிக்கும் நிபந்தனைகள் பதிவுசெய்யப்படுகின்றன; அந்தக் காலத்திற்கு வழங்குநர் எதையும் அறிவிக்காதபோது, ஊகிப்பதற்குப் பதிலாக வரிசை அதை அப்படியே சொல்கிறது.",
            ],
          },
          "இணைப்பு இல்லாத விகிதமோ, திகதி இல்லாத இணைப்போ மூலச் சான்று அல்ல. வழங்குநரின் சொந்தப் பக்கத்துடன் ஒரு வரிசையை யாரும் சரிபார்க்காதபோது, வேறு எதற்கோ இணைத்து அதை வழங்குநரின் தொகை எனச் சொல்வதற்குப் பதிலாக “மூலம் சரிபார்க்கப்படவில்லை” என இணையதளம் காட்டுகிறது.",
        ],
      },
      {
        id: "verified-on",
        heading: "“சரிபார்க்கப்பட்ட திகதி” என்பதன் பொருள்",
        blocks: [
          "“2026 நவம்பர் 17 இல் சரிபார்க்கப்பட்டது” என்றால், அந்த நாளில் ஒரு நபர் வழங்குநரின் சொந்தப் பக்கத்தைத் திறந்து, இங்கு காட்டப்படும் விகிதம், அடிப்படை, அமலாகும் திகதி ஆகியவை வழங்குநர் வெளியிட்டதோடு பொருந்துகின்றன என்பதை உறுதிப்படுத்தினார் என்பதே பொருள். அந்த நாளில் விகிதம் மாறியது என்று அதற்குப் பொருள் இல்லை; இன்றும் அதே விகிதம் இருக்கிறது என்ற உறுதிமொழியும் அல்ல.",
          "விகிதத்தின் சொந்த அமலாகும் திகதி — “2026 ஜூன் 9 முதல் அமல்” — வேறு ஒன்று: வழங்குநர் சொல்வதன்படி அந்த விகிதம் பொருந்தத் தொடங்கிய நாள். இரண்டில் ஒன்று மட்டும் தவறாக வழிநடத்தும் என்பதால் இரண்டுமே காட்டப்படுகின்றன. இலங்கையில் வைப்பு விகிதங்கள் கொள்கை விகிதங்களுடன் நகர்கின்றன, அறிவிப்பின்றி மாறவும் கூடும்; எனவே பணத்தை வைப்பிடுவதற்கு முன் தற்போதைய விகிதத்தையும் நிபந்தனைகளையும் வழங்குநரிடம் எப்போதும் உறுதிப்படுத்துங்கள்.",
        ],
      },
      {
        id: "cadence",
        heading: "தொகைகள் எத்தனை முறை மீளாய்வு செய்யப்படுகின்றன",
        blocks: [
          "மீளாய்வு கையால் செய்யப்படுகிறது. ஒவ்வொரு வரிசைக்கும் அதன் சொந்தச் சரிபார்ப்புத் திகதி உள்ளது; தயாரிப்புப் பகுதிக்கு ஒட்டுமொத்த பட நிலையின் திகதி உள்ளது. எனவே “தொடர்ந்து புதுப்பிக்கப்படுகிறது” என்ற தெளிவற்ற வாக்கியத்தை நம்புவதற்குப் பதிலாக, மிகப் பழைய தொகை எவ்வளவு பழையது என்பதை நீங்களே பார்க்கலாம்.",
          "அந்த மீளாய்வை ஒரே நபர் செய்வதால், நிலையான கால இடைவெளி உறுதியளிக்கப்படவில்லை; மீண்டும் படிக்கப்படாத தொகை எதுவும் காட்டப்படுவதும் இல்லை. பக்கத்தில் ஒரு திகதி உங்களுக்குப் பழையதாகத் தோன்றினால், அதைப் பழையதாகவே கருதுங்கள் — திகதி அங்கு இருப்பதே அதற்காகவே.",
        ],
      },
      {
        id: "coverage",
        heading: "பட நிலை உள்ளடக்குவதும், உள்ளடக்காததும்",
        blocks: [
          "தயாரிப்பு அட்டவணை என்பது, ஒத்ததை ஒத்ததோடு ஒப்பிட முடியும் வகையில் தொகுக்கப்பட்ட, திட்டமிட்டே வரையறுக்கப்பட்ட ஒரு மாதிரி:",
          {
            list: [
              "நிலையான வைப்புகள் (FD), ஒப்பிடக்கூடிய ரூபாய்க் காலங்களில்.",
              "பணச் சந்தை நிதியங்களும் கணக்குகளும், இவற்றின் வருமானம் நிலையானது அல்ல, மாறுபடும்.",
              "நீண்டகால வளர்ச்சி நிதியங்கள், இவற்றின் பெறுமதி உயரவும் குறையவும் கூடும்.",
            ],
          },
          "இது இலங்கையின் சேமிப்புச் சந்தையின் முழுமையான பட்டியல் அல்ல; இதில் எதுவும் ஒரு வழங்குநர் செலுத்திய பணத்தின் அடிப்படையில் வரிசைப்படுத்தப்படவில்லை; ஒரு வழங்குநர் இல்லாதது அந்த வழங்குநர் பற்றிய மதிப்பீடும் அல்ல. நிலையான வைப்பும் வளர்ச்சி நிதியமும் ஒரே உறுதிமொழி அல்ல என்பதால், வகைகள் ஒருபோதும் ஒரே புள்ளியாகக் கலக்கப்படுவதில்லை.",
        ],
      },
      {
        id: "calculator",
        heading: "கணிப்பான் அனுமானிப்பவை",
        blocks: [
          "கணிப்பான் என்பது நிர்ணயிக்கப்பட்ட கணக்கு — அதே உள்ளீடுகள் எப்போதும் அதே விளைவைத் தரும் — மேலும் அது முழுவதுமாக உங்கள் உலாவியில் இயங்குகிறது. அது அனுமானிப்பவை:",
          {
            list: [
              "உங்கள் பங்களிப்பு ஒவ்வொரு மாதமும் ஒரே அளவு; அது ஒவ்வொரு மாதத்தின் இறுதியில் சேர்க்கப்படுகிறது.",
              "நீங்கள் தேர்ந்தெடுக்கும் வருமானம் முழுக் காலத்திற்கும் மாறாத ஆண்டு விகிதம்; பன்னிரண்டு மாதங்கள் கூடி சரியாக அந்த ஆண்டுத் தொகையைத் தரும்படி, (1 + ஆண்டு) ^ (1/12) − 1 என மாத விகிதமாக மாற்றப்படுகிறது.",
              "உங்கள் ஆரம்ப இருப்பு முதல் மாதத்திலிருந்தே அதே விகிதத்தைப் பெறுகிறது.",
              "பிடித்து வைத்தல் வரி இல்லை, கட்டணங்கள் இல்லை, பணவீக்கம் இல்லை, நாணய மாற்று விகித அசைவு இல்லை, இடையில் விகித மாற்றமும் இல்லை.",
              "எல்லாத் தொகைகளும் இலங்கை ரூபாயில்; ஒவ்வொரு மாதமும் சமமாகக் கணக்கிடப்படுகிறது — நாள் எண்ணிக்கைச் சரிசெய்தல் இல்லை.",
            ],
          },
          "தாங்கக்கூடிய மாதப் பங்களிப்பு என்பது, உங்கள் வருமானத்திலிருந்து வழக்கமான செலவுகள், கடன் தவணைகள், நீங்கள் வைத்திருக்கத் தேர்ந்தெடுக்கும் பாதுகாப்பு இருப்பு ஆகியவற்றைக் கழித்தது மட்டுமே. அதன்மேல் கட்டப்படும் முன்கணிப்பு அந்த அனுமானங்களை விளக்குகிறது; எந்த தயாரிப்பு உங்களுக்கு எவ்வளவு தரும் என்பதை அது முன்னறிவிப்பதில்லை. வரியும் கட்டணமும் மட்டுமே உண்மையான விளைவைக் காட்டப்பட்ட தொகையைவிட கணிசமாகக் குறைக்கக் கூடும்.",
        ],
      },
      {
        id: "plans",
        heading: "திட்டப் பரிந்துரைகள் பொருத்தப்படும் முறை",
        blocks: [
          "நான்கு படிகளுக்குப் பிறகு, மூன்று திட்டக் குடும்பங்கள் வரை காட்டப்படலாம் — மூலதனப் பாதுகாப்பு, நெகிழ்வான சேமிப்பு, நீண்டகால வளர்ச்சி. நீங்கள் கணிப்பானுக்குச் சொன்னதன் அடிப்படையில் அவை வடிகட்டப்படுகின்றன; உங்களுக்காக தரவரிசைப்படுத்தப்படுவதில்லை:",
          {
            list: [
              "நீங்கள் அளித்த திரவத்தன்மை மற்றும் இழப்புத் தாங்குதிறன் பதில்களுக்குப் பொருந்தினால் மட்டுமே ஒரு திட்டம் தோன்றும்.",
              "கால எல்லைக்குள் இலக்கை அடைய முடியாதபோது, திட்டம் குறைவுபடுகிறது என்று இணையதளம் சொல்கிறது; திகதியைப் பொருத்துவதற்காக அதிக இடரான திட்டத்தை அமைதியாகப் பதிலிடுவதில்லை.",
              "ஒரு திட்டத்துக்குள் உள்ள தெரிவு தயாரிப்புகள் அதே திகதியிடப்பட்ட பட நிலையிலிருந்தே வருகின்றன; அதே மூலங்களும் திகதிகளும் அவற்றுடன் இணைந்திருக்கும்.",
            ],
          },
          "“சிறந்த விகிதம்” என்ற குறிப்பு, அந்தப் பட நிலையில் அறிவிக்கப்பட்ட விகிதங்களை மட்டுமே ஒப்பிடுகிறது. வரி, கட்டணம், பூட்டுக் காலம், குறைந்தபட்ச வைப்பு அல்லது வழங்குநரின் வலிமை ஆகியவற்றை அது கணக்கில் எடுப்பதில்லை.",
        ],
      },
      {
        id: "corrections",
        heading: "தவறுகளும் திருத்தங்களும்",
        blocks: [
          `இங்குள்ள ஒரு விகிதம், திகதி, அடிப்படை அல்லது மூல இணைப்பு தவறாக இருந்தால், வழங்குநரின் பக்கத்தையும் அதில் உள்ளதையும் சேர்த்து ${CONTACT_EMAIL} க்கு எழுதுங்கள். ஒரு திருத்தம், தொகையையும் அதன் சரிபார்ப்புத் திகதியையும் ஒன்றாகப் புதுப்பிக்கிறது — எனவே பழைய திகதியின் கீழ் புதிய தொகை ஒருபோதும் காட்டப்படுவதில்லை.`,
        ],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Editorial policy
// ---------------------------------------------------------------------------

export const editorialContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Editorial policy",
    summary:
      "LankaSave's editorial independence: no provider pays for placement, nothing here is advice, and exactly how any future listing deal, affiliate link or advertisement would be disclosed.",
    highlights: [
      "No bank, finance company or fund manager has paid — in money or in kind — to appear here, to appear higher, or to be described in a particular way.",
      "The site earns nothing today: no advertising, no sponsored rows, no referral fees and no affiliate links.",
      "If that ever changes, it will be disclosed on this page and labelled where it appears, before the first reader sees it.",
      "No payment will ever change a published rate, a date, or the rule that decides the ordering.",
    ],
    sections: [
      {
        id: "independence",
        heading: "No provider pays for placement",
        blocks: [
          "No bank, finance company, fund manager, broker or agent has paid — in money, in kind or in any other form — to appear on LankaSave, to appear above another provider, or to be described in a particular way. None has reviewed, approved or been shown this content before publication.",
          "As of today the site earns nothing at all: no advertising, no sponsored rows, no referral or introduction fees, no affiliate links, no paid newsletters. Nobody can buy a place in the product table, a mention in a guide, or the removal of an unflattering sentence.",
        ],
      },
      {
        id: "ordering",
        heading: "How the ordering is decided",
        blocks: [
          "Products are grouped by kind and compared on the figures in the dated snapshot. A provider's advertising, size, ownership or willingness to talk to the site has no effect on where it appears, and no provider is left out for having been critical of it.",
          "Where a judgement has to be made — which products to include, how to describe a condition — the rule used is written down on the methodology page, so you can see it and disagree with it.",
        ],
      },
      {
        id: "future",
        heading: "If money ever changes hands",
        blocks: [
          "A free site has to pay for hosting eventually, so it is worth setting out now what would happen before anything was earned from it. If LankaSave ever accepts advertising, a paid listing, a sponsorship, an affiliate link or a referral fee:",
          {
            list: [
              "It will be disclosed on this page — what it is, who is paying and from what date — before the first reader sees it.",
              "It will be labelled where it appears, in the row or on the link itself, not only here. A paid or affiliate link will say so in the link.",
              "It will never change a published rate, an effective date, a verified-on date, or the rule that decides the ordering. A paid row will be marked and left out of any “best rate” comparison.",
              "No advertiser will be shown content before publication, or be able to approve, change or veto it.",
            ],
          },
          "If one of those promises ever becomes inconvenient, the right thing is to turn down the money, not to drop the promise.",
        ],
      },
      {
        id: "ads",
        heading: "Advertising",
        blocks: [
          "There is no third-party advertising on the site today. If advertising is added, it will be clearly separated from the verified product table, never styled to look like a rate or a recommendation, and never placed where it could be mistaken for part of a comparison.",
          "Advertisers would have no access to what you type into the calculator. The site runs no analytics or tracking scripts, and your figures stay in your browser unless you choose to save a plan to an account — the privacy policy sets that out in full.",
        ],
      },
      {
        id: "writing",
        heading: "Who writes this, and how",
        blocks: [
          "The guides and explanations are written for this site rather than assembled from elsewhere, and are deliberately written to stay true over time instead of being generated for every salary figure somebody might search for.",
          "The Sinhala and Tamil versions are machine-assisted translations of the English, awaiting review by native speakers; until that review is done the English is authoritative. Every qualification in the English has to survive translation — a hedge is never turned into a promise, and no rate, guarantee or advice is added that the English does not contain.",
        ],
      },
      {
        id: "corrections",
        heading: "Corrections, complaints and conflicts of interest",
        blocks: [
          `Errors are corrected on the page itself, with the date updated, rather than quietly edited away. If you think something here is wrong, unfair or misleading, write to ${CONTACT_EMAIL} and say what and why.`,
          "If the operator ever holds a product the site writes about, or has any other interest a reader would want to know about, it will be stated on the page in question.",
        ],
      },
    ],
  },

  si: {
    title: "කර්තෘ ප්‍රතිපත්තිය",
    summary:
      "LankaSave හි කර්තෘ ස්වාධීනත්වය: කිසිදු සැපයුම්කරුවෙක් ස්ථානගත කිරීම සඳහා නොගෙවයි, මෙහි කිසිවක් උපදෙස් නොවේ, තවද අනාගතයේ ලැයිස්තුගත කිරීමේ ගිවිසුමක්, අනුබද්ධ සබැඳියක් හෝ දැන්වීමක් හෙළි කරන්නේ හරියටම කෙසේද.",
    highlights: [
      "කිසිදු බැංකුවක්, මුදල් සමාගමක් හෝ අරමුදල් කළමනාකරුවෙක් — මුදලින් හෝ වෙනත් ආකාරයකින් — මෙහි පෙනී සිටීමට, ඉහළින් පෙනී සිටීමට හෝ යම් ආකාරයකින් විස්තර වීමට ගෙවා නැත.",
      "අද වන විට අඩවිය කිසිවක් උපයන්නේ නැත: දැන්වීම් නැත, අනුග්‍රහය දැක්වූ පේළි නැත, යොමු කිරීමේ ගාස්තු නැත, අනුබද්ධ සබැඳි නැත.",
      "එය කවදා හෝ වෙනස් වන්නේ නම්, පළමු පාඨකයා එය දැකීමට පෙර මෙම පිටුවේ හෙළි කර, එය පෙනෙන තැනදීම ලේබල් කෙරේ.",
      "කිසිදු ගෙවීමක් මගින් පළ කළ අනුපාතයක්, දිනයක් හෝ පෙළගැස්ම තීරණය කරන රීතිය කිසි විටෙකත් වෙනස් නොවේ.",
    ],
    sections: [
      {
        id: "independence",
        heading: "ස්ථානගත කිරීම සඳහා කිසිදු සැපයුම්කරුවෙක් නොගෙවයි",
        blocks: [
          "කිසිදු බැංකුවක්, මුදල් සමාගමක්, අරමුදල් කළමනාකරුවෙක්, තැරැව්කරුවෙක් හෝ නියෝජිතයෙක් — මුදලින්, භාණ්ඩවලින් හෝ වෙනත් කිසිදු ආකාරයකින් — LankaSave හි පෙනී සිටීමට, තවත් සැපයුම්කරුවෙකුට ඉහළින් පෙනී සිටීමට හෝ යම් ආකාරයකින් විස්තර වීමට ගෙවා නැත. පළ කිරීමට පෙර කිසිවෙකු මෙම අන්තර්ගතය සමාලෝචනය කර, අනුමත කර හෝ දැක නැත.",
          "අද වන විට අඩවිය කිසිවක්ම උපයන්නේ නැත: දැන්වීම් නැත, අනුග්‍රහය දැක්වූ පේළි නැත, යොමු කිරීමේ හෝ හඳුන්වාදීමේ ගාස්තු නැත, අනුබද්ධ සබැඳි නැත, ගෙවන ලද පුවත් ලිපි නැත. නිෂ්පාදන වගුවේ ස්ථානයක්, මාර්ගෝපදේශයක සඳහනක් හෝ අප්‍රසන්න වාක්‍යයක් ඉවත් කිරීමක් කිසිවෙකුට මිලදී ගත නොහැකිය.",
        ],
      },
      {
        id: "ordering",
        heading: "පෙළගැස්ම තීරණය කරන ආකාරය",
        blocks: [
          "නිෂ්පාදන කාණ්ඩ අනුව බෙදා, දින සහිත සංක්ෂිප්ත චිත්‍රයේ ඇති සංඛ්‍යා මත සංසන්දනය කෙරේ. සැපයුම්කරුවෙකුගේ දැන්වීම්, ප්‍රමාණය, හිමිකාරිත්වය හෝ අඩවිය සමඟ කතා කිරීමට ඇති කැමැත්ත, එය පෙනෙන තැනට කිසිදු බලපෑමක් නොකරයි; තවද අඩවියට විරුද්ධව කතා කළ නිසා කිසිදු සැපයුම්කරුවෙක් ඉවත් කරනු නොලැබේ.",
          "තීරණයක් ගත යුතු තැන — ඇතුළත් කළ යුතු නිෂ්පාදන මොනවාද, කොන්දේසියක් විස්තර කළ යුතු ආකාරය — භාවිත කරන රීතිය ක්‍රමවේද පිටුවේ ලියා ඇත; එබැවින් ඔබට එය දැක, එයට විරුද්ධ විය හැකිය.",
        ],
      },
      {
        id: "future",
        heading: "කවදා හෝ මුදල් හුවමාරු වන්නේ නම්",
        blocks: [
          "නොමිලේ ලැබෙන අඩවියකට කවදා හෝ සත්කාරක සේවා වියදම දැරීමට සිදු වන බැවින්, එයින් කිසිවක් උපයා ගැනීමට පෙර සිදු වන දේ දැන්ම ලියා තැබීම වටී. LankaSave කවදා හෝ දැන්වීම්, ගෙවන ලද ලැයිස්තුගත කිරීමක්, අනුග්‍රහයක්, අනුබද්ධ සබැඳියක් හෝ යොමු කිරීමේ ගාස්තුවක් භාර ගන්නේ නම්:",
          {
            list: [
              "එය කුමක්ද, ගෙවන්නේ කවුද, කුමන දිනයේ සිටද යන්න — පළමු පාඨකයා එය දැකීමට පෙර — මෙම පිටුවේ හෙළි කෙරේ.",
              "එය පෙනෙන තැනදීම, පේළියේ හෝ සබැඳියේම ලේබල් කෙරේ; මෙහි පමණක් නොවේ. ගෙවන ලද හෝ අනුබද්ධ සබැඳියක් එසේ බව සබැඳියේම කියයි.",
              "එය පළ කළ අනුපාතයක්, බලාත්මක දිනයක්, තහවුරු කළ දිනයක් හෝ පෙළගැස්ම තීරණය කරන රීතිය කිසි විටෙකත් වෙනස් නොකරයි. ගෙවන ලද පේළියක් ලකුණු කර, “හොඳම අනුපාතය” සංසන්දනයෙන් ඉවත් කෙරේ.",
              "පළ කිරීමට පෙර කිසිදු දැන්වීම්කරුවෙකුට අන්තර්ගතය පෙන්වනු නොලැබේ; එය අනුමත කිරීමට, වෙනස් කිරීමට හෝ වාරණය කිරීමට ඔවුන්ට නොහැකිය.",
            ],
          },
          "එම පොරොන්දුවලින් එකක් කවදා හෝ අපහසු වන්නේ නම්, කළ යුතු නිවැරදි දෙය වන්නේ පොරොන්දුව අත්හැරීම නොව මුදල ප්‍රතික්ෂේප කිරීමයි.",
        ],
      },
      {
        id: "ads",
        heading: "දැන්වීම්",
        blocks: [
          "අද අඩවියේ තෙවන පාර්ශ්ව දැන්වීම් නැත. දැන්වීම් එකතු කරන්නේ නම්, ඒවා තහවුරු කළ නිෂ්පාදන වගුවෙන් පැහැදිලිව වෙන් කර, අනුපාතයක් හෝ නිර්දේශයක් සේ පෙනෙන ලෙස කිසි විටෙකත් සකස් නොකර, සංසන්දනයක කොටසක් ලෙස වැරදි වැටහීමක් ඇති විය හැකි තැනක කිසි විටෙකත් නොතබනු ලැබේ.",
          "ඔබ ගණකයට ඇතුළත් කරන දේට දැන්වීම්කරුවන්ට ප්‍රවේශයක් නැත. අඩවිය විශ්ලේෂණ (analytics) හෝ ලුහුබැඳීමේ ස්ක්‍රිප්ට් කිසිවක් ක්‍රියාත්මක නොකරන අතර, ඔබ ගිණුමකට සැලැස්මක් සුරැකීමට තෝරා නොගන්නේ නම් ඔබේ සංඛ්‍යා ඔබේ බ්‍රව්සරය තුළම පවතී — රහස්‍යතා ප්‍රතිපත්තිය එය සම්පූර්ණයෙන් දක්වයි.",
        ],
      },
      {
        id: "writing",
        heading: "මේවා ලියන්නේ කවුද, කෙසේද",
        blocks: [
          "මාර්ගෝපදේශ සහ පැහැදිලි කිරීම් වෙනත් තැන්වලින් එකතු කරනවා වෙනුවට මේ අඩවිය සඳහාම ලියා ඇති අතර, යමෙකු සොයන්නට ඉඩ ඇති සෑම වැටුප් සංඛ්‍යාවක් සඳහාම උත්පාදනය කරනවා වෙනුවට කාලයක් තිස්සේ සත්‍ය ලෙස පවතින ආකාරයට හිතාමතාම ලියා ඇත.",
          "සිංහල සහ දෙමළ අනුවාද ඉංග්‍රීසියේ යන්ත්‍ර-සහායක පරිවර්තන වන අතර, ස්වදේශීය කථිකයන්ගේ සමාලෝචනයට නියමිතය; එම සමාලෝචනය අවසන් වන තුරු ඉංග්‍රීසි අනුවාදය බලපවත්වයි. ඉංග්‍රීසියේ ඇති සෑම සීමා කිරීමක්ම පරිවර්තනයේදීත් රැකිය යුතුය — සීමා කිරීමක් කිසි විටෙකත් පොරොන්දුවක් බවට හරවනු නොලබන අතර, ඉංග්‍රීසියේ නැති අනුපාත, සහතික හෝ උපදෙස් එකතු කරනු ද නොලැබේ.",
        ],
      },
      {
        id: "corrections",
        heading: "නිවැරදි කිරීම්, පැමිණිලි සහ අවශ්‍යතා ගැටුම්",
        blocks: [
          `වැරදි නිහඬව සංස්කරණය කර ඉවත් කරනවා වෙනුවට, දිනය යාවත්කාලීන කරමින් පිටුවේම නිවැරදි කෙරේ. මෙහි යමක් වැරදි, අයුක්ති සහගත හෝ නොමඟ යවන සුළු යැයි ඔබ සිතන්නේ නම්, කුමක්ද සහ ඇයි කියා ${CONTACT_EMAIL} වෙත ලියන්න.`,
          "අඩවිය ලියන නිෂ්පාදනයක් ක්‍රියාකරු කවදා හෝ දරන්නේ නම්, හෝ පාඨකයෙකු දැන ගැනීමට කැමති වෙනත් අවශ්‍යතාවක් ඇත්නම්, එය අදාළ පිටුවේ ප්‍රකාශ කෙරේ.",
        ],
      },
    ],
  },

  ta: {
    title: "ஆசிரியக் கொள்கை",
    summary:
      "LankaSave-இன் ஆசிரிய சுதந்திரம்: எந்த வழங்குநரும் இடம்பெறுவதற்குப் பணம் செலுத்துவதில்லை, இங்குள்ள எதுவும் ஆலோசனை அல்ல, எதிர்காலத்தில் ஒரு பட்டியல் ஒப்பந்தம், இணைப்புக் கண்ணி அல்லது விளம்பரம் எவ்வாறு வெளிப்படுத்தப்படும் என்பதும் இதில் உள்ளது.",
    highlights: [
      "எந்த வங்கியும், நிதி நிறுவனமும், நிதி முகாமையாளரும் — பணமாகவோ வேறு வடிவிலோ — இங்கு இடம்பெறவோ, மேலே இடம்பெறவோ, ஒரு குறிப்பிட்ட முறையில் விவரிக்கப்படவோ பணம் செலுத்தியதில்லை.",
      "இன்றுவரை இணையதளம் எதையும் சம்பாதிப்பதில்லை: விளம்பரம் இல்லை, நிதியுதவி பெற்ற வரிசைகள் இல்லை, பரிந்துரைக் கட்டணம் இல்லை, இணைப்புக் கண்ணிகள் இல்லை.",
      "அது எப்போதாவது மாறினால், முதல் வாசகர் பார்ப்பதற்கு முன் இந்தப் பக்கத்தில் வெளிப்படுத்தப்பட்டு, அது தோன்றும் இடத்திலேயே குறிக்கப்படும்.",
      "எந்தப் பணமும், வெளியிடப்பட்ட விகிதத்தையோ, திகதியையோ, வரிசையைத் தீர்மானிக்கும் விதியையோ ஒருபோதும் மாற்றாது.",
    ],
    sections: [
      {
        id: "independence",
        heading: "இடம்பெறுவதற்கு எந்த வழங்குநரும் பணம் செலுத்துவதில்லை",
        blocks: [
          "எந்த வங்கியும், நிதி நிறுவனமும், நிதி முகாமையாளரும், தரகரும், முகவரும் — பணமாகவோ, பொருளாகவோ, வேறு எந்த வடிவிலோ — LankaSave-இல் இடம்பெறவோ, இன்னொரு வழங்குநருக்கு மேலே இடம்பெறவோ, ஒரு குறிப்பிட்ட முறையில் விவரிக்கப்படவோ பணம் செலுத்தியதில்லை. வெளியிடுவதற்கு முன் இந்த உள்ளடக்கத்தை யாரும் மீளாய்வு செய்யவில்லை, அனுமதிக்கவில்லை, பார்க்கவும் இல்லை.",
          "இன்றுவரை இணையதளம் எதையுமே சம்பாதிப்பதில்லை: விளம்பரம் இல்லை, நிதியுதவி பெற்ற வரிசைகள் இல்லை, பரிந்துரை அல்லது அறிமுகக் கட்டணம் இல்லை, இணைப்புக் கண்ணிகள் இல்லை, கட்டணச் செய்தி மடல்கள் இல்லை. தயாரிப்பு அட்டவணையில் ஓர் இடத்தையோ, வழிகாட்டியில் ஒரு குறிப்பையோ, பிடிக்காத ஒரு வாக்கியத்தை நீக்குவதையோ யாரும் விலைக்கு வாங்க முடியாது.",
        ],
      },
      {
        id: "ordering",
        heading: "வரிசை தீர்மானிக்கப்படும் முறை",
        blocks: [
          "தயாரிப்புகள் வகைப்படி தொகுக்கப்பட்டு, திகதியிடப்பட்ட பட நிலையில் உள்ள தொகைகளின் அடிப்படையில் ஒப்பிடப்படுகின்றன. ஒரு வழங்குநரின் விளம்பரம், அளவு, உரிமையுடைமை அல்லது இணையதளத்துடன் பேசும் விருப்பம் — எதுவும் அது தோன்றும் இடத்தைப் பாதிப்பதில்லை; இணையதளத்தை விமர்சித்ததற்காக எந்த வழங்குநரும் விலக்கப்படுவதும் இல்லை.",
          "ஒரு முடிவு எடுக்க வேண்டிய இடத்தில் — எந்த தயாரிப்புகளைச் சேர்ப்பது, ஒரு நிபந்தனையை எவ்வாறு விவரிப்பது — பயன்படுத்தப்படும் விதி முறையியல் பக்கத்தில் எழுதப்பட்டுள்ளது; எனவே அதை நீங்கள் பார்க்கலாம், அதை மறுக்கவும் முடியும்.",
        ],
      },
      {
        id: "future",
        heading: "எப்போதாவது பணம் கைமாறினால்",
        blocks: [
          "இலவச இணையதளமும் ஒரு நாள் சேவையகச் செலவைச் சந்திக்க வேண்டும்; எனவே அதில் எதையும் சம்பாதிப்பதற்கு முன் என்ன நடக்கும் என்பதை இப்போதே எழுதி வைப்பது நல்லது. LankaSave எப்போதாவது விளம்பரம், கட்டணப் பட்டியல், நிதியுதவி, இணைப்புக் கண்ணி அல்லது பரிந்துரைக் கட்டணத்தை ஏற்றுக்கொண்டால்:",
          {
            list: [
              "அது என்ன, யார் செலுத்துகிறார், எந்தத் திகதியிலிருந்து — முதல் வாசகர் பார்ப்பதற்கு முன் — இந்தப் பக்கத்தில் வெளிப்படுத்தப்படும்.",
              "அது தோன்றும் இடத்திலேயே, வரிசையிலோ கண்ணியிலேயோ குறிக்கப்படும்; இங்கு மட்டும் அல்ல. கட்டணம் பெற்ற அல்லது இணைப்புக் கண்ணி, அதைக் கண்ணியிலேயே சொல்லும்.",
              "வெளியிடப்பட்ட விகிதம், அமலாகும் திகதி, சரிபார்ப்புத் திகதி அல்லது வரிசையைத் தீர்மானிக்கும் விதி — எதையும் அது ஒருபோதும் மாற்றாது. கட்டணம் பெற்ற வரிசை குறிக்கப்பட்டு, “சிறந்த விகிதம்” ஒப்பீட்டிலிருந்து விலக்கப்படும்.",
              "வெளியிடுவதற்கு முன் எந்த விளம்பரதாரருக்கும் உள்ளடக்கம் காட்டப்படாது; அதை அனுமதிக்கவோ, மாற்றவோ, தடுக்கவோ அவர்களால் முடியாது.",
            ],
          },
          "அந்த உறுதிமொழிகளில் ஒன்று எப்போதாவது சங்கடமாகிவிட்டால், செய்ய வேண்டிய சரியான செயல் உறுதிமொழியைக் கைவிடுவது அல்ல — பணத்தை மறுப்பதே.",
        ],
      },
      {
        id: "ads",
        heading: "விளம்பரம்",
        blocks: [
          "இன்று இணையதளத்தில் மூன்றாம் தரப்பு விளம்பரம் இல்லை. விளம்பரம் சேர்க்கப்பட்டால், அது சரிபார்க்கப்பட்ட தயாரிப்பு அட்டவணையிலிருந்து தெளிவாகப் பிரிக்கப்படும்; விகிதமாகவோ பரிந்துரையாகவோ தோன்றும்படி ஒருபோதும் வடிவமைக்கப்படாது; ஒப்பீட்டின் பகுதி என்று தவறாக எண்ணக்கூடிய இடத்தில் ஒருபோதும் வைக்கப்படாது.",
          "நீங்கள் கணிப்பானில் உள்ளிடுவதை விளம்பரதாரர்கள் அணுக முடியாது. இணையதளம் பகுப்பாய்வு அல்லது கண்காணிப்பு ஸ்கிரிப்ட் எதையும் இயக்குவதில்லை; ஒரு திட்டத்தைக் கணக்கில் சேமிக்க நீங்கள் தேர்வு செய்யாவிட்டால் உங்கள் தொகைகள் உங்கள் உலாவியிலேயே இருக்கும் — தனியுரிமைக் கொள்கை அதை முழுமையாக விளக்குகிறது.",
        ],
      },
      {
        id: "writing",
        heading: "இதை எழுதுவது யார், எப்படி",
        blocks: [
          "வழிகாட்டிகளும் விளக்கங்களும் வேறு இடங்களிலிருந்து திரட்டப்படாமல் இந்த இணையதளத்துக்காகவே எழுதப்படுகின்றன; யாரோ தேடக்கூடிய ஒவ்வொரு சம்பளத் தொகைக்கும் தனியே உருவாக்குவதற்குப் பதிலாக, காலத்துக்கும் உண்மையாக நிற்கும் வகையில் திட்டமிட்டே எழுதப்படுகின்றன.",
          "சிங்களம் மற்றும் தமிழ் பதிப்புகள் ஆங்கிலத்தின் இயந்திர-உதவி மொழிபெயர்ப்புகள்; தாய்மொழிப் பேச்சாளர்களின் மீளாய்வுக்குக் காத்திருக்கின்றன. அந்த மீளாய்வு முடியும்வரை ஆங்கிலப் பதிப்பே அதிகாரபூர்வமானது. ஆங்கிலத்தில் உள்ள ஒவ்வொரு கட்டுப்பாடும் மொழிபெயர்ப்பிலும் தப்பிப் பிழைக்க வேண்டும் — ஒரு கட்டுப்பாடு ஒருபோதும் உறுதிமொழியாக மாற்றப்படுவதில்லை; ஆங்கிலத்தில் இல்லாத விகிதம், உத்தரவாதம் அல்லது ஆலோசனை சேர்க்கப்படுவதும் இல்லை.",
        ],
      },
      {
        id: "corrections",
        heading: "திருத்தங்கள், முறைப்பாடுகள், நலன் முரண்பாடுகள்",
        blocks: [
          `தவறுகள் அமைதியாகத் திருத்தி மறைக்கப்படுவதில்லை; திகதியைப் புதுப்பித்து அந்தப் பக்கத்திலேயே திருத்தப்படுகின்றன. இங்குள்ள எதுவும் தவறு, நியாயமற்றது அல்லது தவறாக வழிநடத்துவது என நீங்கள் கருதினால், என்ன, ஏன் என்பதைச் சொல்லி ${CONTACT_EMAIL} க்கு எழுதுங்கள்.`,
          "இணையதளம் எழுதும் ஒரு தயாரிப்பை இயக்குநர் எப்போதாவது வைத்திருந்தால், அல்லது வாசகர் அறிய விரும்பும் வேறு ஏதேனும் நலன் இருந்தால், அது அந்தப் பக்கத்திலேயே அறிவிக்கப்படும்.",
        ],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

export const contactContent: Record<Locale, LegalDocument> = {
  en: {
    title: "Contact",
    summary: `How to reach LankaSave: one email address (${CONTACT_EMAIL}), what to include so a question can be answered in one reply, and what the site cannot do for you.`,
    highlights: [
      `Email ${CONTACT_EMAIL} — the only way to reach LankaSave.`,
      "One person reads that mailbox, so no response time is promised. Rate corrections and security reports are read first.",
      "Never send your NIC number, bank login, card details or passwords. They are never needed.",
      "No personal financial advice, and nothing here can open an account or move money for you.",
    ],
    sections: [
      {
        id: "email",
        heading: "Email",
        blocks: [
          `Write to ${CONTACT_EMAIL}. Email is the only way to reach LankaSave: there is no call centre, no office counter and no direct-message channel, and nobody from LankaSave will ever telephone you.`,
          "One person reads that mailbox, so no response time is promised. Corrections to a published rate and reports of a security problem are read first.",
        ],
      },
      {
        id: "what-helps",
        heading: "What to include",
        blocks: [
          "A few details turn a question into something answerable in one reply instead of three:",
          {
            list: [
              "A rate correction: the provider, the product, a link to the provider's own page and what that page says today.",
              "Something broken: the address of the page, your browser, and the language you were reading in.",
              "A question about your own figures: what you entered and what you expected — but see the limits below.",
              "A data or privacy request: the email address on the account. Your identity may have to be confirmed before anything is changed or deleted.",
            ],
          },
          "Please do not send your NIC number, bank login, card details or passwords. LankaSave never needs any of them, and a message containing them will be deleted.",
        ],
      },
      {
        id: "cannot",
        heading: "What LankaSave cannot do",
        blocks: [
          "Some requests have to be turned down, however reasonable they are:",
          {
            list: [
              "No personal financial advice, and no answer to “which product should I choose?” — that needs a licensed adviser who knows your whole situation.",
              "No opening, holding, transferring or withdrawing of money, and no dealing with a provider on your behalf.",
              "No introductions, commission arrangements or paid placement — see the editorial policy.",
              "No confirmation of a provider's current rate: only the provider can give you that.",
            ],
          },
        ],
      },
      {
        id: "security",
        heading: "Reporting a security problem",
        blocks: [
          `If you find a vulnerability, or anything that could expose other people's data, email ${CONTACT_EMAIL} with enough detail to reproduce it, and please allow a reasonable chance to fix it before publishing it anywhere. Reports are welcome and will not be answered with legal threats.`,
        ],
      },
    ],
  },

  si: {
    title: "සම්බන්ධ වන්න",
    summary: `LankaSave සමඟ සම්බන්ධ වන ආකාරය: එක් විද්‍යුත් තැපැල් ලිපිනයක් (${CONTACT_EMAIL}), එක් පිළිතුරකින් ප්‍රශ්නයට උත්තර දිය හැකි වන පරිදි ඇතුළත් කළ යුතු දේ, සහ අඩවියට ඔබ වෙනුවෙන් කළ නොහැකි දේ.`,
    highlights: [
      `${CONTACT_EMAIL} වෙත ලියන්න — LankaSave සමඟ සම්බන්ධ විය හැකි එකම මාර්ගය.`,
      "එම තැපැල් පෙට්ටිය කියවන්නේ එක් පුද්ගලයෙකු බැවින්, පිළිතුරු දෙන කාලයක් පොරොන්දු නොවේ. අනුපාත නිවැරදි කිරීම් සහ ආරක්ෂක වාර්තා පළමුව කියවනු ලැබේ.",
      "ඔබේ ජාතික හැඳුනුම්පත් අංකය, බැංකු පුරනය වීමේ විස්තර, කාඩ්පත් විස්තර හෝ මුරපද කිසි විටෙකත් නොයවන්න. ඒවා කිසි විටෙකත් අවශ්‍ය නැත.",
      "පුද්ගලික මූල්‍ය උපදෙස් නැත; තවද මෙහි කිසිවකට ඔබ වෙනුවෙන් ගිණුමක් විවෘත කිරීමට හෝ මුදල් මාරු කිරීමට නොහැකිය.",
    ],
    sections: [
      {
        id: "email",
        heading: "විද්‍යුත් තැපෑල",
        blocks: [
          `${CONTACT_EMAIL} වෙත ලියන්න. LankaSave සමඟ සම්බන්ධ විය හැකි එකම මාර්ගය විද්‍යුත් තැපෑලයි: ඇමතුම් මධ්‍යස්ථානයක්, කාර්යාල කවුළුවක් හෝ සෘජු පණිවිඩ මාර්ගයක් නැත; තවද LankaSave වෙතින් කිසිවෙකු ඔබට කිසි විටෙකත් දුරකථනයෙන් කතා නොකරයි.`,
          "එම තැපැල් පෙට්ටිය කියවන්නේ එක් පුද්ගලයෙකු බැවින්, පිළිතුරු දෙන කාලයක් පොරොන්දු නොවේ. පළ කළ අනුපාතයක නිවැරදි කිරීම් සහ ආරක්ෂක ගැටලුවක් පිළිබඳ වාර්තා පළමුව කියවනු ලැබේ.",
        ],
      },
      {
        id: "what-helps",
        heading: "ඇතුළත් කළ යුතු දේ",
        blocks: [
          "විස්තර කිහිපයක් මගින්, ප්‍රශ්නයක් පිළිතුරු තුනකින් නොව එක් පිළිතුරකින් විසඳිය හැකි එකක් බවට පත් වේ:",
          {
            list: [
              "අනුපාත නිවැරදි කිරීමක්: සැපයුම්කරු, නිෂ්පාදනය, සැපයුම්කරුගේම පිටුවට සබැඳියක් සහ එම පිටුවේ අද ඇති දේ.",
              "යමක් වැඩ නොකරන විට: පිටුවේ ලිපිනය, ඔබේ බ්‍රව්සරය, සහ ඔබ කියවමින් සිටි භාෂාව.",
              "ඔබේම සංඛ්‍යා ගැන ප්‍රශ්නයක්: ඔබ ඇතුළත් කළ දේ සහ ඔබ අපේක්ෂා කළ දේ — නමුත් පහත සීමා බලන්න.",
              "දත්ත හෝ රහස්‍යතා ඉල්ලීමක්: ගිණුමේ ඇති විද්‍යුත් තැපැල් ලිපිනය. යමක් වෙනස් කිරීමට හෝ මකා දැමීමට පෙර ඔබේ අනන්‍යතාව තහවුරු කිරීමට සිදු විය හැකිය.",
            ],
          },
          "කරුණාකර ඔබේ ජාතික හැඳුනුම්පත් අංකය, බැංකු පුරනය වීමේ විස්තර, කාඩ්පත් විස්තර හෝ මුරපද නොයවන්න. LankaSave ට ඒවායින් කිසිවක් කිසි විටෙකත් අවශ්‍ය නැත; ඒවා අඩංගු පණිවිඩයක් මකා දමනු ලැබේ.",
        ],
      },
      {
        id: "cannot",
        heading: "LankaSave ට කළ නොහැකි දේ",
        blocks: [
          "කොතරම් සාධාරණ වුවද, ඇතැම් ඉල්ලීම් ප්‍රතික්ෂේප කිරීමට සිදු වේ:",
          {
            list: [
              "පුද්ගලික මූල්‍ය උපදෙස් නැත; “මම තෝරා ගත යුතු නිෂ්පාදනය කුමක්ද?” යන්නට පිළිතුරක් ද නැත — ඒ සඳහා ඔබේ මුළු තත්වය දන්නා බලපත්‍රලාභී උපදේශකයෙකු අවශ්‍යයි.",
              "මුදල් තැන්පත් කිරීම, රඳවා ගැනීම, මාරු කිරීම හෝ ආපසු ගැනීම නැත; ඔබ වෙනුවෙන් සැපයුම්කරුවෙකු සමඟ ගනුදෙනු කිරීම ද නැත.",
              "හඳුන්වාදීම්, කොමිස් ගිවිසුම් හෝ ගෙවන ලද ස්ථානගත කිරීම් නැත — කර්තෘ ප්‍රතිපත්තිය බලන්න.",
              "සැපයුම්කරුවෙකුගේ වර්තමාන අනුපාතය තහවුරු කිරීමක් නැත: එය ඔබට දිය හැක්කේ සැපයුම්කරුට පමණි.",
            ],
          },
        ],
      },
      {
        id: "security",
        heading: "ආරක්ෂක ගැටලුවක් වාර්තා කිරීම",
        blocks: [
          `දුර්වලතාවක්, හෝ වෙනත් අයගේ දත්ත නිරාවරණය කළ හැකි යමක් ඔබ සොයා ගත්තොත්, එය නැවත ඇති කළ හැකි තරම් විස්තර සමඟ ${CONTACT_EMAIL} වෙත ලියන්න; තවද එය කොතැනකවත් පළ කිරීමට පෙර එය නිවැරදි කිරීමට සාධාරණ අවස්ථාවක් ලබා දෙන්න. එවැනි වාර්තා පිළිගැනීමට ලක් වන අතර, ඒවාට නීතිමය තර්ජනවලින් පිළිතුරු දෙනු නොලැබේ.`,
        ],
      },
    ],
  },

  ta: {
    title: "தொடர்பு",
    summary: `LankaSave-ஐ அணுகும் முறை: ஒரே ஒரு மின்னஞ்சல் முகவரி (${CONTACT_EMAIL}), ஒரே பதிலில் கேள்விக்கு விடையளிக்க உதவும் விவரங்கள், இணையதளம் உங்களுக்காகச் செய்ய முடியாதவை.`,
    highlights: [
      `${CONTACT_EMAIL} க்கு எழுதுங்கள் — LankaSave-ஐ அணுகக்கூடிய ஒரே வழி.`,
      "அந்த அஞ்சல் பெட்டியை ஒரே நபர் படிக்கிறார்; எனவே பதிலளிக்கும் காலம் உறுதியளிக்கப்படவில்லை. விகிதத் திருத்தங்களும் பாதுகாப்பு அறிவிப்புகளும் முதலில் படிக்கப்படும்.",
      "உங்கள் NIC இலக்கம், வங்கி உள்நுழைவு விவரங்கள், அட்டை விவரங்கள் அல்லது கடவுச்சொற்களை ஒருபோதும் அனுப்ப வேண்டாம். அவை ஒருபோதும் தேவைப்படுவதில்லை.",
      "தனிப்பட்ட நிதி ஆலோசனை இல்லை; உங்களுக்காகக் கணக்கைத் திறக்கவோ பணத்தை நகர்த்தவோ இங்கு எதுவும் செய்ய முடியாது.",
    ],
    sections: [
      {
        id: "email",
        heading: "மின்னஞ்சல்",
        blocks: [
          `${CONTACT_EMAIL} க்கு எழுதுங்கள். LankaSave-ஐ அணுகக்கூடிய ஒரே வழி மின்னஞ்சல்: அழைப்பு மையம் இல்லை, அலுவலகக் கவுன்டர் இல்லை, நேரடிச் செய்தி வழியும் இல்லை; மேலும் LankaSave-இலிருந்து யாரும் உங்களுக்கு ஒருபோதும் தொலைபேசியில் அழைக்க மாட்டார்கள்.`,
          "அந்த அஞ்சல் பெட்டியை ஒரே நபர் படிக்கிறார்; எனவே பதிலளிக்கும் காலம் உறுதியளிக்கப்படவில்லை. வெளியிடப்பட்ட விகிதத்தின் திருத்தங்களும், பாதுகாப்புச் சிக்கல் பற்றிய அறிவிப்புகளும் முதலில் படிக்கப்படும்.",
        ],
      },
      {
        id: "what-helps",
        heading: "சேர்க்க வேண்டிய விவரங்கள்",
        blocks: [
          "சில விவரங்கள், மூன்று பதில்களுக்குப் பதிலாக ஒரே பதிலில் விடையளிக்கக்கூடியதாக ஒரு கேள்வியை மாற்றிவிடும்:",
          {
            list: [
              "விகிதத் திருத்தம்: வழங்குநர், தயாரிப்பு, வழங்குநரின் சொந்தப் பக்கத்துக்கான இணைப்பு, அந்தப் பக்கம் இன்று சொல்வது.",
              "ஏதாவது வேலை செய்யாவிட்டால்: பக்கத்தின் முகவரி, உங்கள் உலாவி, நீங்கள் படித்துக்கொண்டிருந்த மொழி.",
              "உங்கள் சொந்தத் தொகைகள் பற்றிய கேள்வி: நீங்கள் உள்ளிட்டது, நீங்கள் எதிர்பார்த்தது — ஆனால் கீழே உள்ள வரம்புகளைப் பாருங்கள்.",
              "தரவு அல்லது தனியுரிமைக் கோரிக்கை: கணக்கில் உள்ள மின்னஞ்சல் முகவரி. எதையும் மாற்றுவதற்கு அல்லது நீக்குவதற்கு முன் உங்கள் அடையாளத்தை உறுதிப்படுத்த வேண்டியிருக்கலாம்.",
            ],
          },
          "உங்கள் NIC இலக்கம், வங்கி உள்நுழைவு விவரங்கள், அட்டை விவரங்கள் அல்லது கடவுச்சொற்களை அனுப்ப வேண்டாம். LankaSave-க்கு அவை எதுவும் ஒருபோதும் தேவையில்லை; அவை அடங்கிய செய்தி நீக்கப்படும்.",
        ],
      },
      {
        id: "cannot",
        heading: "LankaSave செய்ய முடியாதவை",
        blocks: [
          "எவ்வளவு நியாயமானதாக இருந்தாலும், சில கோரிக்கைகளை மறுக்க வேண்டியிருக்கும்:",
          {
            list: [
              "தனிப்பட்ட நிதி ஆலோசனை இல்லை; “நான் எந்த தயாரிப்பைத் தேர்ந்தெடுக்க வேண்டும்?” என்பதற்கும் பதில் இல்லை — அதற்கு உங்கள் முழு நிலையை அறிந்த உரிமம் பெற்ற ஆலோசகர் தேவை.",
              "பணத்தை வைப்பிடுவது, வைத்திருப்பது, மாற்றுவது அல்லது எடுப்பது இல்லை; உங்கள் சார்பாக வழங்குநருடன் பேசுவதும் இல்லை.",
              "அறிமுகங்கள், தரகு ஏற்பாடுகள், கட்டணம் பெற்ற இடம் — எதுவும் இல்லை; ஆசிரியக் கொள்கையைப் பாருங்கள்.",
              "வழங்குநரின் தற்போதைய விகிதத்தை உறுதிப்படுத்துவது இல்லை: அதை உங்களுக்குத் தர முடிவது வழங்குநரால் மட்டுமே.",
            ],
          },
        ],
      },
      {
        id: "security",
        heading: "பாதுகாப்புச் சிக்கலைத் தெரிவிப்பது",
        blocks: [
          `ஒரு பாதிப்பை, அல்லது பிறரின் தரவை வெளிப்படுத்தக்கூடிய எதையும் கண்டால், அதை மீண்டும் உருவாக்கப் போதுமான விவரங்களுடன் ${CONTACT_EMAIL} க்கு எழுதுங்கள்; மேலும் அதை எங்கும் வெளியிடுவதற்கு முன் சரிசெய்வதற்கு நியாயமான வாய்ப்பை அளியுங்கள். அத்தகைய அறிவிப்புகள் வரவேற்கப்படுகின்றன; அவற்றுக்குச் சட்ட அச்சுறுத்தல்களால் பதிலளிக்கப்படாது.`,
        ],
      },
    ],
  },
};
