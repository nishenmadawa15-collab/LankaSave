// The shape of the trilingual UI dictionary. Covers the interactive product
// end-to-end: nav, footer, hero, the calculator wizard and its live
// preview/export, and plan matching. Long-form learning-guide articles are
// intentionally NOT translated here — see src/lib/guides.ts's header comment
// for why.
//
// The strings themselves live in dictionary.en.ts / .si.ts / .ta.ts, one module
// per language, so that only the language being read reaches the client. This
// file is types only, so importing it costs nothing.

import type { InfoNav } from "../infoContent";
import type { LegalUi } from "../legalContent";

export interface Dictionary {
  skipToContent: string;
  /**
   * The footer's and 404's strings. They are written in legalContent.ts and
   * infoContent.ts, beside the documents they link to, and reach the browser
   * through here so that each page carries one language of them and not three.
   */
  legal: LegalUi;
  info: InfoNav;
  account: AccountDictionary;
  /** Durations such as "3 years", "1 year 4 months" — see formatDuration. */
  duration: {
    year: string; // "{n} year"
    years: string; // "{n} years"
    month: string; // "{n} month"
    months: string; // "{n} months"
    yearsMonths: string; // "{y}y {m}m"
  };
  nav: {
    money: string;
    products: string;
    learning: string;
    methodology: string;
  };
  header: {
    back: string;
    homeLabel: string;
    primaryNavLabel: string;
    mobileNavLabel: string;
    accountsComingSoon: string;
    planMyGoal: string;
    openMenu: string;
    closeMenu: string;
    mobileLanguageLine: string;
    mobileAccountsLine: string;
    languageSwitcherLabel: string;
    themeToggleLabel: string;
    themeLight: string;
    themeDark: string;
    backToTop: string;
  };
  hero: {
    moneyLink: string;
    trustNoSignup: string;
    trustNoBankDetails: string;
    heading: string;
    paragraph: string;
    ctaPrimary: string;
    ctaSecondary: string;
    disclaimer: string;
    /** The savings slider under the clay till. */
    saverLabel: string;
    /** Followed by the amount on its own line. */
    saverResult: string;
    saverNote: string;
  };
  calculatorSection: {
    heading: string;
    paragraph: string;
    workedExampleHeading: string;
    workedExampleParagraph: string;
    tableCaption: string;
    tableHeaders: {
      monthlySaving: string;
      salaryShare: string;
      at0: string;
      at8: string;
      at10: string;
    };
    tableFootnote: string;
    businessHeading: string;
    businessParagraph: string;
  };
  products: {
    heading: string;
    paragraph: string;
    filterAll: string;
    filterFixedDeposit: string;
    filterMoneyMarket: string;
    filterGrowth: string;
    colProvider: string;
    colRate: string;
    /** Also the "Basis" term inside each row's source panel. */
    colBasis: string;
    /** Also the "Date" term inside each row's source panel — the provider's own effective date. */
    colDate: string;
    /** Column for what the typed amount actually earns, in rupees. */
    colReturn: string;
    /** Column holding each row's source panel. */
    colSource: string;
    /** "Verified on {date}" — the day the provider's page was last read. */
    verifiedOn: string;
    /** The same fact as a label inside the source panel, with no date in it. */
    verifiedOnLabel: string;
    sourceLink: string;
    /** Accessible name for the source link, e.g. "Rate source for {provider}". */
    sourceAria: string;
    /** Shown instead of a link when no provider page could be verified. */
    sourceMissing: string;
    /** Visible text on each row's source disclosure. */
    sourceDetails: string;
    /**
     * Its accessible name, which carries the freshness so a screen reader hears how
     * old the figure is without opening the panel:
     * "Source details for {provider}, {category}. Last checked {date}."
     */
    sourceDetailsAria: string;
    /** The "Conditions" term inside the source panel — minimums and caveats. */
    conditions: string;
    /** How stale the snapshot as a whole is: "Oldest check in this table: {date}." */
    snapshotChecked: string;
    /** Link from the table to the methodology page. */
    methodologyLink: string;

    // ---- the controls the reader drives the table with ----
    amountLabel: string;
    amountHelp: string;
    /** The withholding-tax toggle. */
    netOfTax: string;
    /** The AER / listed-rate toggle. */
    aerToggle: string;
    /** Shown while the tax toggle is on. */
    taxOnHint: string;
    /** Shown while it is off. */
    taxOffHint: string;
    /** Shown while the AER toggle is on and every provider's AER equals its listed rate. */
    aerOnHint: string;
    /** Shown instead once some product publishes an AER that differs. */
    aerOnHintDiffers: string;
    /** Shown while the AER toggle is off. */
    aerOffHint: string;

    // ---- the answer above the table ----
    bestBadge: string;
    leadEyebrow: string;
    /** "{amount} at {provider}." */
    leadHeadline: string;
    /** "{pct} a year on {principal}, after the 10% withholding tax." */
    leadDetailNet: string;
    /** "{pct} a year on {principal}, before tax." */
    leadDetailGross: string;
    /** "That is {amount} more a year than the lowest row shown." */
    leadGap: string;
    /** Shown when no amount has been entered, so nothing can be ranked. */
    leadUnavailable: string;

    // ---- honest absences ----
    /** In the rate column when the provider publishes no figure on that basis. */
    rateUnavailable: string;
    /** In the money column when a row carries nothing to price it with. */
    returnUnavailable: string;
    /** Under the money figure: deposit interest, tax applied. */
    returnNoteTaxed: string;
    /** Under the money figure: deposit interest, tax not applied. */
    returnNoteGross: string;
    /** Under the money figure for a unit trust, which the deposit tax does not reach. */
    returnNoteFund: string;
    /** The same two notes for a deposit that pays its interest out each month. */
    returnNoteMonthlyTaxed: string;
    returnNoteMonthlyGross: string;
    /** In place of a figure when the amount is under the provider's minimum. */
    belowMinimum: string;
    /** When a filter leaves nothing to show. */
    empty: string;
  };
  howItWorks: {
    heading: string;
    paragraph: string;
    steps: { title: string; detail: string }[];
  };
  learning: {
    heading: string;
    paragraph: string;
    minRead: string; // "{n} min read" — {n} replaced at render time
  };
  footer: {
    tagline: string;
    methodologyHeading: string;
    methodologyItems: string[];
    planningToolsHeading: string;
    planningToolsBudget: string;
    planningToolsProducts: string;
    planningToolsLearning: string;
    languagesHeading: string;
    languagesDetail: string;
    legal1: string;
    legal2: string; // "© {year} LankaSave. ..." — {year} replaced at render time
  };
  wizard: {
    /** Screen-reader heading and step-list name. */
    calculatorHeading: string;
    stepsLabel: string;
    validation: {
      required: string; // "Enter {label}." — with the wizard's mid-sentence labels
      requiredField: string; // "{label} is required." — with a field's own visible label
      mustBeNumber: string; // "{label} must be a number."
      mustBeAtLeast: string; // "{label} must be at least {min}."
      mustBeAtMost: string; // "{label} must be at most {max}."
      labels: {
        targetAmount: string;
        startingBalance: string;
        monthlyIncome: string;
        monthlyExpenses: string;
        monthlyDebt: string;
        monthlyBuffer: string;
        months: string;
        monthlyContribution: string;
        annualReturnPct: string;
      };
    };
    stepLabels: string[];
    saveTitle: string;
    saveDescription: string;
    clearDraft: string;
    restoredNotice: string;
    dismiss: string;
    fixErrors: string;
    back: string;
    next: string;
    startOver: string;
    step0: {
      targetLabel: string;
      targetHelp: string;
      startingLabel: string;
      startingHelp: string;
    };
    step1: {
      incomeLabel: string;
      incomeHelp: string;
      expensesLabel: string;
      expensesHelp: string;
      debtLabel: string;
      debtHelp: string;
      bufferLabel: string;
      bufferHelp: string;
      affordablePlaceholder: string;
      affordableNegative: string; // "Your expenses... exceed your income by {amount} a month. Consider..."
      affordablePositive: string; // "Affordable monthly contribution: {amount}. You can use this..."
    };
    step2: {
      deadlineLabel: string;
      deadlineHelp: string; // "{years} from now."
      yearsLabel: string;
      monthsLabel: string;
      presetsLabel: string;
      presetYears: string; // "{n} yr"
      presetMonths: string; // "{n} mo"
      contributionLabel: string;
      contributionHelpDefault: string;
      contributionHelpWarn: string;
      returnLabel: string;
      returnHelp: string;
    };
    step3: {
      liquidityLegend: string;
      liquidityHelp: string;
      liquidityAnytime: string;
      liquiditySome: string;
      liquidityLocked: string;
      lossLegend: string;
      lossHelp: string;
      lossNo: string;
      lossYes: string;
    };
    livePreview: {
      progressLabel: string;
      badge: string;
      placeholder: string;
      requiredOnlyLead: string; // "To reach your goal in {years}, save"
      perMonth: string;
      requiredOnlyNote: string;
      projectedBalance: string;
      onTrackReached: string; // "On track — reached in {time}"
      onTrackDeadline: string;
      shortBy: string; // "Short by {amount}"
      monthlyContribution: string;
      totalContributed: string;
      modeledGrowth: string;
      needInstead: string;
      usingAffordableNote: string;
      hypotheticalNote: string; // "Hypothetical {rate}% annual return. Illustrative, not a promised outcome."
    };
    exportSection: {
      heading: string;
      description: string;
      downloadCsv: string;
      savePdf: string;
      printTitle: string;
      printGenerated: string; // "Generated {date}"
      printInputsHeading: string;
      printResultsHeading: string;
      printPlansHeading: string;
      printDisclaimer: string;
    };
    chart: {
      title: string;
      legendContributions: string;
      legendProjected: string;
      legendGrowth: string;
      target: string; // "Target {amount}"
      reachedIn: string; // "Reached in {time}"
      today: string;
      yearTick: string; // "Year {n}"
      monthTick: string; // "Month {n}"
      readoutTime: string; // "Month {month} · {time}"
      hint: string;
      showTable: string;
      hideTable: string;
      tableTime: string;
      tableContributed: string;
      tableProjected: string;
      tableGrowth: string;
      summary: string; // "After {time}, saving {monthly} a month, ... {balance} ... {contributed} ... {growth}."
      summaryReached: string; // "The {target} target is reached in {reached}."
      summaryShort: string; // "That is {amount} short of the {target} target."
    };
  };
  planMatches: {
    intro: string;
    introEmpty: string;
    noMatch: string;
    heading: string;
    matches: string;
    notShown: string;
    bestRate: string;
    capitalPreservation: {
      name: string;
      purpose: string;
      limitation: string;
      reasonYes: string;
      reasonDefault: string;
    };
    flexibleSavings: {
      name: string;
      purpose: string;
      limitation: string;
      reasonLocked: string;
      reasonDefault: string;
    };
    longTermGrowth: {
      name: string;
      purpose: string;
      limitation: string;
      reasonNotYes: string;
      reasonShort: string;
      reasonDefault: string;
    };
  };
  /** The three standalone calculators under /calculators. */
  tools: ToolsDictionary;
}

