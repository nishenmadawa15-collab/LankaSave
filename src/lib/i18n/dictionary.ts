// The shape of the trilingual UI dictionary. Covers the interactive product
// end-to-end: nav, footer, hero, the calculator wizard and its live
// preview/export, and plan matching. Long-form learning-guide articles are
// intentionally NOT translated here — see src/lib/guides.ts's header comment
// for why.
//
// The strings themselves live in dictionary.en.ts / .si.ts / .ta.ts, one module
// per language, so that only the language being read reaches the client. This
// file is types only, so importing it costs nothing.

export interface Dictionary {
  skipToContent: string;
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
    howItWorks: string;
    products: string;
    learning: string;
    reviews: string;
    methodology: string;
  };
  header: {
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
    eyebrow: string;
    trustNoSignup: string;
    trustNoBankDetails: string;
    heading: string;
    paragraph: string;
    ctaPrimary: string;
    ctaSecondary: string;
    disclaimer: string;
    liveBadgeLine1: string;
    liveBadgeLine2: string;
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
    colBasis: string;
    colDate: string;
    /** "Verified on {date}" — the day the provider's page was last read. */
    verifiedOn: string;
    sourceLink: string;
    /** Accessible name for the source link, e.g. "Rate source for {provider}". */
    sourceAria: string;
    /** Shown instead of a link when no provider page could be verified. */
    sourceMissing: string;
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
  reviews: {
    heading: string;
    noReviews: string;
    noReviewsDetail: string;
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
    validation: {
      required: string; // "Enter {label}."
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
    };
    passwordRules: {
      heading: string;
      minLength: string;
      maxLength: string;
      notPersonal: string;
      tip: string;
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
    failed: string;
    notVerifiedTitle: string;
    notVerifiedBody: string;
    resend: string;
    resending: string;
    resent: string;
    alreadySignedIn: string;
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
