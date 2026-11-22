import type { Guide } from "./types";

export const guide: Guide = {
  slug: "how-salary-tax-is-deducted-in-sri-lanka",
  title: "How tax on your salary is deducted",
  summary:
    "What APIT is, the relief and the bands your employer applies to your monthly pay, what counts as remuneration, how a second job is taxed, and whether you still have to file a return.",
  readMinutes: 6,
  writtenOn: "2026-11-22",
  sections: [
    {
      heading: "What your employer deducts, and under what authority",
      body: [
        "If you are paid a salary in Sri Lanka, tax comes off before you see it. The deduction is Advance Personal Income Tax, or APIT, required by section 83A of the Inland Revenue Act, No. 24 of 2017, as amended, with effect from 1 January 2023. Your employer does not set the figure: the Commissioner General of Inland Revenue specifies tax tables and the employer applies them. The department's instruction for the main table says the deduction is compulsory, regardless of the employee's consent.",
        "APIT is treated as a withholding tax under section 83A(3), so it is a payment on account of your own liability rather than a charge on the employer. Your employer must remit what it deducted on or before the fifteenth of the following month, and file an Annual Statement of Employer for the year of assessment by 30 April following it. It must also give you a certificate of what it withheld, free of charge.",
      ],
    },
    {
      heading: "The relief, and the bands that sit above it",
      body: [
        "The figures below come from the department's APIT tables applicable with effect from 1 April 2025, the latest set published when this was written; its self-declaration form for the year of assessment 2026/2027 uses the same personal relief of Rs. 1,800,000. In building the monthly table the department has already deducted Rs. 150,000 a month as relief, that Rs. 1,800,000 over twelve months, so your employer applies the table without subtracting anything first, and pay up to Rs. 150,000 a month attracts no deduction.",
        "Above that the table runs in five steps, each a rate on the whole monthly figure less a fixed amount. Over Rs. 150,000 but not over Rs. 233,333 is 6 per cent less Rs. 9,000; up to Rs. 275,000, 18 per cent less Rs. 37,000; up to Rs. 316,667, 24 per cent less Rs. 53,500; up to Rs. 358,333, 30 per cent less Rs. 72,500; above that, 36 per cent less Rs. 94,000. Relief and bands are revised by amendment acts and by the department reissuing its tables, so check the current APIT table.",
      ],
    },
    {
      heading: "What counts as remuneration",
      body: [
        "Regular profits from employment are wider than basic salary. The department's table lists wages, salary, commission, overtime, travelling and other allowances, fees and pension, then adds the part people miss: payments for housing, conveyance, electricity, telephone bills and entertainment, and the fair market value of benefits you or an associate receive by virtue of the employment. Medical bills and insurance count too, unless the employer meets dental, medical or health insurance costs on terms open to all full-time employees equally.",
        "Irregular money goes to another table. Bonuses, leave encashment, reimbursed medical expenses, salary arrears and the market value of shares allotted under an employee share scheme are lump-sum payments, taxed against your estimated gross aggregate remuneration for the whole year, so a bonus can reach a higher rate than your monthly pay suggests. Beyond the exempt amounts in the Third Schedule to the Act, no exemptions are available for employment income.",
      ],
    },
    {
      heading: "Primary and secondary employment",
      body: [
        "The main monthly table applies to resident employees, and to non-resident employees who are citizens of Sri Lanka, provided they have given their employer a primary employment declaration or have only one job. You may hold several secondary contracts but only one primary contract at any time in a year of assessment, and the declaration tells an employer which role it plays.",
        "A secondary employer deducts under a separate table, at a flat rate on everything it pays you, set by reference to your declared primary employment income. Where primary and secondary pay together come to less than Rs. 150,000 a month the rate is nil; where they exceed Rs. 233,333 it steps from 6 per cent through 18, 24 and 30 to 36 per cent according to the primary figure. Fail to declare, and the secondary employer must apply the highest rate. They may not cover the full liability, leaving instalments and a final payment to make, or a refund to claim.",
      ],
    },
    {
      heading: "Whether you still have to file a return",
      body: [
        "For many employees, no. Following the Inland Revenue (Amendment) Act, No. 11 of 2026, and with effect from 1 April 2025, an individual need not maintain an income tax file or submit returns where their only income is employment income fully subject to APIT and no quarterly instalments or final payment are due. That extends to employees whose other income is interest not exceeding Rs. 5,000, which is taxed at source by Advance Income Tax, as our guide on withholding tax on deposit interest explains.",
        "The exceptions matter more. If the Commissioner General has opened an income tax file for you, you must keep filing until it is formally closed. Two employments, income the tables miss, or a liability the deductions leave short all bring instalments and a final payment back into play. The statement of estimated tax has been discontinued, so quarterly instalments now follow the tax payable for the immediately preceding year of assessment.",
      ],
    },
    {
      heading: "Checking the deduction on your payslip",
      body: [
        "To check a month, take gross regular remuneration including the non-cash items above, find its band, and apply that band's rate and subtraction. Do not deduct the relief yourself; the table has done it. Two cases need a different table: joining or retiring mid-year, and earning under Rs. 150,000 a month while cumulative earnings pass Rs. 1,800,000, when deductions begin from that month on a cumulative basis. If your arithmetic and the payslip disagree, your employer's certificate and the department's tables are what to take to payroll.",
        "The savings and retirement calculators here work from a figure you enter, so enter take-home pay rather than gross. The site does not compute anyone's tax and does not know your band. Treat this as a general explanation rather than personalised tax advice: employment-income facts turn on your own contract, your declarations and your residence.",
      ],
    },
  ],
  sources: [
    {
      publisher: "Inland Revenue Department",
      title: "Advance Personal Income Tax (APIT)",
      url: "https://www.ird.gov.lk/en/Type%20of%20Taxes/SitePages/Advance%20Personal%20Income%20Tax%20(APIT).aspx",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Advance Personal Income Tax (A.P.I.T.) Tables - index, applicable with effect from 01.04.2025",
      url: "https://www.ird.gov.lk/en/publications/APIT_Tax_Tables/2025-2026/Index/01.%20APIT_2526_Index.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "APIT Tax Table No. 01 - Monthly Tax Deductions from Regular Profits from Primary Employment (2025/2026)",
      url: "https://www.ird.gov.lk/en/publications/APIT_Tax_Tables/2025-2026/Table%20-%201/02.%20APIT_2526_Table_01_Text.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "APIT Tax Table No. 02 - Rates for the Deduction of Tax from Lump-sum Payments (2025/2026)",
      url: "https://www.ird.gov.lk/en/publications/APIT_Tax_Tables/2025-2026/Table%20-%202/03.%20APIT_2526_Table_02_Text.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "APIT Tax Table No. 07 - Rates for the deduction of Tax from the Secondary Employment (2025/2026)",
      url: "https://www.ird.gov.lk/en/publications/APIT_Tax_Tables/2025-2026/Table%20-%207/08.%20APIT_2526_Table_07_Text.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "APIT Tax Table No. 08 - Rate for the deduction of tax from the employment income received from foreign employer (2025/2026)",
      url: "https://www.ird.gov.lk/en/publications/APIT_Tax_Tables/2025-2026/Table%20-%208/09.%20APIT_2526_Table_08_Text.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Notice to the Taxpayers - Amendments to the Inland Revenue Act, No. 24 of 2017 (SEC/PN/IT/2026/02)",
      url: "https://www.ird.gov.lk/en/Lists/Latest%20News%20%20Notices/Attachments/788/SEC_PN_IT_2026-02.pdf",
      checkedOn: "2026-11-22",
    },
    {
      publisher: "Inland Revenue Department",
      title:
        "Self-declaration for resident individuals with no taxable income, Year of Assessment 2026/2027 (Form No. ISD/WHT/02-E)",
      url: "https://www.ird.gov.lk/en/Downloads/Forms_WHT_AIT/ISD_WHT_02_2026_E.pdf",
      checkedOn: "2026-11-22",
    },
  ],
};