/**
 * The part of a calculator's copy its page renders on the server, without
 * knowing which calculator it is holding.
 */
export interface ToolPageCopy {
  title: string;
  lead: string;
  /** What the calculator assumes — the page's indexable prose, one bullet each. */
  assumptions: string[];
}

export interface ToolsDictionary {
  resultHeading: string;
  assumptionsHeading: string;
  /** Bare unit words beside a number input. The durations in `duration` carry a count; these do not. */
  unitMonths: string;
  unitYears: string;
  unitSovereigns: string;
  emergencyFund: ToolPageCopy & {
    essentialsLabel: string;
    essentialsHelp: string;
    coverLabel: string;
    coverHelp: string;
    savedLabel: string;
    monthlyLabel: string;
    targetRow: string;
    coveredRow: string;
    shortfallRow: string;
    timeRow: string;
    fundedNote: string;
    noSavingNote: string;
  };
  retirement: ToolPageCopy & {
    currentAgeLabel: string;
    retirementAgeLabel: string;
    savedLabel: string;
    monthlyLabel: string;
    returnLabel: string;
    returnHelp: string;
    incomeLabel: string;
    incomeHelp: string;
    inflationLabel: string;
    inflationHelp: string;
    yearsLabel: string;
    yearsHelp: string;
    projectedRow: string;
    requiredRow: string;
    firstWithdrawalRow: string;
    gapRow: string;
    neededMonthlyRow: string;
    onTrackNote: string;
    /** Both pots are stated in the rupees of the retirement year, not today's. */
    nominalNote: string;
    /** The retirement age is not in the future, so no months are left to contribute. */
    retiredNote: string;
    /** The projection chart: an aid beside the figures, which stay in the result list. */
    chart: {
      title: string;
      legendPot: string;
      legendNeeded: string;
      ageTick: string; // "Age {n}"
      retireAt: string; // "Retire at {n}"
      runsOut: string; // "Runs out at {n}"
      /** The text alternative, first half: what the two lines are. "... {pot} ... {age} ... {needed}" */
      summary: string;
      /** Second half when the pot lasts the whole drawdown. "... {time} ..." */
      summaryLasts: string;
      /** Second half when it does not. "... {age} ... {time} ..." */
      summaryRunsOut: string;
    };
  };
  pawning: ToolPageCopy & {
    sovereignsLabel: string;
    sovereignsHelp: string;
    advanceLabel: string;
    advanceHelp: string;
    rateLabel: string;
    rateHelp: string;
    monthsLabel: string;
    monthsHelp: string;
    advanceRow: string;
    monthlyInterestRow: string;
    totalInterestRow: string;
    totalRow: string;
    rolledUpRow: string;
    annualSimpleRow: string;
    effectiveAnnualRow: string;
    rolledUpNote: string;
  };
  fixedDeposit: ToolPageCopy & {
    depositLabel: string;
    depositHelp: string;
    rateLabel: string;
    rateHelp: string;
    monthsLabel: string;
    monthsHelp: string;
    /** The payout structure: interest left in to compound, or paid out monthly. */
    payoutLabel: string;
    payoutHelp: string;
    payoutMaturity: string;
    payoutMonthly: string;
    taxLabel: string;
    taxHelp: string;
    grossInterestRow: string;
    taxRow: string;
    netInterestRow: string;
    monthlyPayoutRow: string;
    totalRow: string;
    netAerRow: string;
    taxNote: string;
  };
  housingLoan: ToolPageCopy & {
    amountLabel: string;
    amountHelp: string;
    rateLabel: string;
    rateHelp: string;
    yearsLabel: string;
    yearsHelp: string;
    instalmentRow: string;
    totalInterestRow: string;
    totalRepaymentRow: string;
    firstInterestRow: string;
    firstPrincipalRow: string;
    /** Sri Lankan housing loans are mostly variable-rate: the instalment is not a fixed promise. */
    variableRateNote: string;
  };
  /**
   * Compound growth and inflation on one page. The slug is `compound-interest`
   * because that is what people search for; the figures answer both, because a
   * growth number without a purchasing-power number is the half that flatters.
   */
  savingsGrowth: ToolPageCopy & {
    startingLabel: string;
    monthlyLabel: string;
    yearsLabel: string;
    returnLabel: string;
    returnHelp: string;
    inflationLabel: string;
    inflationHelp: string;
    contributedRow: string;
    nominalRow: string;
    nominalGainRow: string;
    realRow: string;
    /** Sits under the real figure: says plainly that it is in today's money. */
    realHelp: string;
    realGainRow: string;
    realReturnRow: string;
    /** Shown when inflation outran the return, so the money buys less than was paid in. */
    losesNote: string;
    /** Shown when it did not. */
    keepsNote: string;
  };
}

