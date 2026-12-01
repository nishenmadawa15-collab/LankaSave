// The Sinhala and Tamil versions of the learning guides in ../. One file per
// locale: ./si.ts and ./ta.ts, both typed by GuideTranslation below, so a
// language can be written or revised without touching the other.
//
// STATUS: machine-assisted translation, awaiting review by native speakers.
// The English text in ./guides.ts is authoritative. Every hedge in the English
// ("hypothetical", "not a promise", "check with your provider", …) must survive
// translation — never turn a qualification into a promise, and never add rates,
// guarantees or advice that are not in the English.
//
// TAMIL "RATE" IS வீதம், NOT விகிதம் — decided 2026-12-01, do not re-open without
// the owner. Checked against what Sri Lankan readers actually see: the Central
// Bank's Tamil pages, NSB (வீதம் only), Virakesari, Ada Derana Tamil and
// Thinakkural all write வட்டி வீதம்; விகிதம் is the Indian Tamil register
// (Dinamalar, Vikatan) and appeared in a Sri Lankan outlet only in wire copy
// about a foreign central bank. 160 occurrences were converted. வீதம் also
// keeps the regulator's own distinction — வீதம் is a RATE, விகிதம் is a RATIO —
// and sits in the same family as the சதவீதம் already used for percent.
//
// The three ratio-sense strings keep விகிதாசாரம் (proportionately): the joint
// deposit split in fixed-deposits-for-senior-citizens, the apportioned interest
// in withholding-tax-on-fixed-deposit-interest, and the aggregation in
// deposit-insurance-in-sri-lanka. Any future "ratio" takes விகிதம், not வீதம்.
//
// Glossary (keep consistent across all guides):
//   English                  | Sinhala (si)                        | Tamil (ta)
//   -------------------------|-------------------------------------|-----------------------------------------
//   annual (interest) rate   | වාර්ෂික පොලී අනුපාතය                 | ஆண்டு வட்டி வீதம்
//   quoted rate              | ප්‍රකාශිත අනුපාතය                      | அறிவிக்கப்பட்ட வீதம்
//   AER                      | AER (වාර්ෂික සමාන අනුපාතය)            | AER (ஆண்டுக்குச் சமமான வீதம்)
//   fixed deposit (FD)       | ස්ථාවර තැන්පතුව (FD)                   | நிலையான வைப்பு (FD)
//   money-market account     | මුදල් වෙළඳපොළ ගිණුම                  | பணச் சந்தைக் கணக்கு
//   (money-market) unit trust| (මුදල් වෙළඳපොළ) ඒකක භාරය              | (பணச் சந்தை) யூனிட் டிரஸ்ட் (அலகு நம்பிக்கை நிதியம்)
//   interest                 | පොලිය                                | வட்டி
//   compounding              | සංයුක්ත වීම / පොලියට පොලී             | கூட்டு வட்டி / வட்டிக்கு வட்டி
//   maturity                 | කල්පිරීම                              | முதிர்வு
//   principal                | මුල් මුදල                             | அசல் தொகை
//   inflation                | උද්ධමනය                              | பணவீக்கம்
//   emergency fund           | හදිසි අරමුදල                          | அவசர நிதி
//   withholding tax          | රඳවා ගැනීමේ බද්ද (withholding tax)     | பிடித்து வைத்தல் வரி (withholding tax)
//   deposit insurance        | තැන්පතු රක්ෂණ ක්‍රමය                    | வைப்புக் காப்புறுதித் திட்டம்
//   nominal / real return    | නාමික / සැබෑ ප්‍රතිලාභය                 | பெயரளவு / உண்மையான வருமானம்
//   return (on savings)      | ප්‍රතිලාභය                             | வருமானம்
//   liquidity                | ද්‍රවශීලතාව                            | திரவத்தன்மை (CBSL Tamil; plain-language gloss: பணமாக்கும் வசதி)
//   making charges (gold)    | නිෂ්පාදන ගාස්තු (making charges)       | செய்கூலி (making charges)
//   buy-sell spread          | ගැනුම්-විකුණුම් මිල පරතරය               | வாங்கும்-விற்கும் விலை இடைவெளி
//   calculator               | ගණකය                                 | கணிப்பான்
//   provider                 | සැපයුම්කරු                             | வழங்குநர்
//
// Second glossary, from the sourced guides (added 2026-11-22). These guides are
// legal and procedural, so the terms below were decided by the translator of
// each language against the institutions' own wording and are now precedent.
// The columns are not aligned on purpose: Sinhala and Tamil graphemes have no
// fixed width, so an aligned table here is a lie in every editor. An empty
// entry means that language has not needed the term yet — the next translator
// who does decides it, and reports it so it lands here.
//
//   Advance Income Tax (AIT)
//     si: අත්තිකාරම් ආදායම් බද්ද (Advance Income Tax), then AIT
//     ta: முற்கூட்டிய வருமான வரி, then AIT
//   withholding agent
//     si: රඳවා ගැනීමේ නියෝජිතයා
//     ta: பிடித்து வைக்கும் முகவர்
//   final withholding payment
//     si: අවසාන රඳවා ගැනීමේ ගෙවීම
//     ta: — not set yet
//   year of assessment
//     si: තක්සේරු වර්ෂය
//     ta: மதிப்பீட்டு ஆண்டு
//   assessable income
//     si: තක්සේරු කළ හැකි ආදායම
//     ta: மதிப்பிடத்தக்க வருமானம்
//   personal relief
//     si: පුද්ගල සහන මුදල
//     ta: தனிநபர் நிவாரணம்
//   tax return
//     si: බදු ප්‍රකාශය (tax return)
//     ta: வரிக் கொடுப்பனவு அறிக்கை (tax return)
//   tax band
//     si: — not set yet
//     ta: வரி அடுக்கு
//   tax clearance certificate
//     si: බදු නිෂ්කාශන සහතිකය
//     ta: — not set yet
//   double tax treaty
//     si: ද්විත්ව බදු ගිවිසුම
//     ta: — not set yet
//   resident / non-resident (tax)
//     si: නිවැසි / නිවැසි නොවන
//     ta: — not set yet
//   gross interest
//     si: දළ පොලිය
//     ta: — not set yet
//   gross earnings
//     si: දළ ඉපැයීම්
//     ta: — not set yet
//   payslip
//     si: වැටුප් පත්‍රිකාව
//     ta: — not set yet
//   Sri Lanka Deposit Insurance Scheme
//     si: ශ්‍රී ලංකා තැන්පතු රක්ෂණ යෝජනා ක්‍රමය (SLDIS)
//     ta: SLDIS, glossed once
//   Deposit Insurance and Resolution Dept
//     si: තැන්පතු රක්ෂණ හා විසඳුම් දෙපාර්තමේන්තුව
//     ta: வைப்புக் காப்புறுதி மற்றும் தீர்வுத் திணைக்களம்
//   member institution
//     si: සාමාජික ආයතනය
//     ta: — not set yet
//   coverage limit
//     si: ආවරණ සීමාව
//     ta: — not set yet
//   licensed commercial / specialised bank
//     si: බලපත්‍රලාභී වාණිජ / විශේෂිත බැංකුව
//     ta: உரிமம் பெற்ற வாணிப / விசேட வங்கி
//   licensed finance company
//     si: බලපත්‍රලාභී මුදල් සමාගම
//     ta: — not set yet
//   savings / demand deposits
//     si: ඉතුරුම් / ඉල්ලුම් තැන්පතු
//     ta: — not set yet
//   certificate of deposit
//     si: තැන්පතු සහතිකය
//     ta: — not set yet
//   dormant and abandoned deposits
//     si: නිෂ්ක්‍රීය සහ අත්හළ තැන්පතු
//     ta: — not set yet
//   resolution / winding up
//     si: විසඳුම් ක්‍රියාවලිය / විසුරුවා හැරීම
//     ta: — not set yet
//   liquidity support (in a scheme name)
//     si: — not set yet
//     ta: திரவத்தன்மை ஆதரவு
//   key management personnel
//     si: ප්‍රධාන කළමනාකරණ නිලධාරීන්
//     ta: முக்கிய முகாமைத்துவப் பணியாளர்கள்
//   EPF
//     si: සේවක අර්ථසාධක අරමුදල (EPF)
//     ta: ஊழியர் சேமலாப நிதியம் (EPF)
//   ETF
//     si: සේවක භාර අරමුදල (ETF)
//     ta: ஊழியர் நம்பிக்கைப் பொறுப்பு நிதியம் (ETF)
//   ETF Board
//     si: සේවක භාර අරමුදල් මණ්ඩලය
//     ta: ஊழியர் நம்பிக்கைப் பொறுப்பு நிதிய சபை
//   contribution
//     si: දායක මුදල
//     ta: — not set yet
//   non-contributory
//     si: දායක නොවන
//     ta: பங்களிப்பற்றது (non-contributory)
//   nominee
//     si: නාමිකයා
//     ta: நியமனதாரர் (nominee)
//   legal heirs
//     si: නීත්‍යානුකූල උරුමක්කාරයන්
//     ta: — not set yet
//   dividend
//     si: ලාභාංශය
//     ta: ஈவுத்தொகை
//   pre-retirement payment
//     si: විශ්‍රාම පූර්ව ගෙවීම
//     ta: — not set yet
//   total / permanent incapacitation
//     si: සම්පූර්ණ / ස්ථිර අකර්මණ්‍යතාව
//     ta: — not set yet
//   retrenchment
//     si: සේවකයන් අඩු කිරීම
//     ta: பணியாளர் குறைப்பு
//   corporatisation / nationalisation
//     si: සංස්ථාගත කිරීම / ජනසතු කිරීම
//     ta: — not set yet
//   medical board
//     si: — not set yet
//     ta: வைத்திய சபை
//   National Identity Card (NIC)
//     si: ජාතික හැඳුනුම්පත
//     ta: — not set yet
//   Inland Revenue Department
//     si: දේශීය ආදායම් දෙපාර්තමේන්තුව
//     ta: உள்நாட்டு இறைவரித் திணைக்களம்
//   Commissioner General of Inland Revenue
//     si: දේශීය ආදායම් කොමසාරිස් ජනරාල්
//     ta: உள்நாட்டு இறைவரி ஆணையாளர் நாயகம்
//   Department of Labour
//     si: — not set yet
//     ta: தொழில் திணைக்களம்
//   Commissioner of Labour
//     si: කම්කරු කොමසාරිස්
//     ta: தொழில் ஆணையாளர்
//   Commissioner General of Labour
//     si: කම්කරු කොමසාරිස් ජනරාල්
//     ta: தொழில் ஆணையாளர் நாயகம்
//   Central Bank of Sri Lanka
//     si: ශ්‍රී ලංකා මහ බැංකුව (short form මහ බැංකුව)
//     ta: இலங்கை மத்திய வங்கி
//   Superintendent (of the EPF)
//     si: අධිකාරී (Superintendent)
//     ta: கண்காணிப்பாளர் (Superintendent)
//
// Third glossary block, from the second batch of sourced guides (2026-11-22).
// A product name a customer has to say out loud at a bank counter keeps its
// Latin form on first use, even where a translation exists.
//
//   --- unit trusts and funds
//   Unit Trust Code
//     si: ඒකක භාර සංග්‍රහය (Unit Trust Code)
//     ta: யூனிட் டிரஸ்ட் நெறிமுறை (English once)
//   managing company
//     si: කළමනාකරණ සමාගම
//     ta: முகாமைத்துவ நிறுவனம்
//   trustee
//     si: භාරකරු
//     ta: அறங்காவலர் (reviewer may change this)
//   deposited property
//     si: තැන්පත් කළ දේපල
//     ta: வைப்பிலிடப்பட்ட சொத்து
//   net asset value
//     si: ශුද්ධ වත්කම් වටිනාකම
//     ta: நிகர சொத்துப் பெறுமதி
//   yield (NOT a quoted rate)
//     si: ඵලදාව — kept apart from ප්‍රතිලාභය for return
//     ta: ஈட்டுவீதம் — deliberately not வீதம்
//   dealing day
//     si: ගනුදෙනු දිනය
//     ta: பரிவர்த்தனை நாள்
//   commercial paper
//     si: වාණිජ පත්‍ර
//     ta: வாணிபத் தாள் (English once)
//   pass-through (tax)
//     si: බද්ද ඒකක හිමියා වෙත ගලා යන (pass-through), then the English
//     ta: கடந்து செல்லும் (English once)
//   premature upliftment
//     si: — not set yet
//     ta: முன்கூட்டிய பணம் எடுப்பு
//   --- foreign currency accounts
//   PFCA
//     si: පුද්ගල විදේශ විනිමය ගිණුම (Personal Foreign Currency Account)
//     ta: தனிநபர் அந்நியச் செலாவணிக் கணக்கு, English once
//   NRFC (the old name only)
//     si: නේවාසික නොවන විදේශ විනිමය ගිණුම
//     ta: உள்நாட்டில் வதியாதவர் அந்நியச் செலாவணிக் கணக்கு
//   re-designation
//     si: නැවත නම් කිරීම
//     ta: மீள-நிர்ணயம்
//   Foreign Exchange Act / Department
//     si: විදේශ විනිමය පනත / විදේශ විනිමය දෙපාර්තමේන්තුව
//     ta: அந்நியச் செலாவணிச் சட்டம் / திணைக்களம்
//   Special Deposit Account (SDA)
//     si: විශේෂ තැන්පතු ගිණුම (Special Deposit Account, SDA)
//     ta: விசேட வைப்புக் கணக்கு (SDA)
//   Offshore Banking Unit
//     si: left in Latin - no reliable Sinhala; වෙරළාතීර reads as coastal
//     ta: கடல்கடந்த வங்கியியல் அலகு (English once)
//   Inward Investment Account
//     si: left in Latin - see the review list
//     ta: உள்வரும் முதலீட்டுக் கணக்கு (English once)
//   travel card
//     si: සංචාරක කාඩ්පත
//     ta: பயண அட்டை (travel card)
//   executor / administrator
//     si: අනුමෘත කර්තෘ හෝ පරිපාලක (English once)
//     ta: நிறைவேற்றுநர் / நிர்வாகி
//   --- salary tax (APIT)
//   APIT
//     si: අත්තිකාරම් පුද්ගල ආදායම් බද්ද (Advance Personal Income Tax)
//     ta: முற்கூட்டிய தனிநபர் வருமான வரி, then APIT
//   tax tables
//     si: බදු වගු
//     ta: — not set yet
//   remuneration
//     si: වේතනය
//     ta: — not set yet
//   lump-sum payments
//     si: එකවර ගෙවන මුදල් (lump-sum payments)
//     ta: மொத்தத் தொகைச் செலுத்துகைகள்
//   leave encashment
//     si: නිවාඩු මුදල් කිරීම
//     ta: விடுமுறையைப் பணமாக்குதல்
//   employee share scheme
//     si: සේවක කොටස් යෝජනා ක්‍රමය
//     ta: ஊழியர் பங்குத் திட்டம்
//   primary / secondary employment
//     si: ප්‍රාථමික / ද්විතීයික සේවා නියුක්තිය
//     ta: பிரதான / இரண்டாம் நிலைத் தொழில்
//   instalments / final payment
//     si: වාරික / අවසාන ගෙවීම
//     ta: காலாண்டுத் தவணைகள்
//   income tax file
//     si: ආදායම් බදු ලිපිගොනුව
//     ta: வருமான வரிக் கோப்பு
//   cumulative basis
//     si: සමුච්චිත පදනම
//     ta: — not set yet
//   tax band vs table step
//     si: කලාප (band) / පියවර (step) - the guide turns on the difference
//     ta: வரி அடுக்கு / படி
//   Third Schedule
//     si: තුන්වන උපලේඛනය
//     ta: Third Schedule (as batch 1)
//   fair market value
//     si: — not set yet
//     ta: நியாயமான சந்தைப் பெறுமதி
//   nil
//     si: — not set yet
//     ta: பூஜ்ஜியம், matching aer-explained
//   --- senior citizens and bank forms
//   senior citizens
//     si: ජ්‍යෙෂ්ඨ පුරවැසියන්
//     ta: — not set yet
//   key fact document
//     si: ප්‍රධාන තොරතුරු ලේඛනය (key fact document)
//     ta: முக்கிய தகவல் ஆவணம் (English once)
//   mandate form
//     si: බලය පැවරීමේ ආකෘති පත්‍රය
//     ta: அதிகாரப் படிவம் (English once)
//   KYC
//     si: ඔබේ පාරිභෝගිකයා දැන ගැනීමේ (KYC) ආකෘති පත්‍රය
//     ta: உங்கள் வாடிக்கையாளரை அறிந்துகொள்ளும் (KYC) படிவம்
//   Taxpayer Identification Number
//     si: බදු ගෙවන්නාගේ හැඳුනුම් අංකය (TIN)
//     ta: வரி செலுத்துவோர் அடையாள இலக்கம் - no TIN, the English has none
//   rate then prevailing
//     si: එවිට පවතින අනුපාතය
//     ta: — not set yet
//   conservative (NOT safe)
//     si: ගතානුගතික - never සුරක්ෂිත, which would read as safe
//     ta: — not set yet
//   --- institutions and product names
//   Bank of Ceylon
//     si: ලංකා බැංකුව
//     ta: இலங்கை வங்கி
//   National Savings Bank
//     si: ජාතික ඉතිරිකිරීමේ බැංකුව
//     ta: தேசிய சேமிப்பு வங்கி
//   Regional Development Bank
//     si: ප්‍රාදේශීය සංවර්ධන බැංකුව
//     ta: பிராந்திய அபிவிருத்தி வங்கி
//   Seylan Bank / Habib Bank
//     si: සෙලාන් බැංකුව / හබීබ් බැංකුව
//     ta: செய்லான் வங்கி / ஹபீப் வங்கி, English once
//   DFCC, Capital Alliance, NDB Wealth
//     si: left in Latin as company names
//     ta: left in Latin as company names
//   Gaurawa / Pensioners Account
//     si: ගෞරව (Gaurawa) / විශ්‍රාමිකයන්ගේ ගිණුම (Pensioners Account)
//     ta: Latin kept, so a customer can ask at a counter
//
//   Decided for the ETF guide (2026-12-01). Tamil not set for these yet — the
//   next translator who needs one decides it and reports it here.
//   log-in account
//     si: පිවිසුම් ගිණුම
//   (member) portal
//     si: සාමාජික ද්වාරය
//   member balance / balance
//     si: ශේෂය
//   Member Accounts Division
//     si: සාමාජික ගිණුම් අංශය
//   Assistant / Deputy General Manager
//     si: සහකාර / නියෝජ්‍ය සාමාන්‍යාධිකාරී
//   Chairman
//     si: සභාපති
//   Area Business Manager
//     si: ප්‍රාදේශීය ව්‍යාපාරික කළමනාකරු
//   affidavit
//     si: දිවුරුම් ප්‍රකාශය
//   surcharge
//     si: අධිභාරය
//   (monthly / half-yearly) return
//     si: මාසික / අර්ධ වාර්ෂික ප්‍රකාශය
//   member statement
//     si: සාමාජික ප්‍රකාශය
//   employer registry
//     si: සේවායෝජක ලේඛනය
//   lot reference number
//     si: කණ්ඩායම් යොමු අංකය (lot reference number)
//   Enforcement and Recovery / Enforcement and Prosecution Officers
//     si: බලාත්මක කිරීම සහ අයකර ගැනීම / බලාත්මක කිරීමේ සහ නඩු පැවරීමේ නිලධාරීන්
//   defaulting / non-contributing employer
//     si: පැහැර හරින / දායක නොවන සේවායෝජක
//   self-employed member
//     si: ස්වයං රැකියාවේ නියුතු සාමාජිකයා
//   Larger / Smaller Category
//     si: විශාල / කුඩා ප්‍රවර්ගය
//   regional office
//     si: කලාපීය කාර්යාලය
//   claim application form
//     si: හිමිකම් පෑමේ අයදුම්පත
//   employers' FAQ
//     si: සේවායෝජක නිති අසන පැන (FAQ)
//
// Conventions the sourced guides follow (both languages):
//   - Percentages read as words with the digit kept: si සියයට 10, ta 10 சதவீதம்.
//     The older calculator-context guides use 0% and stay as they are.
//   - Statute citations take each language's own order, so the literal string
//     "No. 11 of 2026" need not appear: si writes 2026 අංක 11 දරන ... පනත.
//   - Section numbers keep the digits: si 84A වන වගනතිය, ta 84A ஆம் பிரிவு.
//   - Dates use Gregorian month names, never a POYA month name.
//   - Latin acronyms stay as the banks write them (FD, AER, AIT, WHT, EPF, ETF,
//     SLDIS, APIT, NRFC, PFCA, ATM) and are glossed once per guide on first use.
//   - Amounts are never regrouped: Rs. 1,800,000 stays as it is, never 18,00,000.
import type { GuideSection } from "../types";

/** A guide in one language. Any field left out falls back to the English. */
export interface GuideTranslation {
  title?: string;
  summary?: string;
  sections?: GuideSection[];
}
