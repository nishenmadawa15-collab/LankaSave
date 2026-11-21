import type { Guide } from "./types";

export const guide: Guide = {
  slug: "withholding-tax-on-fixed-deposit-interest",
  title: "Withholding tax on deposit interest",
  summary:
    "What your bank takes off fixed deposit and savings interest before it reaches you, why it is an advance rather than a final tax, and what to check if you have no taxable income.",
  readMinutes: 5,
  writtenOn: "2026-11-21",
  sections: [
    {
      heading: "What the bank deducts",
      body: [
        "Interest on a fixed deposit or a savings account in Sri Lanka reaches you after the bank has already taken tax off it. The deduction is called Advance Income Tax, usually shortened to AIT, and banks and the Inland Revenue Department also refer to the same charge as withholding tax, or WHT. It is imposed by section 84A of the Inland Revenue Act, and the bank or finance company acts as the withholding agent: it deducts the tax and remits it to the Commissioner General of Inland Revenue in your name.",
        "The rate on interest and discounts has been 10 per cent since 1 April 2025, set out in the department's circular to banks and financial institutions of 28 March 2025, and its later circular to withholding agents of June 2026 still lists interest or discount at the same 10 per cent. Treat that as the current figure rather than a permanent one. The mechanism has been reshaped more than once — a deduction a resident depositor could request from 2020, a general deduction from January 2023, rate and procedure reset in April 2025 — and the rate is set by tax policy, so confirm it with your bank or the department when a decision turns on it.",
      ],
    },
    {
      heading: "When it is taken, and on what",
      body: [
        "The deduction is made at the point the interest is paid, credited, re-invested, accumulated, capitalised or otherwise made available to you. A monthly-payout deposit is taxed each month; a deposit that compounds and settles only at maturity is taxed when that interest is credited. Either way the tax applies to the gross interest, not to the principal you placed.",
        "Where a deposit is held jointly, the interest is apportioned between the holders in proportion to their interests in it, and where those shares cannot be established they are treated as equal. Your bank has to issue you a certificate of the AIT it deducted, covering each calendar month and served within thirty days of that month's end, and it cannot charge you for it. Those certificates are your evidence that the tax was paid in your name.",
      ],
    },
    {
      heading: "An advance, not the end of the matter",
      body: [
        "The name is literal. Under the Inland Revenue Act, interest paid to a resident individual is not a final withholding payment, so the 10 per cent does not close the question. The gross interest still forms part of your assessable income for the year of assessment, and the tax already deducted is credited against whatever your liability for that year turns out to be.",
        "If your overall income puts that interest in a band above 10 per cent, the deduction is a down payment and the balance is still yours to settle. If it is more than you owe, the excess is claimed through your tax return rather than from the bank, which has already remitted the money.",
      ],
    },
    {
      heading: "If you have no taxable income",
      body: [
        "A resident individual with no taxable income for the year can ask to be relieved of the deduction rather than reclaim it afterwards. The procedure is in the department's circular of 23 March 2026, effective from 1 April 2026, and it applies where your assessable income from all sources does not exceed the personal relief amount, which that circular states as Rs. 1,800,000 a year from the year of assessment 2025/2026.",
        "The declaration is optional, goes to each bank or finance company that pays you interest rather than to the department, and has to be made on the department's own form downloaded from ird.gov.lk — banks were told not to issue versions of their own. Each holder of a joint deposit declares separately, and a guardian can declare for a minor. Parliament has since written the relief into section 84 of the Act, through the Inland Revenue (Amendment) Act, No. 11 of 2026, with effect from 1 April 2025. Both the threshold and the procedure can be revised, so check the current circular or ask your bank before relying on either.",
      ],
    },
    {
      heading: "Non-residents and exempt depositors",
      body: [
        "If you are not resident in Sri Lanka and a double tax treaty would give you a lower rate, your bank cannot simply apply it. You need a tax clearance certificate from the Commissioner General confirming the lower rate before the deduction is made, and the bank then applies the rate that certificate specifies. Interest on a foreign currency account opened at a licensed commercial or specialised bank with the Central Bank's approval is exempt; any other exempt depositor needs a written exemption confirmation from the Commissioner General before the bank will stop deducting.",
        "Whether the deduction settles the liability for good also turns on residence and citizenship, and the Act treats some non-resident cases differently from the resident case above. That is a question to put to the department or a tax adviser against your own facts.",
      ],
    },
    {
      heading: "What it does to the figure you were quoted",
      body: [
        "A quoted annual rate, and the AER derived from it, describe what a deposit earns before any of this. Deducting 10 per cent of the interest does not reduce a maturity figure by 10 per cent, because only the interest portion is touched; the gap widens with the term and the rate.",
        "The fixed deposit calculator here takes the deduction as an input and reports the interest, the tax and the net figure as separate lines, so you can see which part of a maturity figure the tax actually reaches. The verified product snapshot lists rates as the providers publish them, which is before tax. Treat this page as a general explanation rather than tax advice about your own position.",
      ],
    },
  ],
  sources: [
    {
      publisher: "Inland Revenue Department",
      title:
        "Circular to Banks and Financial Institutions - Deduction of Advance Income Tax on Interest or Discount on Deposits (SEC/2025/E/02)",
      url: "https://www.ird.gov.lk/en/publications/Circulars_Circulars/SEC_2025_E_02_E.pdf",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Circular to Resident Individuals with Interest Income Subject to Advance Income Tax (Withholding Tax) but No Taxable Income (SEC/2026/E/01)",
      url: "https://www.ird.gov.lk/en/publications/Circulars_Circulars/SEC_2026_E_01_E.pdf",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Circular to Withholding Agents - Deduction of Withholding Tax and Advance Income Tax (SEC/2026/E/04)",
      url: "https://www.ird.gov.lk/en/publications/Circulars_Circulars/SEC_2026_E_04_E.PDF",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Inland Revenue Act, No. 24 of 2017 - consolidated text incorporating changes to 2025",
      url: "https://www.ird.gov.lk/en/publications/Acts_Income%20Tax_2017/IRA_Cons_Act_-_2025_Changes.pdf",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Inland Revenue Department",
      title: "Inland Revenue (Amendment) Act, No. 11 of 2026",
      url: "https://www.ird.gov.lk/en/publications/Acts_Income%20Tax_2017/IR_Act_No_11-2026_E.pdf",
      checkedOn: "2026-11-21",
    },
  ],
};