/** Strings for accounts: sign-in/up, email links, the account page, the header menu and saving plans. */
export interface AccountDictionary {
  common: {
    emailLabel: string;
    passwordLabel: string;
    nameLabel: string;
    show: string;
    hide: string;
    showPassword: string;
    hidePassword: string;
    backHome: string;
    cancel: string;
    errors: {
      rateLimited: string;
      network: string;
      generic: string;
      /** The chosen password appears in a known breach corpus (HIBP). */
      passwordCompromised: string;
      /** A two-step verification code (TOTP or backup) that didn't check out. */
      invalidCode: string;
    };
    passwordRules: {
      heading: string;
      minLength: string;
      maxLength: string;
      notPersonal: string;
      tip: string;
    };
    /** "Continue with Google" — shown only when the provider is configured. */
    google: {
      continue: string;
      connecting: string;
      divider: string;
      failed: string;
      /** The address already has a LankaSave account that isn't linked to Google. */
      notLinked: string;
    };
  };
  comingSoon: {
    title: string;
    body: string;
    cta: string;
  };
  signIn: {
    title: string;
    lead: string;
    submit: string;
    submitting: string;
    forgot: string;
    noAccount: string;
    createAccount: string;
    passwordRequired: string;
    failed: string;
    notVerifiedTitle: string;
    notVerifiedBody: string;
    resend: string;
    resending: string;
    resent: string;
    alreadySignedIn: string;
    // Second step for an account with two-step verification on.
    twoFactorTitle: string;
    twoFactorBody: string;
    backupCodeBody: string;
    codeLabel: string;
    backupCodeLabel: string;
    twoFactorSubmit: string;
    twoFactorVerifying: string;
    useBackupCode: string;
    useAuthenticator: string;
    twoFactorRestart: string;
    twoFactorExpired: string;
  };
  signUp: {
    title: string;
    lead: string;
    nameHelp: string;
    nameRequired: string;
    nameTooLong: string;
    emailRequired: string;
    invalidEmail: string;
    passwordTooShort: string;
    passwordTooLong: string;
    consent: string; // "I agree to the {terms} and have read the {privacy}."
    termsLink: string;
    privacyLink: string;
    consentRequired: string;
    submit: string;
    submitting: string;
    haveAccount: string;
    signInLink: string;
    checkTitle: string;
    checkBody: string; // "If {email} can be used ..."
    checkSpam: string;
    useDifferent: string;
  };
  verify: {
    title: string;
    verifying: string;
    successTitle: string;
    successBody: string;
    goToAccount: string;
    planGoal: string;
    expiredTitle: string;
    expiredBody: string;
    invalidTitle: string;
    invalidBody: string;
    missingTitle: string;
    missingBody: string;
    resendSubmit: string;
    resent: string;
    signInInstead: string;
  };
  forgot: {
    title: string;
    lead: string;
    submit: string;
    submitting: string;
    sentTitle: string;
    sentBody: string; // "If an account uses {email}, ..."
    backToSignIn: string;
  };
  reset: {
    title: string;
    lead: string;
    newPassword: string;
    confirmPassword: string;
    mismatch: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    signIn: string;
    invalidTitle: string;
    invalidBody: string;
    requestNew: string;
    missingBody: string;
  };
  page: {
    title: string;
    greeting: string; // "Hello, {name}"
    lead: string;
    checking: string;
    redirecting: string;
  };
  plans: {
    heading: string;
    count: string; // "{count} of {max} saved plans"
    covers: string; // "Monthly saving covers {pct}% of the target"
    empty: string;
    emptyBody: string;
    emptyCta: string;
    target: string;
    deadline: string;
    monthly: string;
    updated: string; // "Updated {date}"
    open: string;
    opening: string;
    rename: string;
    renameLabel: string;
    save: string;
    saving: string;
    delete: string;
    deleteConfirm: string; // "Delete “{name}”? ..."
    deleteYes: string;
    deleting: string;
    loadError: string;
    retry: string;
    renamed: string;
    deleted: string;
    openError: string;
    notFound: string;
    nameInvalid: string;
    actionError: string;
  };
  profile: {
    heading: string;
    nameLabel: string;
    emailLabel: string;
    verified: string;
    unverified: string;
    resend: string;
    resent: string;
    passwordHeading: string;
    currentPassword: string;
    newPassword: string;
    revokeOthers: string;
    changeSubmit: string;
    changing: string;
    changed: string;
    wrongPassword: string;
    languageHeading: string;
    languageHelp: string;
    languageSaved: string;
    languageError: string;
    /** Editing the display name. */
    nameHelp: string;
    nameSave: string;
    nameSaving: string;
    nameSaved: string;
    /** Shown instead of the change-password form on a Google-only account. */
    passwordGoogle: string;
  };
  /** Two-step verification (TOTP): enrolment, backup codes, turning it off. */
  twoFactor: {
    heading: string;
    lead: string;
    statusOn: string;
    statusOff: string;
    enableOpen: string;
    passwordHelp: string;
    enableSubmit: string;
    enabling: string;
    setupHeading: string;
    setupBody: string;
    qrAlt: string;
    keyLabel: string;
    keyHelp: string;
    codesHeading: string;
    codesBody: string;
    codesDownload: string;
    verifyHeading: string;
    codeLabel: string;
    verifySubmit: string;
    verifying: string;
    disableOpen: string;
    disableBody: string;
    disableSubmit: string;
    disabling: string;
    regenerateOpen: string;
    regenerateBody: string;
    regenerateSubmit: string;
    regenerating: string;
    regenerated: string;
    error: string;
    /** No password on the account (Google sign-in), so 2FA cannot be enabled here. */
    googleOnly: string;
  };
  /** The signed-in device list and its revoke actions. */
  sessions: {
    heading: string;
    lead: string;
    loading: string;
    loadError: string;
    retry: string;
    current: string;
    unknownDevice: string;
    deviceOn: string; // "{browser} on {system}"
    lastActive: string; // "Last active {date}"
    ipLine: string; // "IP {ip}"
    ipUnknown: string;
    onlyThisDevice: string;
    revoke: string;
    revoking: string;
    revoked: string;
    revokeOthers: string;
    revokingOthers: string;
    revokedOthers: string;
    actionError: string;
  };
  data: {
    heading: string;
    exportTitle: string;
    exportBody: string;
    exportButton: string;
    exporting: string;
    exportError: string;
    deleteTitle: string;
    deleteBody: string;
    deleteOpen: string;
    deletePassword: string;
    deleteConfirmLabel: string; // "Type {word} to confirm"
    deleteWordMismatch: string; // "Type {word} exactly to confirm."
    deleteButton: string;
    deleting: string;
    deleteWrongPassword: string;
    deleted: string;
    /** Replaces the password prompt on a Google-only account. */
    deleteNoPassword: string;
  };
  header: {
    signIn: string;
    myPlans: string;
    signOut: string;
    signingOut: string;
    accountMenu: string; // "Account menu for {name}"
    utilitySignedOut: string;
    utilitySignedIn: string; // "Signed in as {name}"
  };
  save: {
    heading: string;
    signedOutBody: string;
    signInCta: string;
    createAccount: string;
    checking: string;
    nameLabel: string;
    defaultName: string; // "Plan · {date}"
    save: string;
    saving: string;
    update: string; // "Update “{name}”"
    saveAsNew: string;
    editing: string; // "This plan is saved in your account as “{name}”."
    saved: string;
    updated: string;
    viewPlans: string;
    limit: string; // "... limit of {max} saved plans ..."
    sessionEnded: string;
    notFound: string;
    nameInvalid: string;
    error: string;
    loadedNotice: string; // "Loaded your saved plan “{name}”."
    returnedNotice: string;
  };
}
