import type { Guide } from "./types";

export const guide: Guide = {
  slug: "nrfc-and-pfca-accounts",
  title: "NRFC and PFCA foreign currency accounts",
  summary:
    "Why the NRFC you were told to open is now called a PFCA, who may hold one, what it may be credited with and debited for, and how it differs from a rupee savings account or fixed deposit.",
  readMinutes: 5,
  writtenOn: "2026-11-22",
  sections: [
    {
      heading: "One account, two names",
      body: [
        "If you have worked abroad and sent money home, someone has probably told you to open an NRFC - a Non-Resident Foreign Currency account. The name survives in conversation and on old paperwork, but a foreign currency account held by an individual at a licensed bank here is now a Personal Foreign Currency Account, or PFCA, governed by the Foreign Exchange Act, No. 12 of 2017 and the directions issued under it by the Department of Foreign Exchange.",
        "This was a re-designation rather than a new product. DFCC Bank states that NRFC, RFC, RNNFC, NRNNFC and FCAIPSE-Employee accounts have been re-designated as PFCA, and Bank of Ceylon calls the PFCA the account previously known as an NRFC. Ask for an NRFC and you will be given a PFCA, so read the current rules rather than what was true years ago.",
      ],
    },
    {
      heading: "Who may open one",
      body: [
        "The eligibility lists are wider than the old name suggests. Both Habib Bank and Bank of Ceylon list an individual including a minor who is a Sri Lankan national; an individual of Sri Lankan origin resident outside Sri Lanka; a non-national resident in Sri Lanka; a non-national on a temporary visit or intending to visit; and the executor or administrator of a deceased holder's estate. Nothing there requires a Sri Lankan national to live abroad, which is why the word non-resident now misleads.",
        "Nor is it one product. Habib Bank lists it as a current account without a cheque drawing facility, a savings account or a term deposit, held solely or jointly with another eligible person, in any designated foreign currency. Bank of Ceylon publishes its own list of designated currencies, from US dollars and sterling to Singapore dollars and Chinese yuan, and routes fixed deposit money through a PFCA savings or current account.",
      ],
    },
    {
      heading: "What the account may be credited with",
      body: [
        "A PFCA will not take in just any money; the permitted credits are a list. The items recurring across the banks' published terms are remittances in foreign exchange received from outside Sri Lanka through the banking system; foreign currency brought in on the required declaration; unused travel currency, including the unspent balance of a travel card loaded from the same account; transfers from another personal or business foreign currency account or an Offshore Banking Unit account; transfers from the holder's own Inward Investment Account; and interest earned in foreign currency.",
        "A non-national employed and resident in Sri Lanka may also have salary and employment benefits credited from the employer's rupee account, which lets a foreign hire keep part of their pay in their own currency. Habib Bank's list cites section 8(3) of the Act for remittances originating outside Sri Lanka from the holder. Rupee cash earned locally by a resident is absent: the account holds foreign exchange that arrived as foreign exchange.",
      ],
    },
    {
      heading: "What it may be debited for",
      body: [
        "The debit side is a list too. Outward remittances abroad are permitted, as are disbursements in Sri Lanka in rupees, which is the ordinary way of spending the money here. You may transfer to another personal foreign currency or Offshore Banking Unit account, load a travel card, fund investments in Sri Lanka that may be made in foreign currency, and transfer back to your own Inward Investment Account if you are not resident. Cash withdrawals for travel are capped.",
        "The published caps diverge: Habib Bank gives up to USD 10,000 or the equivalent, DFCC gives USD 5,000 for travel - reason enough to confirm the figure with your own bank. The lists are not closed either, since items end with words to the effect of as permitted by directions issued by the Central Bank, and the Department of Foreign Exchange adds to them, as it did in 2020 for Special Deposit Account maturity proceeds.",
      ],
    },
    {
      heading: "How it differs from a rupee savings account or FD",
      body: [
        "The first difference is the obvious one, and the most underestimated. A PFCA is denominated in the foreign currency, so interest accrues in that currency and the rupee value of the balance moves with the exchange rate. A rupee fixed deposit tells you what you will have in rupees; a dollar deposit tells you what you will have in dollars, and what that is worth in rupees is answered only on the day you convert.",
        "The second difference is tax. Rupee deposit interest reaches you after the bank has deducted Advance Income Tax. The Third Schedule to the Inland Revenue Act instead exempts interest accruing to any person on moneys lying to his credit in foreign currency in a foreign currency account opened in a commercial or specialised bank with the approval of the Central Bank of Sri Lanka, on or after 1 January 2020. Tax policy is revised, so confirm the current position with your bank.",
      ],
    },
    {
      heading: "Deciding whether it suits you",
      body: [
        "The honest comparison is not one quoted rate against the other, because the two are in different currencies and taxed differently. Work out what the foreign currency deposit pays in its own currency, decide what exchange rate you will assume at the end of the term, and compare that rupee figure with a rupee deposit's maturity value after tax. If the answer flips when you move the rate assumption a few per cent, the decision is a currency view rather than a deposit one.",
        "The fixed deposit calculator here works out a maturity value and the effect of a tax deduction for whichever figures you give it, so you can do the rupee side properly and set the deduction aside for the foreign currency side. The verified rate snapshot lists rupee products as the providers publish them, which is the baseline rather than the answer. This is a general explanation rather than advice, and the rules, the caps and the exemption can all change.",
      ],
    },
  ],
  sources: [
    {
      publisher: "Department of Foreign Exchange, Central Bank of Sri Lanka",
      title:
        "Directions No. 07 of 2020 under Foreign Exchange Act, No. 12 of 2017 - Directions issued to Authorized Dealers on Personal Foreign Currency Accounts (PFCAs)",
      url: "https://www.dfe.lk/web/images/rdevelopment/59d6c7fa5e6739e6a7f1bdca6b184c7f-PFCA-Direction---English.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Habib Bank Limited",
      title: "Personal Foreign Currency Accounts (PFCAs) - Sri Lanka",
      url: "https://www.hbl.com/srilanka/foreign-currency-account/personal-foreign-currency-account-pfcas",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "DFCC Bank PLC",
      title: "Personal Foreign Currency Account",
      url: "https://www.dfcc.lk/personal/personal-foreign-currency-account",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Bank of Ceylon",
      title: "Personal Foreign Currency Account (PFCA)",
      url: "https://www.boc.lk/international-banking/deposits/deposit-accounts/pfca",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Inland Revenue Act, No. 24 of 2017 - consolidated text incorporating changes to 2025 (Third Schedule, exempt amounts)",
      url: "https://www.ird.gov.lk/en/publications/Acts_Income%20Tax_2017/IRA_Cons_Act_-_2025_Changes.pdf",
      checkedOn: "2026-11-22",
    },
  ],
};
