import type { Guide } from "./types";

export const guide: Guide = {
  slug: "how-to-check-your-epf-balance",
  title: "How to check your EPF balance",
  summary:
    "Every working route to your Employees' Provident Fund balance, what you need in hand for each one, and what to do when a month is missing.",
  readMinutes: 5,
  writtenOn: "2026-11-21",
  sections: [
    {
      heading: "What to have in hand before you start",
      body: [
        "Every EPF channel identifies you the same way, so collect three things first: your National Identity Card, your EPF membership number, and your 'B' card if you have one. The membership number is not one national number you keep for life — it is your employer's EPF number paired with the member number that employer assigned you, which is why one person can hold more than one EPF account across a career. The EPF Department issues member numbers in numerical order, expects an employer to register a new recruit within fourteen days, and never reassigns a number to someone else.",
        "If your payslip does not show both halves of the number, your employer's payroll or HR office can confirm them. The 'B' card is the record handed to you when you leave, resign or retire, and several EPF requests ask for a copy of it, so it is worth keeping somewhere you will find it again.",
      ],
    },
    {
      heading: "The online route",
      body: [
        "The Central Bank's EPF Department runs an online member service, and its member login at services.epf.lk is the only place you should ever type EPF credentials. It is not a self-registration portal. You take the member registration form (WR1) from epf.lk, a District Labour Office or the EPF inquiries counter in Colombo, register under your NIC number, have your current employer certify the form, and post it to the Superintendent of the Employees' Provident Fund. The username and password come back to you by registered post.",
        "Once you are in, the service shows your balance, your last five contributions, refund status, the list of your member accounts and the status of an EPF housing loan. The last five contributions are the part worth looking at — a balance on its own tells you nothing about whether this month's money actually arrived. Because registration moves by post, this is a route to set up before you need it rather than on the day you need an answer.",
      ],
    },
    {
      heading: "Over the counter, by email and by post",
      body: [
        "If you have not registered online, three offline routes return the same figure. You can go in person to the EPF Department at the Whiteaways Building, No. 25, Sir Baron Jayatilleke Mawatha, Colombo 01, with your NIC and 'B' card, where a printed statement is free, or to a regional office of the Central Bank. You can email scanned copies of your NIC and 'B' card to the EPF helpdesk at epfhelpdesk@cbsl.lk. Or you can post photocopies of those two documents with a valid mobile number to the Superintendent of the EPF, and the balance is returned to you by text message.",
        "The EPF's own e-service page also lists a text enquiry, HELP EPF sent to 7778. Shortcodes are the detail that changes most quietly, so confirm with the helpdesk that it is still live before depending on it, and treat any other number or link circulating in a forwarded message as unverified.",
      ],
    },
    {
      heading: "The statement you should already be getting",
      body: [
        "Separately from anything you ask for, the EPF Department issues a statement of member accounts twice a year, under section 5(1)(j) of the EPF Act. It is not posted to your home — it goes to your employer, who is expected to pass it on. If you have never seen one, that absence is itself worth raising with your employer. The EPF asks members to check the statement on receipt and to bring any problem to the Department's notice immediately, and the reason is practical: the longer a wrong figure sits unchallenged, the more paperwork it takes to correct.",
      ],
    },
    {
      heading: "When the balance looks wrong, or a month is missing",
      body: [
        "Work through it in this order. Compare the deduction on your payslip against the last five contributions shown online or on your statement. The employee share is deducted from your wage, so the payslip is your evidence that your side was taken. Then check the timing before you worry: contributions for a month fall due on or before the last working day of the following month, so a gap at the very end of a month is not yet a missing contribution.",
        "If your employer did pay and your account was not updated, the EPF Department can tell you why, and your employer may need to resubmit a corrected Form 'C' or contribution file for that month. If your employer did not pay, that is a different problem with a different address: the EPF's guidance is to make a formal complaint to the Department of Labour. Keep your payslips either way — a deduction that was taken and not remitted is precisely what such a complaint has to show.",
      ],
    },
    {
      heading: "What the number does and does not tell you",
      body: [
        "An EPF balance is a record of contributions plus what the Fund has credited on them. It is not a rate you can shop around, and it is not money you can reach on demand, so it sits in a different part of a plan from the savings you hold yourself. If you are sizing up that other part, the calculators and the verified product snapshot on this site cover the deposit side; the EPF sits beside that picture rather than inside it.",
        "Office addresses, helpdesk numbers and forms do change on the EPF side. Everything above was read from the EPF's own pages on the date shown under Sources — confirm the current step with the EPF Department of the Central Bank of Sri Lanka, or with the Department of Labour where a complaint is involved, before you act on it. This is general explanation of a public scheme, not personalised financial advice.",
      ],
    },
  ],
  sources: [
    {
      publisher: "Central Bank of Sri Lanka",
      title: "EPF Member Information through e-Service of EPF",
      url: "https://epf.lk/?p=1107",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Central Bank of Sri Lanka",
      title: "EPF Member Login",
      url: "https://services.epf.lk/Pages/Member/MemberLoginNew.aspx",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Central Bank of Sri Lanka",
      title: "Employees' Provident Fund: FAQs for Members",
      url: "https://epf.lk/?p=756",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Central Bank of Sri Lanka",
      title: "Employees' Provident Fund: Member Statements",
      url: "https://epf.lk/?p=261",
      checkedOn: "2026-11-21",
    },
    {
      publisher: "Central Bank of Sri Lanka",
      title: "Employees' Provident Fund: FAQs for Employers",
      url: "https://epf.lk/?p=811",
      checkedOn: "2026-11-21",
    },
  ],
};
