// Trilingual UI dictionary. Covers the interactive product end-to-end: nav,
// footer, hero, the calculator wizard and its live preview/export, and plan
// matching. Long-form learning-guide articles are intentionally NOT translated
// here — see src/lib/guides.ts's header comment for why.

import type { Locale } from "./locale";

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

/** The confirmation word typed to delete an account — Latin letters in every language, so any keyboard can type it. */
export const DELETE_CONFIRM_WORD = "DELETE";

const enAccount: AccountDictionary = {
  common: {
    emailLabel: "Email address",
    passwordLabel: "Password",
    nameLabel: "Your name",
    show: "Show",
    hide: "Hide",
    showPassword: "Show password",
    hidePassword: "Hide password",
    backHome: "Back to home",
    cancel: "Cancel",
    errors: {
      rateLimited: "Too many attempts. Please wait a few minutes and try again.",
      network: "We couldn't reach LankaSave. Check your connection and try again.",
      generic: "Something went wrong on our side. Please try again in a moment.",
    },
    passwordRules: {
      heading: "Your password needs",
      minLength: "At least 10 characters",
      maxLength: "No more than 128 characters",
      notPersonal: "Not your name or email (recommended)",
      tip: "A short phrase of three or four unrelated words is easy to remember and hard to guess.",
    },
  },
  comingSoon: {
    title: "Accounts are coming soon",
    body: "Soon you'll be able to save your plans and open them on any device. The planner already works without an account, and nothing you enter leaves your browser.",
    cta: "Plan my goal",
  },
  signIn: {
    title: "Sign in",
    lead: "Welcome back. Sign in to see your saved plans.",
    submit: "Sign in",
    submitting: "Signing in…",
    forgot: "Forgot your password?",
    noAccount: "New to LankaSave?",
    createAccount: "Create an account",
    failed: "That email and password don't match. Check them and try again.",
    notVerifiedTitle: "Please verify your email first",
    notVerifiedBody:
      "Open the link we emailed you to finish setting up your account. It can take a minute to arrive, so check your spam folder too.",
    resend: "Send a new link",
    resending: "Sending…",
    resent: "If your account still needs verifying, a new link is on its way. It works for 1 hour.",
    alreadySignedIn: "You're already signed in. Taking you there…",
  },
  signUp: {
    title: "Create your account",
    lead: "Save your plans and open them on any device. Free, and no bank details needed.",
    nameHelp: "What should we call you? Up to 100 characters.",
    nameRequired: "Enter your name.",
    nameTooLong: "Please use a name of 100 characters or fewer.",
    emailRequired: "Enter your email address.",
    invalidEmail: "Enter a valid email address, like name@example.com.",
    passwordTooShort: "Your password needs at least 10 characters.",
    passwordTooLong: "Your password can have at most 128 characters.",
    consent: "I agree to the {terms} and have read the {privacy}.",
    termsLink: "Terms of use",
    privacyLink: "Privacy policy",
    consentRequired: "Please tick the box to agree before continuing.",
    submit: "Create account",
    submitting: "Creating your account…",
    haveAccount: "Already have an account?",
    signInLink: "Sign in",
    checkTitle: "Check your inbox",
    checkBody:
      "If {email} can be used for a new account, we've sent it a link to verify your email. Open it within 1 hour to finish signing up.",
    checkSpam: "Can't find it? Check your spam or promotions folder, or send a new link.",
    useDifferent: "Use a different email",
  },
  verify: {
    title: "Verify your email",
    verifying: "Checking your link…",
    successTitle: "Your email is verified",
    successBody: "Welcome to LankaSave. You're now signed in.",
    goToAccount: "Go to my account",
    planGoal: "Plan a goal",
    expiredTitle: "This link has expired",
    expiredBody: "Verification links work for 1 hour. Enter your email and we'll send you a new one.",
    invalidTitle: "This link can't be used",
    invalidBody: "It may have been copied incompletely or already used. Enter your email and we'll send you a new link.",
    missingTitle: "This link is incomplete",
    missingBody: "Open the link straight from the email we sent you, or ask for a new one below.",
    resendSubmit: "Send a new link",
    resent: "If that email belongs to an account that still needs verifying, a new link is on its way.",
    signInInstead: "Already verified? Sign in",
  },
  forgot: {
    title: "Reset your password",
    lead: "Enter the email you signed up with and we'll send you a link to choose a new password.",
    submit: "Send reset link",
    submitting: "Sending…",
    sentTitle: "Check your inbox",
    sentBody: "If an account uses {email}, we've sent it a password reset link. It works for 1 hour.",
    backToSignIn: "Back to sign in",
  },
  reset: {
    title: "Choose a new password",
    lead: "Pick a password you don't use anywhere else.",
    newPassword: "New password",
    confirmPassword: "Confirm new password",
    mismatch: "The two passwords don't match.",
    submit: "Save new password",
    submitting: "Saving…",
    successTitle: "Password changed",
    successBody: "For your safety we've signed you out on every device. Sign in with your new password.",
    signIn: "Sign in",
    invalidTitle: "This reset link can't be used",
    invalidBody: "Reset links work once, for 1 hour. Ask for a new one to continue.",
    requestNew: "Ask for a new link",
    missingBody: "This link is incomplete. Open it straight from the email, or ask for a new one.",
  },
  page: {
    title: "My account",
    greeting: "Hello, {name}",
    lead: "Your saved plans and account settings, in one place.",
    checking: "Checking your sign-in…",
    redirecting: "Taking you to sign in…",
  },
  plans: {
    heading: "Saved plans",
    count: "{count} of {max} saved plans",
    empty: "No saved plans yet",
    emptyBody: "Work through the calculator, then choose “Save to my account” on the review step.",
    emptyCta: "Plan a goal",
    target: "Target",
    deadline: "Deadline",
    monthly: "Monthly saving",
    updated: "Updated {date}",
    open: "Open",
    opening: "Opening…",
    rename: "Rename",
    renameLabel: "Plan name",
    save: "Save",
    saving: "Saving…",
    delete: "Delete",
    deleteConfirm: "Delete “{name}”? This can't be undone.",
    deleteYes: "Yes, delete",
    deleting: "Deleting…",
    loadError: "We couldn't load your plans.",
    retry: "Try again",
    renamed: "Plan renamed.",
    deleted: "Plan deleted.",
    openError: "We couldn't open that plan. Please try again.",
    notFound: "That plan no longer exists.",
    nameInvalid: "Give the plan a name of up to 80 characters.",
    actionError: "That didn't work. Please try again.",
  },
  profile: {
    heading: "Profile and security",
    nameLabel: "Name",
    emailLabel: "Email",
    verified: "Verified",
    unverified: "Not verified yet",
    resend: "Resend verification email",
    resent: "If your email still needs verifying, a new link is on its way.",
    passwordHeading: "Change password",
    currentPassword: "Current password",
    newPassword: "New password",
    revokeOthers: "Also sign me out on all other devices",
    changeSubmit: "Change password",
    changing: "Changing…",
    changed: "Your password has been changed.",
    wrongPassword: "Your current password is incorrect.",
    languageHeading: "Language",
    languageHelp: "Used on this site and for the emails we send you.",
    languageSaved: "Language preference saved.",
    languageError: "We couldn't save your language preference. Please try again.",
  },
  data: {
    heading: "Your data",
    exportTitle: "Download my data",
    exportBody: "Export a copy of your profile and all your saved plans as a JSON file to keep.",
    exportButton: "Download my data",
    exporting: "Preparing…",
    exportError: "We couldn't prepare your download. Please try again.",
    deleteTitle: "Delete account",
    deleteBody:
      "This permanently deletes your account and every saved plan, and can't be undone. You may want to download your data first.",
    deleteOpen: "Delete my account…",
    deletePassword: "Your password",
    deleteConfirmLabel: "Type {word} to confirm",
    deleteWordMismatch: "Type {word} exactly to confirm.",
    deleteButton: "Permanently delete my account",
    deleting: "Deleting…",
    deleteWrongPassword: "That password is incorrect.",
    deleted: "Your account has been deleted. Taking you to the home page…",
  },
  header: {
    signIn: "Sign in",
    myPlans: "My plans",
    signOut: "Sign out",
    signingOut: "Signing out…",
    accountMenu: "Account menu for {name}",
    utilitySignedOut: "Free account: save your plans and open them anywhere",
    utilitySignedIn: "Signed in as {name}",
  },
  save: {
    heading: "Save to my account",
    signedOutBody: "Sign in to keep this plan and open it again on any device. Your entries will be waiting when you come back.",
    signInCta: "Sign in to save",
    createAccount: "Create a free account",
    checking: "Checking your sign-in…",
    nameLabel: "Plan name",
    defaultName: "Plan · {date}",
    save: "Save to my account",
    saving: "Saving…",
    update: "Update “{name}”",
    saveAsNew: "Save as a new plan",
    editing: "This plan is saved in your account as “{name}”.",
    saved: "Saved to your account.",
    updated: "Plan updated.",
    viewPlans: "View my plans",
    limit: "You've reached the limit of {max} saved plans. Delete one on your account page to save another.",
    sessionEnded: "Your session has ended. Please sign in again to save.",
    notFound: "That saved plan no longer exists. Save this as a new plan instead.",
    nameInvalid: "Give the plan a name of up to 80 characters.",
    error: "We couldn't save right now. Please try again.",
    loadedNotice: "Loaded your saved plan “{name}”.",
    returnedNotice: "Your entries are back. You can save this plan to your account now.",
  },
};

const siAccount: AccountDictionary = {
  common: {
    emailLabel: "ඊමේල් ලිපිනය",
    passwordLabel: "මුරපදය",
    nameLabel: "ඔබේ නම",
    show: "පෙන්වන්න",
    hide: "සඟවන්න",
    showPassword: "මුරපදය පෙන්වන්න",
    hidePassword: "මුරපදය සඟවන්න",
    backHome: "මුල් පිටුවට",
    cancel: "අවලංගු කරන්න",
    errors: {
      rateLimited: "උත්සාහයන් වැඩියි. මිනිත්තු කිහිපයක් රැඳී සිට නැවත උත්සාහ කරන්න.",
      network: "LankaSave වෙත සම්බන්ධ විය නොහැකි විය. ඔබේ අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
      generic: "අපේ පැත්තෙන් දෝෂයක් සිදු විය. මොහොතකින් නැවත උත්සාහ කරන්න.",
    },
    passwordRules: {
      heading: "ඔබේ මුරපදයට අවශ්‍ය දේ",
      minLength: "අවම වශයෙන් අක්ෂර 10ක්",
      maxLength: "අක්ෂර 128කට නොවැඩි",
      notPersonal: "ඔබේ නම හෝ ඊමේල් ලිපිනය නොවීම (නිර්දේශිතයි)",
      tip: "එකිනෙකට සම්බන්ධ නැති වචන තුනක් හෝ හතරක කෙටි වාක්‍යයක් මතක තබා ගැනීමට පහසු වන අතර අනුමාන කිරීමට අපහසුයි.",
    },
  },
  comingSoon: {
    title: "ගිණුම් ළඟදීම",
    body: "ඉක්මනින්ම ඔබේ සැලසුම් සුරැකීමට සහ ඕනෑම උපාංගයකින් ඒවා විවෘත කිරීමට හැකි වේ. සැලසුම්කරු දැනටමත් ගිණුමක් නොමැතිව ක්‍රියා කරයි; ඔබ ඇතුළත් කරන කිසිවක් ඔබේ බ්‍රවුසරයෙන් පිටතට නොයයි.",
    cta: "මගේ ඉලක්කය සැලසුම් කරන්න",
  },
  signIn: {
    title: "පුරනය වන්න",
    lead: "නැවත සාදරයෙන් පිළිගනිමු. ඔබේ සුරකින ලද සැලසුම් බැලීමට පුරනය වන්න.",
    submit: "පුරනය වන්න",
    submitting: "පුරනය වෙමින්…",
    forgot: "මුරපදය අමතකද?",
    noAccount: "LankaSave වෙත අලුත්ද?",
    createAccount: "ගිණුමක් සාදන්න",
    failed: "එම ඊමේල් ලිපිනය සහ මුරපදය නොගැළපේ. ඒවා පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
    notVerifiedTitle: "කරුණාකර පළමුව ඔබේ ඊමේල් ලිපිනය තහවුරු කරන්න",
    notVerifiedBody:
      "ඔබේ ගිණුම සකසා අවසන් කිරීමට අප ඊමේල් කළ සබැඳිය විවෘත කරන්න. එය ලැබීමට මිනිත්තුවක් පමණ ගත විය හැකි බැවින් spam ෆෝල්ඩරයද පරීක්ෂා කරන්න.",
    resend: "නව සබැඳියක් යවන්න",
    resending: "යවමින්…",
    resent: "ඔබේ ගිණුම තවම තහවුරු කළ යුතු නම්, නව සබැඳියක් එවමින් පවතී. එය පැය 1ක් වලංගුයි.",
    alreadySignedIn: "ඔබ දැනටමත් පුරනය වී ඇත. ඔබව එහි රැගෙන යමින්…",
  },
  signUp: {
    title: "ඔබේ ගිණුම සාදන්න",
    lead: "ඔබේ සැලසුම් සුරකින්න, ඕනෑම උපාංගයකින් විවෘත කරන්න. නොමිලේ, බැංකු විස්තර අවශ්‍ය නැත.",
    nameHelp: "අපි ඔබව අමතන්නේ කෙසේද? අක්ෂර 100ක් දක්වා.",
    nameRequired: "ඔබේ නම ඇතුළත් කරන්න.",
    nameTooLong: "කරුණාකර අක්ෂර 100ක් හෝ ඊට අඩු නමක් භාවිත කරන්න.",
    emailRequired: "ඔබේ ඊමේල් ලිපිනය ඇතුළත් කරන්න.",
    invalidEmail: "name@example.com වැනි වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.",
    passwordTooShort: "ඔබේ මුරපදයට අවම වශයෙන් අක්ෂර 10ක් අවශ්‍යයි.",
    passwordTooLong: "ඔබේ මුරපදයට උපරිම අක්ෂර 128ක් තිබිය හැක.",
    consent: "මම {terms} වලට එකඟ වන අතර {privacy} කියවා ඇත්තෙමි.",
    termsLink: "භාවිත නියමයන්",
    privacyLink: "පෞද්ගලිකත්ව ප්‍රතිපත්තිය",
    consentRequired: "ඉදිරියට යාමට පෙර එකඟතාවය සඳහා කොටුව සලකුණු කරන්න.",
    submit: "ගිණුම සාදන්න",
    submitting: "ඔබේ ගිණුම සාදමින්…",
    haveAccount: "දැනටමත් ගිණුමක් තිබේද?",
    signInLink: "පුරනය වන්න",
    checkTitle: "ඔබේ ඊමේල් පරීක්ෂා කරන්න",
    checkBody:
      "{email} නව ගිණුමක් සඳහා භාවිත කළ හැකි නම්, ඊමේල් තහවුරු කිරීමේ සබැඳියක් අපි එයට යවා ඇත්තෙමු. ලියාපදිංචිය අවසන් කිරීමට පැය 1ක් ඇතුළත එය විවෘත කරන්න.",
    checkSpam: "හමු නොවුණාද? spam හෝ promotions ෆෝල්ඩරය පරීක්ෂා කරන්න, නැතහොත් නව සබැඳියක් යවන්න.",
    useDifferent: "වෙනත් ඊමේල් ලිපිනයක් භාවිත කරන්න",
  },
  verify: {
    title: "ඔබේ ඊමේල් තහවුරු කරන්න",
    verifying: "ඔබේ සබැඳිය පරීක්ෂා කරමින්…",
    successTitle: "ඔබේ ඊමේල් ලිපිනය තහවුරු විය",
    successBody: "LankaSave වෙත සාදරයෙන් පිළිගනිමු. ඔබ දැන් පුරනය වී ඇත.",
    goToAccount: "මගේ ගිණුමට යන්න",
    planGoal: "ඉලක්කයක් සැලසුම් කරන්න",
    expiredTitle: "මෙම සබැඳිය කල් ඉකුත් වී ඇත",
    expiredBody: "තහවුරු කිරීමේ සබැඳි පැය 1ක් පමණක් වලංගුයි. ඔබේ ඊමේල් ලිපිනය ඇතුළත් කළොත් අපි නව සබැඳියක් එවන්නෙමු.",
    invalidTitle: "මෙම සබැඳිය භාවිත කළ නොහැක",
    invalidBody:
      "එය අසම්පූර්ණව පිටපත් වී හෝ දැනටමත් භාවිත වී තිබිය හැක. ඔබේ ඊමේල් ලිපිනය ඇතුළත් කළොත් අපි නව සබැඳියක් එවන්නෙමු.",
    missingTitle: "මෙම සබැඳිය අසම්පූර්ණයි",
    missingBody: "අප එවූ ඊමේල් පණිවිඩයෙන්ම සබැඳිය විවෘත කරන්න, නැතහොත් පහතින් නව සබැඳියක් ඉල්ලන්න.",
    resendSubmit: "නව සබැඳියක් යවන්න",
    resent: "එම ඊමේල් ලිපිනය තවම තහවුරු කළ යුතු ගිණුමකට අයත් නම්, නව සබැඳියක් එවමින් පවතී.",
    signInInstead: "දැනටමත් තහවුරු කළාද? පුරනය වන්න",
  },
  forgot: {
    title: "ඔබේ මුරපදය යළි සකසන්න",
    lead: "ලියාපදිංචි වූ ඊමේල් ලිපිනය ඇතුළත් කරන්න. නව මුරපදයක් තෝරා ගැනීමට අපි ඔබට සබැඳියක් එවන්නෙමු.",
    submit: "යළි සැකසීමේ සබැඳිය යවන්න",
    submitting: "යවමින්…",
    sentTitle: "ඔබේ ඊමේල් පරීක්ෂා කරන්න",
    sentBody: "{email} භාවිත කරන ගිණුමක් ඇත්නම්, මුරපදය යළි සැකසීමේ සබැඳියක් අපි එයට යවා ඇත්තෙමු. එය පැය 1ක් වලංගුයි.",
    backToSignIn: "පුරනය වීමට ආපසු",
  },
  reset: {
    title: "නව මුරපදයක් තෝරන්න",
    lead: "වෙනත් කිසිම තැනක භාවිත නොකරන මුරපදයක් තෝරන්න.",
    newPassword: "නව මුරපදය",
    confirmPassword: "නව මුරපදය තහවුරු කරන්න",
    mismatch: "මුරපද දෙක නොගැළපේ.",
    submit: "නව මුරපදය සුරකින්න",
    submitting: "සුරකිමින්…",
    successTitle: "මුරපදය වෙනස් විය",
    successBody: "ඔබේ ආරක්ෂාව සඳහා සියලු උපාංගවලින් අපි ඔබව ඉවත් කළෙමු. නව මුරපදයෙන් පුරනය වන්න.",
    signIn: "පුරනය වන්න",
    invalidTitle: "මෙම යළි සැකසීමේ සබැඳිය භාවිත කළ නොහැක",
    invalidBody: "යළි සැකසීමේ සබැඳි එක් වරක් පමණක්, පැය 1ක් ඇතුළත ක්‍රියා කරයි. ඉදිරියට යාමට නව සබැඳියක් ඉල්ලන්න.",
    requestNew: "නව සබැඳියක් ඉල්ලන්න",
    missingBody: "මෙම සබැඳිය අසම්පූර්ණයි. ඊමේල් පණිවිඩයෙන්ම එය විවෘත කරන්න, නැතහොත් නව සබැඳියක් ඉල්ලන්න.",
  },
  page: {
    title: "මගේ ගිණුම",
    greeting: "ආයුබෝවන්, {name}",
    lead: "ඔබේ සුරකින ලද සැලසුම් සහ ගිණුම් සැකසුම් එකම තැනක.",
    checking: "ඔබේ පුරනය පරීක්ෂා කරමින්…",
    redirecting: "ඔබව පුරනය වීමට රැගෙන යමින්…",
  },
  plans: {
    heading: "සුරකින ලද සැලසුම්",
    count: "සුරකින ලද සැලසුම් {count} / {max}",
    empty: "තවම සුරකින ලද සැලසුම් නැත",
    emptyBody: "ගණකය සම්පූර්ණ කර, සමාලෝචන පියවරේදී “මගේ ගිණුමට සුරකින්න” තෝරන්න.",
    emptyCta: "ඉලක්කයක් සැලසුම් කරන්න",
    target: "ඉලක්කය",
    deadline: "කාල සීමාව",
    monthly: "මාසික ඉතිරිකිරීම",
    updated: "යාවත්කාලීන කළේ {date}",
    open: "විවෘත කරන්න",
    opening: "විවෘත කරමින්…",
    rename: "නම වෙනස් කරන්න",
    renameLabel: "සැලසුමේ නම",
    save: "සුරකින්න",
    saving: "සුරකිමින්…",
    delete: "මකන්න",
    deleteConfirm: "“{name}” මකන්නද? මෙය ආපසු හැරවිය නොහැක.",
    deleteYes: "ඔව්, මකන්න",
    deleting: "මකමින්…",
    loadError: "ඔබේ සැලසුම් ලබා ගත නොහැකි විය.",
    retry: "නැවත උත්සාහ කරන්න",
    renamed: "සැලසුමේ නම වෙනස් කළා.",
    deleted: "සැලසුම මැකුවා.",
    openError: "එම සැලසුම විවෘත කළ නොහැකි විය. නැවත උත්සාහ කරන්න.",
    notFound: "එම සැලසුම තවදුරටත් නොපවතී.",
    nameInvalid: "සැලසුමට අක්ෂර 80ක් දක්වා නමක් දෙන්න.",
    actionError: "එය සාර්ථක නොවීය. නැවත උත්සාහ කරන්න.",
  },
  profile: {
    heading: "පැතිකඩ සහ ආරක්ෂාව",
    nameLabel: "නම",
    emailLabel: "ඊමේල්",
    verified: "තහවුරුයි",
    unverified: "තවම තහවුරු කර නැත",
    resend: "තහවුරු කිරීමේ ඊමේල් නැවත යවන්න",
    resent: "ඔබේ ඊමේල් ලිපිනය තවම තහවුරු කළ යුතු නම්, නව සබැඳියක් එවමින් පවතී.",
    passwordHeading: "මුරපදය වෙනස් කරන්න",
    currentPassword: "වත්මන් මුරපදය",
    newPassword: "නව මුරපදය",
    revokeOthers: "අනෙක් සියලු උපාංගවලින්ද මාව ඉවත් කරන්න",
    changeSubmit: "මුරපදය වෙනස් කරන්න",
    changing: "වෙනස් කරමින්…",
    changed: "ඔබේ මුරපදය වෙනස් කරන ලදී.",
    wrongPassword: "ඔබේ වත්මන් මුරපදය වැරදියි.",
    languageHeading: "භාෂාව",
    languageHelp: "මෙම වෙබ් අඩවියේ සහ අප ඔබට එවන ඊමේල් සඳහා භාවිත වේ.",
    languageSaved: "භාෂා මනාපය සුරැකිණි.",
    languageError: "ඔබේ භාෂා මනාපය සුරැකිය නොහැකි විය. නැවත උත්සාහ කරන්න.",
  },
  data: {
    heading: "ඔබේ දත්ත",
    exportTitle: "මගේ දත්ත බාගන්න",
    exportBody: "ඔබේ පැතිකඩෙහි සහ සියලු සුරකින ලද සැලසුම්වල පිටපතක් JSON ගොනුවක් ලෙස අපනයනය කර තබා ගන්න.",
    exportButton: "මගේ දත්ත බාගන්න",
    exporting: "සූදානම් කරමින්…",
    exportError: "ඔබේ බාගැනීම සූදානම් කළ නොහැකි විය. නැවත උත්සාහ කරන්න.",
    deleteTitle: "ගිණුම මකන්න",
    deleteBody:
      "මෙය ඔබේ ගිණුම සහ සියලු සුරකින ලද සැලසුම් ස්ථිරවම මකා දමන අතර ආපසු හැරවිය නොහැක. පළමුව ඔබේ දත්ත බාගැනීම සලකා බලන්න.",
    deleteOpen: "මගේ ගිණුම මකන්න…",
    deletePassword: "ඔබේ මුරපදය",
    deleteConfirmLabel: "තහවුරු කිරීමට {word} ලෙස ටයිප් කරන්න",
    deleteWordMismatch: "තහවුරු කිරීමට {word} ලෙසම ටයිප් කරන්න.",
    deleteButton: "මගේ ගිණුම ස්ථිරවම මකන්න",
    deleting: "මකමින්…",
    deleteWrongPassword: "එම මුරපදය වැරදියි.",
    deleted: "ඔබේ ගිණුම මකා දමන ලදී. ඔබව මුල් පිටුවට රැගෙන යමින්…",
  },
  header: {
    signIn: "පුරනය වන්න",
    myPlans: "මගේ සැලසුම්",
    signOut: "ඉවත් වන්න",
    signingOut: "ඉවත් වෙමින්…",
    accountMenu: "{name} සඳහා ගිණුම් මෙනුව",
    utilitySignedOut: "නොමිලේ ගිණුමක්: ඔබේ සැලසුම් සුරකින්න, ඕනෑම තැනක විවෘත කරන්න",
    utilitySignedIn: "{name} ලෙස පුරනය වී ඇත",
  },
  save: {
    heading: "මගේ ගිණුමට සුරකින්න",
    signedOutBody:
      "මෙම සැලසුම තබා ගැනීමට සහ ඕනෑම උපාංගයකින් නැවත විවෘත කිරීමට පුරනය වන්න. ඔබ ආපසු එන විට ඔබේ ඇතුළත් කිරීම් මෙහි රැඳී ඇත.",
    signInCta: "සුරැකීමට පුරනය වන්න",
    createAccount: "නොමිලේ ගිණුමක් සාදන්න",
    checking: "ඔබේ පුරනය පරීක්ෂා කරමින්…",
    nameLabel: "සැලසුමේ නම",
    defaultName: "සැලසුම · {date}",
    save: "මගේ ගිණුමට සුරකින්න",
    saving: "සුරකිමින්…",
    update: "“{name}” යාවත්කාලීන කරන්න",
    saveAsNew: "නව සැලසුමක් ලෙස සුරකින්න",
    editing: "මෙම සැලසුම ඔබේ ගිණුමේ “{name}” ලෙස සුරැකී ඇත.",
    saved: "ඔබේ ගිණුමට සුරැකිණි.",
    updated: "සැලසුම යාවත්කාලීන විය.",
    viewPlans: "මගේ සැලසුම් බලන්න",
    limit: "ඔබ සුරකින ලද සැලසුම් {max} සීමාවට ළඟා වී ඇත. තවත් එකක් සුරැකීමට ඔබේ ගිණුම් පිටුවෙන් එකක් මකන්න.",
    sessionEnded: "ඔබේ සැසිය අවසන් වී ඇත. සුරැකීමට නැවත පුරනය වන්න.",
    notFound: "එම සුරකින ලද සැලසුම තවදුරටත් නොපවතී. ඒ වෙනුවට මෙය නව සැලසුමක් ලෙස සුරකින්න.",
    nameInvalid: "සැලසුමට අක්ෂර 80ක් දක්වා නමක් දෙන්න.",
    error: "දැන් සුරැකිය නොහැකි විය. නැවත උත්සාහ කරන්න.",
    loadedNotice: "ඔබේ සුරකින ලද සැලසුම “{name}” විවෘත කළා.",
    returnedNotice: "ඔබේ ඇතුළත් කිරීම් නැවත මෙහි ඇත. දැන් ඔබට මෙම සැලසුම ඔබේ ගිණුමට සුරැකිය හැක.",
  },
};

const taAccount: AccountDictionary = {
  common: {
    emailLabel: "மின்னஞ்சல் முகவரி",
    passwordLabel: "கடவுச்சொல்",
    nameLabel: "உங்கள் பெயர்",
    show: "காட்டு",
    hide: "மறை",
    showPassword: "கடவுச்சொல்லைக் காட்டு",
    hidePassword: "கடவுச்சொல்லை மறை",
    backHome: "முகப்புக்குத் திரும்பு",
    cancel: "ரத்துசெய்",
    errors: {
      rateLimited: "அதிகமான முயற்சிகள். சில நிமிடங்கள் காத்திருந்து மீண்டும் முயலவும்.",
      network: "LankaSave-ஐ அடைய முடியவில்லை. உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.",
      generic: "எங்கள் பக்கத்தில் ஏதோ தவறு நடந்தது. சிறிது நேரத்தில் மீண்டும் முயலவும்.",
    },
    passwordRules: {
      heading: "உங்கள் கடவுச்சொல்லுக்குத் தேவை",
      minLength: "குறைந்தது 10 எழுத்துகள்",
      maxLength: "128 எழுத்துகளுக்கு மேல் இல்லை",
      notPersonal: "உங்கள் பெயர் அல்லது மின்னஞ்சல் அல்ல (பரிந்துரைக்கப்படுகிறது)",
      tip: "தொடர்பில்லாத மூன்று அல்லது நான்கு சொற்களைக் கொண்ட சிறு தொடர் நினைவில் வைக்க எளிது, ஊகிக்கக் கடினம்.",
    },
  },
  comingSoon: {
    title: "கணக்குகள் விரைவில்",
    body: "விரைவில் உங்கள் திட்டங்களைச் சேமித்து எந்தச் சாதனத்திலும் திறக்க முடியும். திட்டமிடுபவர் ஏற்கனவே கணக்கு இல்லாமல் செயல்படுகிறது; நீங்கள் உள்ளிடும் எதுவும் உங்கள் உலாவியை விட்டு வெளியேறாது.",
    cta: "என் இலக்கைத் திட்டமிடுங்கள்",
  },
  signIn: {
    title: "உள்நுழை",
    lead: "மீண்டும் வருக. உங்கள் சேமித்த திட்டங்களைப் பார்க்க உள்நுழையவும்.",
    submit: "உள்நுழை",
    submitting: "உள்நுழைகிறது…",
    forgot: "கடவுச்சொல் மறந்துவிட்டதா?",
    noAccount: "LankaSave-க்குப் புதியவரா?",
    createAccount: "கணக்கை உருவாக்கு",
    failed: "அந்த மின்னஞ்சலும் கடவுச்சொல்லும் பொருந்தவில்லை. சரிபார்த்து மீண்டும் முயலவும்.",
    notVerifiedTitle: "முதலில் உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்",
    notVerifiedBody:
      "உங்கள் கணக்கை அமைத்து முடிக்க, நாங்கள் மின்னஞ்சலில் அனுப்பிய இணைப்பைத் திறக்கவும். அது வர ஒரு நிமிடம் ஆகலாம், எனவே spam கோப்புறையையும் பார்க்கவும்.",
    resend: "புதிய இணைப்பை அனுப்பு",
    resending: "அனுப்புகிறது…",
    resent: "உங்கள் கணக்கு இன்னும் சரிபார்க்கப்பட வேண்டியிருந்தால், புதிய இணைப்பு வந்துகொண்டிருக்கிறது. அது 1 மணி நேரம் செல்லுபடியாகும்.",
    alreadySignedIn: "நீங்கள் ஏற்கனவே உள்நுழைந்துள்ளீர்கள். உங்களை அங்கே அழைத்துச் செல்கிறோம்…",
  },
  signUp: {
    title: "உங்கள் கணக்கை உருவாக்குங்கள்",
    lead: "உங்கள் திட்டங்களைச் சேமித்து எந்தச் சாதனத்திலும் திறக்கலாம். இலவசம், வங்கி விவரங்கள் தேவையில்லை.",
    nameHelp: "உங்களை எப்படி அழைக்கலாம்? 100 எழுத்துகள் வரை.",
    nameRequired: "உங்கள் பெயரை உள்ளிடவும்.",
    nameTooLong: "100 எழுத்துகள் அல்லது அதற்குக் குறைவான பெயரைப் பயன்படுத்தவும்.",
    emailRequired: "உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    invalidEmail: "name@example.com போன்ற சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    passwordTooShort: "உங்கள் கடவுச்சொல்லில் குறைந்தது 10 எழுத்துகள் இருக்க வேண்டும்.",
    passwordTooLong: "உங்கள் கடவுச்சொல்லில் அதிகபட்சம் 128 எழுத்துகள் இருக்கலாம்.",
    consent: "{terms} ஐ ஏற்கிறேன், {privacy} ஐப் படித்துள்ளேன்.",
    termsLink: "பயன்பாட்டு விதிமுறைகள்",
    privacyLink: "தனியுரிமைக் கொள்கை",
    consentRequired: "தொடர்வதற்கு முன் ஒப்புதல் பெட்டியைத் தேர்ந்தெடுக்கவும்.",
    submit: "கணக்கை உருவாக்கு",
    submitting: "உங்கள் கணக்கை உருவாக்குகிறது…",
    haveAccount: "ஏற்கனவே கணக்கு உள்ளதா?",
    signInLink: "உள்நுழை",
    checkTitle: "உங்கள் மின்னஞ்சலைப் பாருங்கள்",
    checkBody:
      "{email} புதிய கணக்கிற்குப் பயன்படுத்தக்கூடியதாக இருந்தால், உங்கள் மின்னஞ்சலைச் சரிபார்க்கும் இணைப்பை அதற்கு அனுப்பியுள்ளோம். பதிவை முடிக்க 1 மணி நேரத்திற்குள் அதைத் திறக்கவும்.",
    checkSpam: "கிடைக்கவில்லையா? spam அல்லது promotions கோப்புறையைப் பார்க்கவும், அல்லது புதிய இணைப்பை அனுப்பவும்.",
    useDifferent: "வேறு மின்னஞ்சலைப் பயன்படுத்து",
  },
  verify: {
    title: "உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்",
    verifying: "உங்கள் இணைப்பைச் சரிபார்க்கிறது…",
    successTitle: "உங்கள் மின்னஞ்சல் சரிபார்க்கப்பட்டது",
    successBody: "LankaSave-க்கு வரவேற்கிறோம். நீங்கள் இப்போது உள்நுழைந்துள்ளீர்கள்.",
    goToAccount: "என் கணக்கிற்குச் செல்",
    planGoal: "ஒரு இலக்கைத் திட்டமிடு",
    expiredTitle: "இந்த இணைப்பு காலாவதியாகிவிட்டது",
    expiredBody: "சரிபார்ப்பு இணைப்புகள் 1 மணி நேரம் மட்டுமே செல்லுபடியாகும். உங்கள் மின்னஞ்சலை உள்ளிட்டால் புதிய இணைப்பை அனுப்புவோம்.",
    invalidTitle: "இந்த இணைப்பைப் பயன்படுத்த முடியாது",
    invalidBody:
      "அது முழுமையாக நகலெடுக்கப்படாமலோ ஏற்கனவே பயன்படுத்தப்பட்டோ இருக்கலாம். உங்கள் மின்னஞ்சலை உள்ளிட்டால் புதிய இணைப்பை அனுப்புவோம்.",
    missingTitle: "இந்த இணைப்பு முழுமையற்றது",
    missingBody: "நாங்கள் அனுப்பிய மின்னஞ்சலிலிருந்தே இணைப்பைத் திறக்கவும், அல்லது கீழே புதிய இணைப்பைக் கோரவும்.",
    resendSubmit: "புதிய இணைப்பை அனுப்பு",
    resent: "அந்த மின்னஞ்சல் இன்னும் சரிபார்க்கப்பட வேண்டிய கணக்கிற்குரியதாக இருந்தால், புதிய இணைப்பு வந்துகொண்டிருக்கிறது.",
    signInInstead: "ஏற்கனவே சரிபார்த்துவிட்டீர்களா? உள்நுழையவும்",
  },
  forgot: {
    title: "உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்",
    lead: "நீங்கள் பதிவுசெய்த மின்னஞ்சலை உள்ளிடவும். புதிய கடவுச்சொல்லைத் தேர்வுசெய்ய ஓர் இணைப்பை அனுப்புவோம்.",
    submit: "மீட்டமைப்பு இணைப்பை அனுப்பு",
    submitting: "அனுப்புகிறது…",
    sentTitle: "உங்கள் மின்னஞ்சலைப் பாருங்கள்",
    sentBody: "{email} ஐப் பயன்படுத்தும் கணக்கு இருந்தால், கடவுச்சொல் மீட்டமைப்பு இணைப்பை அதற்கு அனுப்பியுள்ளோம். அது 1 மணி நேரம் செல்லுபடியாகும்.",
    backToSignIn: "உள்நுழைவுக்குத் திரும்பு",
  },
  reset: {
    title: "புதிய கடவுச்சொல்லைத் தேர்வுசெய்யவும்",
    lead: "வேறு எங்கும் பயன்படுத்தாத கடவுச்சொல்லைத் தேர்வுசெய்யவும்.",
    newPassword: "புதிய கடவுச்சொல்",
    confirmPassword: "புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    mismatch: "இரண்டு கடவுச்சொற்களும் பொருந்தவில்லை.",
    submit: "புதிய கடவுச்சொல்லைச் சேமி",
    submitting: "சேமிக்கிறது…",
    successTitle: "கடவுச்சொல் மாற்றப்பட்டது",
    successBody: "உங்கள் பாதுகாப்புக்காக எல்லாச் சாதனங்களிலிருந்தும் உங்களை வெளியேற்றியுள்ளோம். புதிய கடவுச்சொல்லுடன் உள்நுழையவும்.",
    signIn: "உள்நுழை",
    invalidTitle: "இந்த மீட்டமைப்பு இணைப்பைப் பயன்படுத்த முடியாது",
    invalidBody: "மீட்டமைப்பு இணைப்புகள் ஒருமுறை மட்டும், 1 மணி நேரத்திற்குள் செயல்படும். தொடர புதிய இணைப்பைக் கோரவும்.",
    requestNew: "புதிய இணைப்பைக் கோரு",
    missingBody: "இந்த இணைப்பு முழுமையற்றது. மின்னஞ்சலிலிருந்தே அதைத் திறக்கவும், அல்லது புதிய இணைப்பைக் கோரவும்.",
  },
  page: {
    title: "என் கணக்கு",
    greeting: "வணக்கம், {name}",
    lead: "உங்கள் சேமித்த திட்டங்களும் கணக்கு அமைப்புகளும் ஒரே இடத்தில்.",
    checking: "உங்கள் உள்நுழைவைச் சரிபார்க்கிறது…",
    redirecting: "உள்நுழைவுப் பக்கத்திற்கு அழைத்துச் செல்கிறோம்…",
  },
  plans: {
    heading: "சேமித்த திட்டங்கள்",
    count: "{max} இல் {count} திட்டங்கள் சேமிக்கப்பட்டுள்ளன",
    empty: "இன்னும் சேமித்த திட்டங்கள் இல்லை",
    emptyBody: "கணிப்பானை முடித்து, மதிப்பாய்வுப் படியில் “என் கணக்கில் சேமி” என்பதைத் தேர்வுசெய்யவும்.",
    emptyCta: "ஒரு இலக்கைத் திட்டமிடு",
    target: "இலக்கு",
    deadline: "காலக்கெடு",
    monthly: "மாதாந்திரச் சேமிப்பு",
    updated: "புதுப்பிக்கப்பட்டது {date}",
    open: "திற",
    opening: "திறக்கிறது…",
    rename: "பெயர் மாற்று",
    renameLabel: "திட்டத்தின் பெயர்",
    save: "சேமி",
    saving: "சேமிக்கிறது…",
    delete: "நீக்கு",
    deleteConfirm: "“{name}” ஐ நீக்கவா? இதைத் திரும்பப் பெற முடியாது.",
    deleteYes: "ஆம், நீக்கு",
    deleting: "நீக்குகிறது…",
    loadError: "உங்கள் திட்டங்களை ஏற்ற முடியவில்லை.",
    retry: "மீண்டும் முயல்க",
    renamed: "திட்டத்தின் பெயர் மாற்றப்பட்டது.",
    deleted: "திட்டம் நீக்கப்பட்டது.",
    openError: "அந்தத் திட்டத்தைத் திறக்க முடியவில்லை. மீண்டும் முயலவும்.",
    notFound: "அந்தத் திட்டம் இப்போது இல்லை.",
    nameInvalid: "திட்டத்திற்கு 80 எழுத்துகள் வரையிலான பெயரைக் கொடுக்கவும்.",
    actionError: "அது வெற்றிபெறவில்லை. மீண்டும் முயலவும்.",
  },
  profile: {
    heading: "சுயவிவரமும் பாதுகாப்பும்",
    nameLabel: "பெயர்",
    emailLabel: "மின்னஞ்சல்",
    verified: "சரிபார்க்கப்பட்டது",
    unverified: "இன்னும் சரிபார்க்கப்படவில்லை",
    resend: "சரிபார்ப்பு மின்னஞ்சலை மீண்டும் அனுப்பு",
    resent: "உங்கள் மின்னஞ்சல் இன்னும் சரிபார்க்கப்பட வேண்டியிருந்தால், புதிய இணைப்பு வந்துகொண்டிருக்கிறது.",
    passwordHeading: "கடவுச்சொல்லை மாற்று",
    currentPassword: "தற்போதைய கடவுச்சொல்",
    newPassword: "புதிய கடவுச்சொல்",
    revokeOthers: "மற்ற எல்லாச் சாதனங்களிலிருந்தும் என்னை வெளியேற்று",
    changeSubmit: "கடவுச்சொல்லை மாற்று",
    changing: "மாற்றுகிறது…",
    changed: "உங்கள் கடவுச்சொல் மாற்றப்பட்டது.",
    wrongPassword: "உங்கள் தற்போதைய கடவுச்சொல் தவறானது.",
    languageHeading: "மொழி",
    languageHelp: "இந்தத் தளத்திலும் நாங்கள் அனுப்பும் மின்னஞ்சல்களிலும் பயன்படுத்தப்படும்.",
    languageSaved: "மொழி விருப்பம் சேமிக்கப்பட்டது.",
    languageError: "உங்கள் மொழி விருப்பத்தைச் சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
  },
  data: {
    heading: "உங்கள் தரவு",
    exportTitle: "என் தரவைப் பதிவிறக்கு",
    exportBody: "உங்கள் சுயவிவரம் மற்றும் எல்லாச் சேமித்த திட்டங்களின் நகலை JSON கோப்பாக ஏற்றுமதி செய்து வைத்துக்கொள்ளுங்கள்.",
    exportButton: "என் தரவைப் பதிவிறக்கு",
    exporting: "தயாராகிறது…",
    exportError: "உங்கள் பதிவிறக்கத்தைத் தயாரிக்க முடியவில்லை. மீண்டும் முயலவும்.",
    deleteTitle: "கணக்கை நீக்கு",
    deleteBody:
      "இது உங்கள் கணக்கையும் எல்லாச் சேமித்த திட்டங்களையும் நிரந்தரமாக நீக்கும்; திரும்பப் பெற முடியாது. முதலில் உங்கள் தரவைப் பதிவிறக்குவது நல்லது.",
    deleteOpen: "என் கணக்கை நீக்கு…",
    deletePassword: "உங்கள் கடவுச்சொல்",
    deleteConfirmLabel: "உறுதிப்படுத்த {word} என்று தட்டச்சு செய்யவும்",
    deleteWordMismatch: "உறுதிப்படுத்த {word} என்று சரியாகத் தட்டச்சு செய்யவும்.",
    deleteButton: "என் கணக்கை நிரந்தரமாக நீக்கு",
    deleting: "நீக்குகிறது…",
    deleteWrongPassword: "அந்தக் கடவுச்சொல் தவறானது.",
    deleted: "உங்கள் கணக்கு நீக்கப்பட்டது. முகப்புப் பக்கத்திற்கு அழைத்துச் செல்கிறோம்…",
  },
  header: {
    signIn: "உள்நுழை",
    myPlans: "என் திட்டங்கள்",
    signOut: "வெளியேறு",
    signingOut: "வெளியேறுகிறது…",
    accountMenu: "{name} க்கான கணக்கு மெனு",
    utilitySignedOut: "இலவசக் கணக்கு: உங்கள் திட்டங்களைச் சேமித்து எங்கும் திறக்கலாம்",
    utilitySignedIn: "{name} ஆக உள்நுழைந்துள்ளீர்கள்",
  },
  save: {
    heading: "என் கணக்கில் சேமி",
    signedOutBody:
      "இந்தத் திட்டத்தை வைத்திருக்கவும் எந்தச் சாதனத்திலும் மீண்டும் திறக்கவும் உள்நுழையவும். நீங்கள் திரும்பி வரும்போது உங்கள் உள்ளீடுகள் இங்கேயே இருக்கும்.",
    signInCta: "சேமிக்க உள்நுழை",
    createAccount: "இலவசக் கணக்கை உருவாக்கு",
    checking: "உங்கள் உள்நுழைவைச் சரிபார்க்கிறது…",
    nameLabel: "திட்டத்தின் பெயர்",
    defaultName: "திட்டம் · {date}",
    save: "என் கணக்கில் சேமி",
    saving: "சேமிக்கிறது…",
    update: "“{name}” ஐப் புதுப்பி",
    saveAsNew: "புதிய திட்டமாகச் சேமி",
    editing: "இந்தத் திட்டம் உங்கள் கணக்கில் “{name}” என்ற பெயரில் சேமிக்கப்பட்டுள்ளது.",
    saved: "உங்கள் கணக்கில் சேமிக்கப்பட்டது.",
    updated: "திட்டம் புதுப்பிக்கப்பட்டது.",
    viewPlans: "என் திட்டங்களைப் பார்",
    limit: "{max} சேமித்த திட்டங்கள் என்ற வரம்பை அடைந்துவிட்டீர்கள். இன்னொன்றைச் சேமிக்க உங்கள் கணக்குப் பக்கத்தில் ஒன்றை நீக்கவும்.",
    sessionEnded: "உங்கள் அமர்வு முடிந்துவிட்டது. சேமிக்க மீண்டும் உள்நுழையவும்.",
    notFound: "அந்தச் சேமித்த திட்டம் இப்போது இல்லை. பதிலாக இதைப் புதிய திட்டமாகச் சேமிக்கவும்.",
    nameInvalid: "திட்டத்திற்கு 80 எழுத்துகள் வரையிலான பெயரைக் கொடுக்கவும்.",
    error: "இப்போது சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
    loadedNotice: "உங்கள் சேமித்த திட்டம் “{name}” ஏற்றப்பட்டது.",
    returnedNotice: "உங்கள் உள்ளீடுகள் மீண்டும் இங்கே உள்ளன. இப்போது இந்தத் திட்டத்தை உங்கள் கணக்கில் சேமிக்கலாம்.",
  },
};

const en: Dictionary = {
  skipToContent: "Skip to content",
  account: enAccount,
  duration: {
    year: "{n} year",
    years: "{n} years",
    month: "{n} month",
    months: "{n} months",
    yearsMonths: "{y}y {m}m",
  },
  nav: {
    howItWorks: "How it works",
    products: "Verified products",
    learning: "Learning",
    reviews: "Reviews",
    methodology: "Methodology",
  },
  header: {
    accountsComingSoon: "Accounts coming soon",
    planMyGoal: "Plan my goal",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mobileLanguageLine: "සිංහල · English · தமிழ்",
    mobileAccountsLine: "Accounts, sign-in and saved plans are coming soon.",
    languageSwitcherLabel: "Language",
    themeToggleLabel: "Switch colour theme",
    themeLight: "Light",
    themeDark: "Dark",
    backToTop: "Back to top",
  },
  hero: {
    eyebrow: "Sri Lanka's savings goal planner",
    trustNoSignup: "No sign-up",
    trustNoBankDetails: "No bank details",
    heading: "Know how much to save, and when you'll reach your goal.",
    paragraph:
      "Enter your income and expenses, set a target, and see an affordable monthly contribution — plus verified, dated Sri Lankan savings and deposit options to compare. No bank credentials, no NIC, no obligation.",
    ctaPrimary: "Plan my goal",
    ctaSecondary: "See how it works",
    disclaimer:
      "Research and product specification stage. Calculations shown are illustrative; live product data and accounts are not yet active.",
    liveBadgeLine1: "Your result, live",
    liveBadgeLine2: "Updates as you type",
  },
  calculatorSection: {
    heading: "Plan your goal",
    paragraph:
      "Four short steps: your goal, your budget, a contribution and deadline, then liquidity and risk. Every result is a deterministic calculation from what you enter — no account or bank details needed, and nothing leaves this browser unless you choose to save the plan to an account.",
    workedExampleHeading: "A worked example: reaching LKR 1,000,000",
    workedExampleParagraph:
      "For a LKR 45,000 monthly salary: no starting balance, fixed month-end contributions, a constant hypothetical annual return. Taxes, fees and inflation are excluded from this simple illustration.",
    tableCaption: "Years to reach LKR 1,000,000 at different monthly savings amounts and hypothetical return rates",
    tableHeaders: {
      monthlySaving: "Monthly saving",
      salaryShare: "Salary share",
      at0: "At 0% return",
      at8: "At hypothetical 8%",
      at10: "At hypothetical 10%",
    },
    tableFootnote: "Hypothetical scenarios, not promised returns. Use the calculator above for your own income, expenses and goal.",
    businessHeading: "Saving for a business goal too",
    businessParagraph:
      "The same budget-to-goal approach works for shop owners and the self-employed planning stock, equipment or a cash buffer — alongside freelance and irregular income, not just a fixed salary.",
  },
  products: {
    filterAll: "All",
    filterFixedDeposit: "Fixed deposits",
    filterMoneyMarket: "Money market",
    filterGrowth: "Growth funds",
    colProvider: "Provider",
    colRate: "Rate",
    colBasis: "Basis",
    colDate: "Date",
    heading: "Verified product snapshot",
    paragraph:
      "A limited source snapshot, checked 4 October 2026 — not an exhaustive ranking of Sri Lanka's savings and investment market. An effective date is distinct from the date a page was checked. Always confirm current rates and conditions with the provider before investing.",
  },
  howItWorks: {
    heading: "How planning works",
    paragraph:
      "Seven steps from budget to tracked progress. Up to three suitable plans are shown — never the same three investments for every person, and never a forced risk escalation to hit an unrealistic date.",
    steps: [
      { title: "Enter your budget", detail: "Income, recurring costs and an affordable monthly buffer." },
      { title: "Set your goal", detail: "Target amount, deadline, starting balance and liquidity needs." },
      {
        title: "Compare up to three suitable plans",
        detail: "Capital Preservation, Flexible Savings or Long-Term Growth — only the plans that pass eligibility.",
      },
      { title: "Select and inspect a plan", detail: "See candidate products, assumptions, fees and stress scenarios before choosing." },
      { title: "Download or save", detail: "A dated PDF/CSV of the exact plan you selected." },
      { title: "Update progress", detail: "Track actual contributions against the original forecast." },
      { title: "Review your experience", detail: "Share a genuine review once you've used the planner." },
    ],
  },
  learning: {
    heading: "Learning guides",
    paragraph: "Original, Sri Lanka-specific explanations written to stay accurate over time — not a thin page generated for every salary amount.",
    minRead: "{n} min read",
  },
  reviews: {
    heading: "User reviews",
    noReviews: "No reviews yet.",
    noReviewsDetail:
      "LankaSave hasn't launched. Once signed-in users complete a planning session, genuine reviews will appear here — rating, date and review type always shown, never prefilled or purchased.",
  },
  footer: {
    tagline: "A provider-neutral savings and investment goal planner for Sri Lanka. Research and product specification stage — not yet a deployed service.",
    methodologyHeading: "Methodology",
    methodologyItems: ["Calculation method & assumptions", "Source & data freshness policy", "Product coverage & corrections"],
    planningToolsHeading: "Planning tools",
    planningToolsBudget: "Budget & goal planner",
    planningToolsProducts: "Verified product comparison",
    planningToolsLearning: "Learning guides",
    languagesHeading: "Languages",
    languagesDetail: "Full trilingual interface, security flows and reports are a launch requirement, in progress.",
    legal1:
      "LankaSave is a research and product-design specification, not a licensed financial adviser or a deployed live data service. Published product figures are dated snapshots — always confirm current rates and conditions with the provider before investing.",
    legal2: "© {year} LankaSave. Working brand name; domain, company-name and trademark checks are not yet complete.",
  },
  wizard: {
    validation: {
      required: "Enter {label}.",
      mustBeNumber: "{label} must be a number.",
      mustBeAtLeast: "{label} must be at least {min}.",
      mustBeAtMost: "{label} must be at most {max}.",
      labels: {
        targetAmount: "your target amount",
        startingBalance: "a starting balance",
        monthlyIncome: "your monthly income",
        monthlyExpenses: "your monthly expenses",
        monthlyDebt: "your monthly debt repayments",
        monthlyBuffer: "a monthly buffer",
        months: "the deadline (in total months)",
        monthlyContribution: "a monthly contribution",
        annualReturnPct: "an assumed annual return",
      },
    },
    stepLabels: ["Goal", "Budget", "Contribution", "Review"],
    saveTitle: "Save my progress in this browser",
    saveDescription: "Stays on this device only — nothing is sent anywhere. Don't enable this on a shared or public computer.",
    clearDraft: "Clear saved draft",
    restoredNotice: "Resumed your saved draft from this browser.",
    dismiss: "Dismiss",
    fixErrors: "Please fix the following before continuing:",
    back: "Back",
    next: "Next",
    startOver: "Start over",
    step0: {
      targetLabel: "Target amount",
      targetHelp: "What you want to have saved, in LKR.",
      startingLabel: "Starting balance",
      startingHelp: "Money already set aside toward this goal, if any.",
    },
    step1: {
      incomeLabel: "Monthly income",
      incomeHelp: "Net (take-home) income, not gross salary.",
      expensesLabel: "Monthly essential expenses",
      expensesHelp: "Rent, food, utilities, transport and other recurring costs.",
      debtLabel: "Monthly debt repayments",
      debtHelp: "Loan or credit instalments. Leave blank if none.",
      bufferLabel: "Monthly buffer",
      bufferHelp: "A safety margin to leave unallocated before saving.",
      affordablePlaceholder: "Affordable monthly contribution appears here once income and expenses are filled in.",
      affordableNegative:
        "Your expenses, debt and buffer exceed your income by {amount} a month. Consider adjusting your budget before committing to a savings contribution.",
      affordablePositive: "Affordable monthly contribution: {amount}. You can use this, or set your own, on the next step.",
    },
    step2: {
      deadlineLabel: "Deadline",
      deadlineHelp: "{years} from now.",
      yearsLabel: "Years",
      monthsLabel: "Months",
      presetsLabel: "Quick picks",
      presetYears: "{n} yr",
      presetMonths: "{n} mo",
      contributionLabel: "Monthly contribution",
      contributionHelpDefault: "How much you plan to save each month.",
      contributionHelpWarn: "This is more than your affordable contribution from the previous step.",
      returnLabel: "Assumed annual return",
      returnHelp: "Hypothetical, not a promised return. Try 0%, 8% or 10% to compare.",
    },
    step3: {
      liquidityLegend: "Liquidity need",
      liquidityHelp: "How soon might you need to access this money?",
      liquidityAnytime: "Anytime",
      liquiditySome: "Some flexibility",
      liquidityLocked: "Can lock in",
      lossLegend: "Loss tolerance",
      lossHelp: "Could you accept this balance temporarily falling in value?",
      lossNo: "No — capital stability matters most",
      lossYes: "Yes — I can accept temporary drops",
    },
    livePreview: {
      badge: "Live preview",
      placeholder: "Enter your target amount — your result appears here instantly, no need to finish the form first.",
      requiredOnlyLead: "To reach your goal in {years}, save",
      perMonth: "/mo",
      requiredOnlyNote: "Add your income and expenses to see what's actually affordable, and your full projected balance.",
      projectedBalance: "Projected balance",
      onTrackReached: "On track — reached in {time}",
      onTrackDeadline: "On track for your deadline",
      shortBy: "Short by {amount}",
      monthlyContribution: "Monthly contribution",
      totalContributed: "You contribute in total",
      modeledGrowth: "Modeled growth",
      needInstead: "You'd need instead",
      usingAffordableNote: "Using your affordable contribution as a preview — set your own amount in step 3.",
      hypotheticalNote: "Hypothetical {rate}% annual return. Illustrative, not a promised outcome.",
    },
    exportSection: {
      heading: "Download or save your plan",
      description: "A dated snapshot of this exact plan — your inputs, results and matched products. Nothing is sent anywhere; both files are generated in your browser.",
      downloadCsv: "Download CSV",
      savePdf: "Save as PDF",
      printTitle: "LankaSave — Your Savings Plan",
      printGenerated: "Generated {date}",
      printInputsHeading: "Your inputs",
      printResultsHeading: "Your results",
      printPlansHeading: "Suitable plan types",
      printDisclaimer:
        "Illustrative, deterministic calculation — not a promised return. Taxes, fees and inflation are excluded. Verified product rates are dated snapshots — always confirm current rates with the provider before investing. LankaSave is a research and product-design specification, not a licensed financial adviser.",
    },
    chart: {
      title: "Your balance over time",
      legendContributions: "Your contributions",
      legendProjected: "Projected balance",
      legendGrowth: "Modeled growth",
      target: "Target {amount}",
      reachedIn: "Reached in {time}",
      today: "Today",
      yearTick: "Year {n}",
      monthTick: "Month {n}",
      readoutTime: "Month {month} · {time}",
      hint: "Tap or drag across the chart, or focus it and use the arrow keys, to see any month.",
      showTable: "Show as table",
      hideTable: "Hide table",
      tableTime: "Time",
      tableContributed: "You contributed",
      tableProjected: "Projected balance",
      tableGrowth: "Modeled growth",
      summary: "After {time}, saving {monthly} a month, your projected balance is {balance}: {contributed} from you and {growth} in modeled growth.",
      summaryReached: "The {target} target is reached in {reached}.",
      summaryShort: "That is {amount} short of the {target} target.",
    },
  },
  planMatches: {
    intro: "Answer the liquidity and loss-tolerance questions above to see which of the three plan types may fit.",
    introEmpty: "No plan type matched your answers. Consider adjusting your liquidity or loss-tolerance choice above.",
    noMatch: "Candidate products, ranked by rate within each suitable plan — a display filter over the verified products above, not personalized investment advice.",
    heading: "How to get this money",
    matches: "Matches",
    notShown: "Not shown",
    bestRate: "Best rate",
    capitalPreservation: {
      name: "Capital Preservation",
      purpose: "A defined goal with relatively limited tolerance for losses.",
      limitation: "Inflation, renewal rates and early-exit conditions affect the result — the label is not a no-loss guarantee.",
      reasonYes: "You indicated you can accept temporary drops, so growth-oriented options are shown instead.",
      reasonDefault: "Matches a preference for capital stability.",
    },
    flexibleSavings: {
      name: "Flexible Savings",
      purpose: "Regular contributions with a stronger need to access money.",
      limitation: "Fund returns and credit/liquidity exposure differ from bank deposits.",
      reasonLocked: "You indicated you can lock funds in, so easier-access options are less of a priority.",
      reasonDefault: "Matches a need for easier access to this money.",
    },
    longTermGrowth: {
      name: "Long-Term Growth",
      purpose: "A longer goal and ability to absorb losses.",
      limitation: "Capital can fall and the goal date can move.",
      reasonNotYes: "Shown only when you can accept temporary drops in value.",
      reasonShort: "Usually suits goals of 3 years or more — your deadline is shorter.",
      reasonDefault: "Matches a longer horizon and willingness to accept volatility.",
    },
  },
};

const si: Dictionary = {
  skipToContent: "අන්තර්ගතයට යන්න",
  account: siAccount,
  duration: {
    year: "අවුරුදු {n}",
    years: "අවුරුදු {n}",
    month: "මාස {n}",
    months: "මාස {n}",
    yearsMonths: "අවු. {y} මාස {m}",
  },
  nav: {
    howItWorks: "මෙය ක්‍රියා කරන ආකාරය",
    products: "තහවුරු කළ නිෂ්පාදන",
    learning: "ඉගෙනුම",
    reviews: "සමාලෝචන",
    methodology: "ක්‍රමවේදය",
  },
  header: {
    accountsComingSoon: "ගිණුම් ළඟදීම",
    planMyGoal: "මගේ ඉලක්කය සැලසුම් කරන්න",
    openMenu: "මෙනුව විවෘත කරන්න",
    closeMenu: "මෙනුව වසන්න",
    mobileLanguageLine: "සිංහල · English · தமிழ்",
    mobileAccountsLine: "ගිණුම්, පිවිසීම සහ සුරකින ලද සැලසුම් ළඟදීම.",
    languageSwitcherLabel: "භාෂාව",
    themeToggleLabel: "වර්ණ තේමාව මාරු කරන්න",
    themeLight: "ආලෝක",
    themeDark: "අඳුරු",
    backToTop: "ඉහළට",
  },
  hero: {
    eyebrow: "ශ්‍රී ලංකාවේ ඉතිරිකිරීම් ඉලක්ක සැලසුම්කරු",
    trustNoSignup: "ලියාපදිංචියක් අවශ්‍ය නැත",
    trustNoBankDetails: "බැංකු විස්තර අවශ්‍ය නැත",
    heading: "කොපමණ ඉතිරි කළ යුතුද, ඔබේ ඉලක්කයට කවදා ළඟා වේද යන්න දැන ගන්න.",
    paragraph:
      "ඔබේ ආදායම සහ වියදම් ඇතුළත් කර, ඉලක්කයක් සකස් කර, දරාගත හැකි මාසික දායකත්වයක් බලන්න — සංසන්දනය කළ හැකි තහවුරු කළ, දින සටහන් කළ ශ්‍රී ලාංකික ඉතුරුම් හා තැන්පතු විකල්ප සමඟ. බැංකු අක්තපත්‍ර අවශ්‍ය නැත, හැඳුනුම්පත් අංකය අවශ්‍ය නැත, කිසිදු බැඳීමක් නැත.",
    ctaPrimary: "මගේ ඉලක්කය සැලසුම් කරන්න",
    ctaSecondary: "මෙය ක්‍රියා කරන ආකාරය බලන්න",
    disclaimer: "පර්යේෂණ හා නිෂ්පාදන පිරිවිතර අදියර. පෙන්වා ඇති ගණනය කිරීම් නිදර්ශනාත්මක පමණි; සජීවී නිෂ්පාදන දත්ත සහ ගිණුම් තවම සක්‍රිය නැත.",
    liveBadgeLine1: "ඔබේ ප්‍රතිඵලය, සජීවීව",
    liveBadgeLine2: "ඔබ ටයිප් කරන විට යාවත්කාලීන වේ",
  },
  calculatorSection: {
    heading: "ඔබේ ඉලක්කය සැලසුම් කරන්න",
    paragraph:
      "කෙටි පියවර හතරක්: ඔබේ ඉලක්කය, ඔබේ අයවැය, දායකත්වයක් සහ අවසන් දිනය, පසුව ද්‍රවශීලතාවය සහ අවදානම. සෑම ප්‍රතිඵලයක්ම ඔබ ඇතුළත් කරන දේ මත පදනම් වූ නිශ්චිත ගණනය කිරීමකි — ගිණුමක් හෝ බැංකු විස්තර අවශ්‍ය නැත, ඔබ සැලසුම ගිණුමකට සුරැකීමට තෝරා ගන්නේ නම් මිස කිසිවක් මෙම බ්‍රව්සරයෙන් පිටතට යන්නේ නැත.",
    workedExampleHeading: "ක්‍රියාත්මක උදාහරණයක්: රු. 1,000,000 ට ළඟා වීම",
    workedExampleParagraph:
      "මාසික වැටුප රු. 45,000 ක් සඳහා: ආරම්භක ශේෂයක් නැත, ස්ථාවර මාස අවසාන දායකත්ව, ස්ථාවර නිදර්ශනාත්මක වාර්ෂික ප්‍රතිලාභයක්. බදු, ගාස්තු සහ උද්ධමනය මෙම සරල නිදර්ශනයෙන් බැහැර කර ඇත.",
    tableCaption: "විවිධ මාසික ඉතුරුම් ප්‍රමාණ සහ නිදර්ශනාත්මක ප්‍රතිලාභ අනුපාත යටතේ රු. 1,000,000 ට ළඟා වීමට ගතවන වසර",
    tableHeaders: {
      monthlySaving: "මාසික ඉතුරුම",
      salaryShare: "වැටුපෙන් කොටස",
      at0: "0% ප්‍රතිලාභයේදී",
      at8: "නිදර්ශනාත්මක 8%",
      at10: "නිදර්ශනාත්මක 10%",
    },
    tableFootnote: "නිදර්ශනාත්මක අවස්ථා, පොරොන්දු වූ ප්‍රතිලාභ නොවේ. ඔබේම ආදායම, වියදම් සහ ඉලක්කය සඳහා ඉහත ගණක යන්ත්‍රය භාවිත කරන්න.",
    businessHeading: "ව්‍යාපාරික ඉලක්කයක් සඳහාද ඉතිරි කිරීම",
    businessParagraph:
      "එකම අයවැයෙන්-ඉලක්කයට ප්‍රවේශය වෙළඳසැල් හිමියන්ට සහ තොග, උපකරණ හෝ මුදල් සංචිතයක් සැලසුම් කරන ස්වයං රැකියා ලාභීන්ට ද ක්‍රියාත්මක වේ — ස්ථාවර වැටුපකට පමණක් නොව, ස්වාධීන හා අක්‍රමවත් ආදායමටද අදාළව.",
  },
  products: {
    filterAll: "සියල්ල",
    filterFixedDeposit: "ස්ථාවර තැන්පතු",
    filterMoneyMarket: "මුදල් වෙළඳපොළ",
    filterGrowth: "වර්ධන අරමුදල්",
    colProvider: "ආයතනය",
    colRate: "අනුපාතය",
    colBasis: "පදනම",
    colDate: "දිනය",
    heading: "තහවුරු කළ නිෂ්පාදන දළ විශ්ලේෂණය",
    paragraph:
      "සීමිත මූලාශ්‍ර දළ විශ්ලේෂණයක්, 2026 ඔක්තෝබර් 4 දින පරීක්ෂා කරන ලදී — ශ්‍රී ලංකාවේ ඉතුරුම් හා ආයෝජන වෙළඳපොළේ සම්පූර්ණ ශ්‍රේණිගත කිරීමක් නොවේ. ක්‍රියාත්මක දිනය පිටුව පරීක්ෂා කළ දිනයට වඩා වෙනස් වේ. ආයෝජනය කිරීමට පෙර සැමවිටම වත්මන් අනුපාත සහ කොන්දේසි සපයන්නා සමඟ තහවුරු කර ගන්න.",
  },
  howItWorks: {
    heading: "සැලසුම් කිරීම ක්‍රියා කරන ආකාරය",
    paragraph:
      "අයවැයේ සිට ප්‍රගතිය නිරීක්ෂණය කිරීම දක්වා පියවර හතක්. සුදුසු සැලසුම් තුනක් දක්වා පෙන්වනු ලැබේ — සෑම කෙනෙකුටම එකම ආයෝජන තුනක් කිසි විටෙකත් නොවේ, යථාර්ථවාදී නොවන දිනයක් සපුරාලීමට බලහත්කාරයෙන් අවදානම වැඩි කිරීමක් කිසි විටෙකත් සිදු නොවේ.",
    steps: [
      { title: "ඔබේ අයවැය ඇතුළත් කරන්න", detail: "ආදායම, පුනරාවර්තන වියදම් සහ දරාගත හැකි මාසික සංචිතයක්." },
      { title: "ඔබේ ඉලක්කය සකසන්න", detail: "ඉලක්ක මුදල, අවසන් දිනය, ආරම්භක ශේෂය සහ ද්‍රවශීලතා අවශ්‍යතා." },
      {
        title: "සුදුසු සැලසුම් තුනක් දක්වා සංසන්දනය කරන්න",
        detail: "ප්‍රාග්ධන සංරක්ෂණය, නම්‍යශීලී ඉතුරුම් හෝ දිගුකාලීන වර්ධනය — සුදුසුකම් ලබන සැලසුම් පමණි.",
      },
      { title: "සැලසුමක් තෝරා පරීක්ෂා කරන්න", detail: "තෝරා ගැනීමට පෙර අපේක්ෂිත නිෂ්පාදන, උපකල්පන, ගාස්තු සහ ආතති තත්ත්ව බලන්න." },
      { title: "බාගත කරන්න හෝ සුරකින්න", detail: "ඔබ තෝරාගත් නිශ්චිත සැලසුමේ දිනය සටහන් කළ PDF/CSV එකක්." },
      { title: "ප්‍රගතිය යාවත්කාලීන කරන්න", detail: "මුල් පුරෝකථනයට එරෙහිව සත්‍ය දායකත්ව නිරීක්ෂණය කරන්න." },
      { title: "ඔබේ අත්දැකීම සමාලෝචනය කරන්න", detail: "ඔබ සැලසුම්කරණය භාවිත කිරීමෙන් පසු සැබෑ සමාලෝචනයක් බෙදාගන්න." },
    ],
  },
  learning: {
    heading: "ඉගෙනුම් මාර්ගෝපදේශ",
    paragraph: "කාලයත් සමඟ නිවැරදිව පවතින ලෙස ලියන ලද මුල් ශ්‍රී ලාංකික විශේෂිත පැහැදිලි කිරීම් — සෑම වැටුප් ප්‍රමාණයක් සඳහාම ජනනය කළ තුනී පිටුවක් නොවේ.",
    minRead: "විනාඩි {n} කියවීමක්",
  },
  reviews: {
    heading: "පරිශීලක සමාලෝචන",
    noReviews: "තවම සමාලෝචන නැත.",
    noReviewsDetail:
      "LankaSave තවම දියත් කර නැත. පුරනය වූ පරිශීලකයන් සැලසුම් සැසියක් සම්පූර්ණ කළ පසු, සැබෑ සමාලෝචන මෙහි දිස්වනු ඇත — ශ්‍රේණිගත කිරීම, දිනය සහ සමාලෝචන වර්ගය සැමවිටම පෙන්වනු ලැබේ, කිසි විටෙකත් කලින් පුරවා හෝ මිලට ගත් නැත.",
  },
  footer: {
    tagline: "ශ්‍රී ලංකාව සඳහා සපයන්නාගෙන් නිරපේක්ෂ ඉතුරුම් හා ආයෝජන ඉලක්ක සැලසුම්කරණයකි. පර්යේෂණ හා නිෂ්පාදන පිරිවිතර අදියර — තවම යෙදවූ සේවාවක් නොවේ.",
    methodologyHeading: "ක්‍රමවේදය",
    methodologyItems: ["ගණනය කිරීමේ ක්‍රමය සහ උපකල්පන", "මූලාශ්‍ර සහ දත්ත නැවුම් බව ප්‍රතිපත්තිය", "නිෂ්පාදන ආවරණය සහ නිවැරදි කිරීම්"],
    planningToolsHeading: "සැලසුම් මෙවලම්",
    planningToolsBudget: "අයවැය සහ ඉලක්ක සැලසුම්කරු",
    planningToolsProducts: "තහවුරු කළ නිෂ්පාදන සංසන්දනය",
    planningToolsLearning: "ඉගෙනුම් මාර්ගෝපදේශ",
    languagesHeading: "භාෂා",
    languagesDetail: "සම්පූර්ණ ත්‍රිභාෂා අතුරුමුහුණත, ආරක්ෂණ ක්‍රියාවලි සහ වාර්තා දියත් කිරීමේ අවශ්‍යතාවයක් ලෙස ක්‍රියාත්මක වෙමින් පවතී.",
    legal1:
      "LankaSave යනු පර්යේෂණ හා නිෂ්පාදන-සැලසුම් පිරිවිතරයකි, බලපත්‍රලාභී මූල්‍ය උපදේශකයෙකු හෝ යෙදවූ සජීවී දත්ත සේවාවක් නොවේ. ප්‍රකාශිත නිෂ්පාදන අගයන් දින සටහන් කළ දත්ත සාම්පල වේ — ආයෝජනය කිරීමට පෙර සැමවිටම වත්මන් අනුපාත සහ කොන්දේසි සපයන්නා සමඟ තහවුරු කර ගන්න.",
    legal2: "© {year} LankaSave. ක්‍රියාත්මක වෙළඳ නාමයකි; වසම්, සමාගම් නාම සහ වෙළඳ ලකුණු පරීක්ෂා කිරීම් තවම සම්පූර්ණ නොවේ.",
  },
  wizard: {
    validation: {
      required: "{label} ඇතුළත් කරන්න.",
      mustBeNumber: "{label} අංකයක් විය යුතුය.",
      mustBeAtLeast: "{label} අවම වශයෙන් {min} විය යුතුය.",
      mustBeAtMost: "{label} උපරිම වශයෙන් {max} විය යුතුය.",
      labels: {
        targetAmount: "ඔබේ ඉලක්ක මුදල",
        startingBalance: "ආරම්භක ශේෂය",
        monthlyIncome: "ඔබේ මාසික ආදායම",
        monthlyExpenses: "ඔබේ මාසික වියදම්",
        monthlyDebt: "ඔබේ මාසික ණය ගෙවීම්",
        monthlyBuffer: "මාසික සංචිතය",
        months: "මාස වලින් අවසන් දිනය",
        monthlyContribution: "මාසික දායකත්වය",
        annualReturnPct: "උපකල්පිත වාර්ෂික ප්‍රතිලාභය",
      },
    },
    stepLabels: ["ඉලක්කය", "අයවැය", "දායකත්වය", "සමාලෝචනය"],
    saveTitle: "මෙම බ්‍රව්සරයේ මගේ ප්‍රගතිය සුරකින්න",
    saveDescription: "මෙම උපකරණයේ පමණක් රැඳේ — කිසිවක් කොතැනකටවත් නොයවනු ලැබේ. බෙදාගත් හෝ පොදු පරිගණකයක මෙය සක්‍රිය නොකරන්න.",
    clearDraft: "සුරකින ලද කටු පිටපත හිස් කරන්න",
    restoredNotice: "මෙම බ්‍රව්සරයෙන් ඔබේ සුරකින ලද කටු පිටපත නැවත ආරම්භ විය.",
    dismiss: "ඉවත් කරන්න",
    fixErrors: "දිගටම කරගෙන යාමට පෙර පහත දෑ නිවැරදි කරන්න:",
    back: "ආපසු",
    next: "ඊළඟට",
    startOver: "නැවත ආරම්භ කරන්න",
    step0: {
      targetLabel: "ඉලක්ක මුදල",
      targetHelp: "ඔබට LKR වලින් ඉතිරි කර තිබීමට අවශ්‍ය ප්‍රමාණය.",
      startingLabel: "ආරම්භක ශේෂය",
      startingHelp: "තිබේ නම්, මෙම ඉලක්කය සඳහා දැනටමත් වෙන් කර ඇති මුදල.",
    },
    step1: {
      incomeLabel: "මාසික ආදායම",
      incomeHelp: "ශුද්ධ (අතට ලැබෙන) ආදායම, දළ වැටුප නොවේ.",
      expensesLabel: "මාසික අත්‍යවශ්‍ය වියදම්",
      expensesHelp: "කුලී, ආහාර, උපයෝගිතා, ප්‍රවාහනය සහ අනෙකුත් පුනරාවර්තන වියදම්.",
      debtLabel: "මාසික ණය ගෙවීම්",
      debtHelp: "ණය හෝ ණයපත් වාරිකයන්. නැත්නම් හිස්ව තබන්න.",
      bufferLabel: "මාසික සංචිතය",
      bufferHelp: "ඉතිරි කිරීමට පෙර වෙන් නොකළ ආරක්ෂිත ප්‍රමාණයක්.",
      affordablePlaceholder: "ආදායම සහ වියදම් පුරවූ පසු දරාගත හැකි මාසික දායකත්වය මෙහි දිස්වේ.",
      affordableNegative: "ඔබේ වියදම්, ණය සහ සංචිතය ඔබේ ආදායම මසකට {amount} කින් ඉක්මවයි. දායකත්වයක් සඳහා කැපවීමට පෙර ඔබේ අයවැය සකස් කිරීම ගැන සලකා බලන්න.",
      affordablePositive: "දරාගත හැකි මාසික දායකත්වය: {amount}. ඔබට මෙය භාවිත කළ හැකිය, හෝ ඊළඟ පියවරේදී ඔබේම එකක් සකස් කළ හැකිය.",
    },
    step2: {
      deadlineLabel: "අවසන් දිනය",
      deadlineHelp: "අද සිට {years}.",
      yearsLabel: "අවුරුදු",
      monthsLabel: "මාස",
      presetsLabel: "ඉක්මන් තේරීම්",
      presetYears: "අවු. {n}",
      presetMonths: "මාස {n}",
      contributionLabel: "මාසික දායකත්වය",
      contributionHelpDefault: "ඔබ සෑම මසකම ඉතිරි කිරීමට සැලසුම් කරන ප්‍රමාණය.",
      contributionHelpWarn: "මෙය පෙර පියවරේ ඔබේ දරාගත හැකි දායකත්වයට වඩා වැඩිය.",
      returnLabel: "උපකල්පිත වාර්ෂික ප්‍රතිලාභය",
      returnHelp: "නිදර්ශනාත්මකයි, පොරොන්දු වූ ප්‍රතිලාභයක් නොවේ. සංසන්දනය කිරීමට 0%, 8% හෝ 10% උත්සාහ කරන්න.",
    },
    step3: {
      liquidityLegend: "ද්‍රවශීලතා අවශ්‍යතාව",
      liquidityHelp: "ඔබට මෙම මුදලට ප්‍රවේශ විය යුත්තේ කොපමණ ඉක්මනින්ද?",
      liquidityAnytime: "ඕනෑම වේලාවක",
      liquiditySome: "යම් නම්‍යශීලී බවක්",
      liquidityLocked: "අගුළු දැමිය හැක",
      lossLegend: "අලාභ ඉවසීම",
      lossHelp: "මෙම ශේෂය තාවකාලිකව අගය වැටීමක් ඔබට පිළිගත හැකිද?",
      lossNo: "නැත — ප්‍රාග්ධන ස්ථාවරත්වය වඩාත්ම වැදගත්",
      lossYes: "ඔව් — මට තාවකාලික පහත වැටීම් පිළිගත හැක",
    },
    livePreview: {
      badge: "සජීවී පෙරදසුන",
      placeholder: "ඔබේ ඉලක්ක මුදල ඇතුළත් කරන්න — පෝරමය සම්පූර්ණ කිරීමට පෙර, ඔබේ ප්‍රතිඵලය මෙහි ක්ෂණිකව දිස්වේ.",
      requiredOnlyLead: "{years} තුළ ඔබේ ඉලක්කයට ළඟා වීමට, ඉතිරි කරන්න",
      perMonth: "/මසකට",
      requiredOnlyNote: "සැබවින්ම දරාගත හැකි දේ සහ ඔබේ සම්පූර්ණ පුරෝකථිත ශේෂය බැලීමට ඔබේ ආදායම සහ වියදම් එක් කරන්න.",
      projectedBalance: "පුරෝකථිත ශේෂය",
      onTrackReached: "නිවැරදි මාර්ගයේ — {time} තුළ ළඟා විය",
      onTrackDeadline: "ඔබේ අවසන් දිනය සඳහා නිවැරදි මාර්ගයේ",
      shortBy: "{amount} කින් අඩුයි",
      monthlyContribution: "මාසික දායකත්වය",
      totalContributed: "ඔබ මුළුමනින් දායක වේ",
      modeledGrowth: "ආදර්ශිත වර්ධනය",
      needInstead: "ඒ වෙනුවට ඔබට අවශ්‍ය වනුයේ",
      usingAffordableNote: "පෙරදසුනක් ලෙස ඔබේ දරාගත හැකි දායකත්වය භාවිත කරමින් — පියවර 3 හිදී ඔබේම ප්‍රමාණය සකසන්න.",
      hypotheticalNote: "නිදර්ශනාත්මක වාර්ෂික ප්‍රතිලාභය {rate}%. නිදර්ශනාත්මකයි, පොරොන්දු වූ ප්‍රතිඵලයක් නොවේ.",
    },
    exportSection: {
      heading: "ඔබේ සැලසුම බාගත කරන්න හෝ සුරකින්න",
      description: "මෙම නිශ්චිත සැලසුමේ දින සටහන් කළ රූපයක් — ඔබේ ආදාන, ප්‍රතිඵල සහ ගැලපෙන නිෂ්පාදන. කිසිවක් කොතැනකටවත් නොයවනු ලැබේ; ගොනු දෙකම ඔබේ බ්‍රව්සරයේ ජනනය වේ.",
      downloadCsv: "CSV බාගත කරන්න",
      savePdf: "PDF ලෙස සුරකින්න",
      printTitle: "LankaSave — ඔබේ ඉතුරුම් සැලසුම",
      printGenerated: "{date} දින ජනනය කරන ලදී",
      printInputsHeading: "ඔබේ ආදාන",
      printResultsHeading: "ඔබේ ප්‍රතිඵල",
      printPlansHeading: "සුදුසු සැලසුම් වර්ග",
      printDisclaimer:
        "නිදර්ශනාත්මක, නිශ්චිත ගණනයකි — පොරොන්දු වූ ප්‍රතිලාභයක් නොවේ. බදු, ගාස්තු සහ උද්ධමනය බැහැර කර ඇත. තහවුරු කළ නිෂ්පාදන අනුපාත දින සටහන් කළ දත්ත සාම්පල වේ — ආයෝජනය කිරීමට පෙර සැමවිටම වත්මන් අනුපාත සපයන්නා සමඟ තහවුරු කර ගන්න. LankaSave යනු බලපත්‍රලාභී මූල්‍ය උපදේශකයෙකු නොව, පර්යේෂණ හා නිෂ්පාදන-සැලසුම් පිරිවිතරයකි.",
    },
    chart: {
      title: "කාලයත් සමඟ ඔබේ ශේෂය",
      legendContributions: "ඔබේ දායකත්වය",
      legendProjected: "පුරෝකථිත ශේෂය",
      legendGrowth: "ආදර්ශිත වර්ධනය",
      target: "ඉලක්කය {amount}",
      reachedIn: "{time} තුළ ළඟා වේ",
      today: "අද",
      yearTick: "වසර {n}",
      monthTick: "මාසය {n}",
      readoutTime: "මාසය {month} · {time}",
      hint: "ඕනෑම මාසයක් බැලීමට ප්‍රස්තාරය මත තට්ටු කරන්න හෝ ඇදගෙන යන්න, නැතහොත් එය තෝරා ඊතල යතුරු භාවිත කරන්න.",
      showTable: "වගුවක් ලෙස පෙන්වන්න",
      hideTable: "වගුව සඟවන්න",
      tableTime: "කාලය",
      tableContributed: "ඔබේ දායකත්වය",
      tableProjected: "පුරෝකථිත ශේෂය",
      tableGrowth: "ආදර්ශිත වර්ධනය",
      summary: "මසකට {monthly} බැගින් ඉතිරි කළහොත්, {time} කට පසු ඔබේ පුරෝකථිත ශේෂය {balance} වේ: ඉන් {contributed} ඔබෙන් වන අතර {growth} ආදර්ශිත වර්ධනයයි.",
      summaryReached: "{target} ඉලක්කයට {reached} තුළ ළඟා වේ.",
      summaryShort: "එය {target} ඉලක්කයට වඩා {amount} කින් අඩුයි.",
    },
  },
  planMatches: {
    intro: "සුදුසු සැලසුම් වර්ග තුනෙන් කුමක් ගැලපේදැයි බැලීමට ඉහත ද්‍රවශීලතා සහ අලාභ ඉවසීම් ප්‍රශ්නවලට පිළිතුරු දෙන්න.",
    introEmpty: "ඔබේ පිළිතුරුවලට ගැලපෙන සැලසුම් වර්ගයක් නැත. ඉහත ඔබේ ද්‍රවශීලතාව හෝ අලාභ ඉවසීම් තේරීම සකස් කිරීම ගැන සලකා බලන්න.",
    noMatch: "සුදුසු සෑම සැලසුමක් තුළම අනුපාතය අනුව ශ්‍රේණිගත කළ අපේක්ෂිත නිෂ්පාදන — ඉහත තහවුරු කළ නිෂ්පාදන මත ප්‍රදර්ශන පෙරහනකි, පුද්ගලික ආයෝජන උපදෙස් නොවේ.",
    heading: "මෙම මුදල ලබා ගන්නේ කෙසේද",
    matches: "ගැලපේ",
    notShown: "පෙන්වා නැත",
    bestRate: "හොඳම අනුපාතය",
    capitalPreservation: {
      name: "ප්‍රාග්ධන සංරක්ෂණය",
      purpose: "අලාභ සඳහා සාපේක්ෂව සීමිත ඉවසීමක් සහිත නිශ්චිත ඉලක්කයක්.",
      limitation: "උද්ධමනය, අලුත් කිරීමේ අනුපාත සහ කල් ඉකුත් වීමට පෙර ඉවත් වීමේ කොන්දේසි ප්‍රතිඵලයට බලපායි — මෙම ලේබලය අලාභ-රහිත සහතිකයක් නොවේ.",
      reasonYes: "ඔබ තාවකාලික පහත වැටීම් පිළිගත හැකි බව ඔබ සඳහන් කළ බැවින්, ඒ වෙනුවට වර්ධනය-කේන්ද්‍ර විකල්ප පෙන්වනු ලැබේ.",
      reasonDefault: "ප්‍රාග්ධන ස්ථාවරත්වය සඳහා වූ මනාපයකට ගැලපේ.",
    },
    flexibleSavings: {
      name: "නම්‍යශීලී ඉතුරුම්",
      purpose: "මුදලට ප්‍රවේශ වීමේ ශක්තිමත් අවශ්‍යතාවයක් සහිත නිතිපතා දායකත්ව.",
      limitation: "අරමුදල් ප්‍රතිලාභ සහ ණය/ද්‍රවශීලතා අවදානම බැංකු තැන්පතුවලට වඩා වෙනස් වේ.",
      reasonLocked: "ඔබට මුදල් අගුළු දැමිය හැකි බව ඔබ සඳහන් කළ බැවින්, පහසු ප්‍රවේශය ප්‍රමුඛතාවයක් අඩුය.",
      reasonDefault: "මෙම මුදලට පහසු ප්‍රවේශයක් සඳහා වූ අවශ්‍යතාවයකට ගැලපේ.",
    },
    longTermGrowth: {
      name: "දිගුකාලීන වර්ධනය",
      purpose: "දිගු ඉලක්කයක් සහ අලාභ දරාගැනීමේ හැකියාව.",
      limitation: "ප්‍රාග්ධනය පහත වැටිය හැකි අතර ඉලක්ක දිනය ද වෙනස් විය හැක.",
      reasonNotYes: "ඔබට අගය තාවකාලිකව පහත වැටීම් පිළිගත හැකි විටදී පමණක් පෙන්වනු ලැබේ.",
      reasonShort: "සාමාන්‍යයෙන් වසර 3කට හෝ වැඩි ඉලක්කවලට ගැලපේ — ඔබේ අවසන් දිනය කෙටිය.",
      reasonDefault: "දිගු කාල සීමාවකට සහ චංචලත්වය පිළිගැනීමේ කැමැත්තකට ගැලපේ.",
    },
  },
};

const ta: Dictionary = {
  skipToContent: "உள்ளடக்கத்திற்குச் செல்",
  account: taAccount,
  duration: {
    year: "{n} ஆண்டு",
    years: "{n} ஆண்டுகள்",
    month: "{n} மாதம்",
    months: "{n} மாதங்கள்",
    yearsMonths: "{y} ஆண்டு {m} மாதம்",
  },
  nav: {
    howItWorks: "இது எவ்வாறு செயல்படுகிறது",
    products: "சரிபார்க்கப்பட்ட தயாரிப்புகள்",
    learning: "கற்றல்",
    reviews: "மதிப்புரைகள்",
    methodology: "முறைமை",
  },
  header: {
    accountsComingSoon: "கணக்குகள் விரைவில்",
    planMyGoal: "என் இலக்கைத் திட்டமிடுங்கள்",
    openMenu: "மெனுவைத் திற",
    closeMenu: "மெனுவை மூடு",
    mobileLanguageLine: "සිංහල · English · தமிழ்",
    mobileAccountsLine: "கணக்குகள், உள்நுழைவு மற்றும் சேமிக்கப்பட்ட திட்டங்கள் விரைவில் வருகின்றன.",
    languageSwitcherLabel: "மொழி",
    themeToggleLabel: "வண்ண தீமை மாற்று",
    themeLight: "ஒளி",
    themeDark: "இருள்",
    backToTop: "மேலே செல்",
  },
  hero: {
    eyebrow: "இலங்கையின் சேமிப்பு இலக்கு திட்டமிடுபவர்",
    trustNoSignup: "பதிவு தேவையில்லை",
    trustNoBankDetails: "வங்கி விவரங்கள் தேவையில்லை",
    heading: "எவ்வளவு சேமிக்க வேண்டும், எப்போது உங்கள் இலக்கை அடைவீர்கள் என்பதை அறியுங்கள்.",
    paragraph:
      "உங்கள் வருமானம் மற்றும் செலவுகளை உள்ளிட்டு, ஒரு இலக்கை அமைத்து, ஏற்கக்கூடிய மாதாந்திர பங்களிப்பைப் பாருங்கள் — ஒப்பிடக்கூடிய சரிபார்க்கப்பட்ட, தேதியிடப்பட்ட இலங்கை சேமிப்பு மற்றும் வைப்பு விருப்பங்களுடன். வங்கி நற்சான்றிதழ்கள் தேவையில்லை, அடையாள அட்டை எண் தேவையில்லை, கடப்பாடு இல்லை.",
    ctaPrimary: "என் இலக்கைத் திட்டமிடுங்கள்",
    ctaSecondary: "இது எவ்வாறு செயல்படுகிறது எனப் பார்க்கவும்",
    disclaimer: "ஆராய்ச்சி மற்றும் தயாரிப்பு விவரக்குறிப்பு கட்டம். காட்டப்படும் கணக்கீடுகள் விளக்கமானவை மட்டுமே; நேரடி தயாரிப்பு தரவு மற்றும் கணக்குகள் இன்னும் செயலில் இல்லை.",
    liveBadgeLine1: "உங்கள் முடிவு, நேரலையில்",
    liveBadgeLine2: "நீங்கள் தட்டச்சு செய்யும்போது புதுப்பிக்கப்படும்",
  },
  calculatorSection: {
    heading: "உங்கள் இலக்கைத் திட்டமிடுங்கள்",
    paragraph:
      "நான்கு குறுகிய படிகள்: உங்கள் இலக்கு, உங்கள் பட்ஜெட், ஒரு பங்களிப்பு மற்றும் காலக்கெடு, பின்னர் திரவத்தன்மை மற்றும் இடர். ஒவ்வொரு முடிவும் நீங்கள் உள்ளிடுவதை அடிப்படையாகக் கொண்ட உறுதியான கணக்கீடு — கணக்கோ வங்கி விவரங்களோ தேவையில்லை; திட்டத்தைக் கணக்கில் சேமிக்க நீங்கள் தேர்வு செய்தால் மட்டுமே எதுவும் இந்த உலாவியை விட்டு வெளியேறும்.",
    workedExampleHeading: "ஒரு செயல்முறை உதாரணம்: ரூ. 1,000,000 ஐ அடைதல்",
    workedExampleParagraph:
      "மாதாந்திர ரூ. 45,000 சம்பளத்திற்கு: தொடக்க இருப்பு இல்லை, நிலையான மாத இறுதி பங்களிப்புகள், நிலையான கற்பனையான வருடாந்திர வருவாய். வரி, கட்டணங்கள் மற்றும் பணவீக்கம் இந்த எளிய விளக்கத்திலிருந்து விலக்கப்பட்டுள்ளன.",
    tableCaption: "வெவ்வேறு மாதாந்திர சேமிப்புத் தொகைகள் மற்றும் கற்பனையான வருவாய் விகிதங்களில் ரூ. 1,000,000 ஐ அடைய ஆகும் ஆண்டுகள்",
    tableHeaders: {
      monthlySaving: "மாதாந்திர சேமிப்பு",
      salaryShare: "சம்பள பங்கு",
      at0: "0% வருவாயில்",
      at8: "கற்பனையான 8%",
      at10: "கற்பனையான 10%",
    },
    tableFootnote: "கற்பனையான சூழல்கள், உறுதியளிக்கப்பட்ட வருவாய் அல்ல. உங்கள் சொந்த வருமானம், செலவுகள் மற்றும் இலக்கிற்கு மேலே உள்ள கால்குலேட்டரைப் பயன்படுத்தவும்.",
    businessHeading: "வணிக இலக்கிற்காகவும் சேமித்தல்",
    businessParagraph:
      "கடை உரிமையாளர்கள் மற்றும் சரக்கு, உபகரணங்கள் அல்லது பண இருப்பைத் திட்டமிடும் சுயதொழில் செய்பவர்களுக்கும் — நிலையான சம்பளத்திற்கு மட்டுமல்லாமல் ஃப்ரீலான்ஸ் மற்றும் முறையற்ற வருமானத்திற்கும் — இதே பட்ஜெட்-முதல்-இலக்கு அணுகுமுறை செயல்படும்.",
  },
  products: {
    filterAll: "அனைத்தும்",
    filterFixedDeposit: "நிலையான வைப்புகள்",
    filterMoneyMarket: "பணச் சந்தை",
    filterGrowth: "வளர்ச்சி நிதிகள்",
    colProvider: "வழங்குநர்",
    colRate: "விகிதம்",
    colBasis: "அடிப்படை",
    colDate: "தேதி",
    heading: "சரிபார்க்கப்பட்ட தயாரிப்பு தோற்றம்",
    paragraph:
      "ஒரு வரையறுக்கப்பட்ட மூல தோற்றம், 2026 அக்டோபர் 4 அன்று சரிபார்க்கப்பட்டது — இலங்கையின் சேமிப்பு மற்றும் முதலீட்டுச் சந்தையின் முழுமையான தரவரிசை அல்ல. நடைமுறைப்படுத்தப்பட்ட தேதி பக்கம் சரிபார்க்கப்பட்ட தேதியிலிருந்து வேறுபட்டது. முதலீடு செய்வதற்கு முன் எப்போதும் வழங்குநரிடம் தற்போதைய விகிதங்கள் மற்றும் நிபந்தனைகளை உறுதிப்படுத்திக் கொள்ளவும்.",
  },
  howItWorks: {
    heading: "திட்டமிடல் எவ்வாறு செயல்படுகிறது",
    paragraph:
      "பட்ஜெட்டிலிருந்து கண்காணிக்கப்பட்ட முன்னேற்றம் வரை ஏழு படிகள். மூன்று பொருத்தமான திட்டங்கள் வரை காட்டப்படும் — ஒவ்வொருவருக்கும் ஒரே மூன்று முதலீடுகள் ஒருபோதும் இல்லை, யதார்த்தமற்ற தேதியை அடைய கட்டாய இடர் அதிகரிப்பு ஒருபோதும் இல்லை.",
    steps: [
      { title: "உங்கள் பட்ஜெட்டை உள்ளிடவும்", detail: "வருமானம், தொடர் செலவுகள் மற்றும் ஏற்கக்கூடிய மாதாந்திர இருப்பு." },
      { title: "உங்கள் இலக்கை அமைக்கவும்", detail: "இலக்குத் தொகை, காலக்கெடு, தொடக்க இருப்பு மற்றும் திரவத்தன்மை தேவைகள்." },
      {
        title: "மூன்று பொருத்தமான திட்டங்கள் வரை ஒப்பிடவும்",
        detail: "மூலதனப் பாதுகாப்பு, நெகிழ்வான சேமிப்பு அல்லது நீண்டகால வளர்ச்சி — தகுதி பெறும் திட்டங்கள் மட்டுமே.",
      },
      { title: "ஒரு திட்டத்தைத் தேர்ந்து பரிசோதிக்கவும்", detail: "தேர்வு செய்வதற்கு முன் வேட்பு தயாரிப்புகள், அனுமானங்கள், கட்டணங்கள் மற்றும் அழுத்த சூழல்களைப் பார்க்கவும்." },
      { title: "பதிவிறக்கவும் அல்லது சேமிக்கவும்", detail: "நீங்கள் தேர்ந்தெடுத்த திட்டத்தின் தேதியிடப்பட்ட PDF/CSV." },
      { title: "முன்னேற்றத்தைப் புதுப்பிக்கவும்", detail: "அசல் முன்னறிவிப்புக்கு எதிராக உண்மையான பங்களிப்புகளைக் கண்காணிக்கவும்." },
      { title: "உங்கள் அனுபவத்தை மதிப்பாய்வு செய்யவும்", detail: "திட்டமிடலைப் பயன்படுத்திய பின் உண்மையான மதிப்புரையைப் பகிரவும்." },
    ],
  },
  learning: {
    heading: "கற்றல் வழிகாட்டிகள்",
    paragraph: "காலப்போக்கில் துல்லியமாக இருக்கும் வகையில் எழுதப்பட்ட அசல், இலங்கை-சார்ந்த விளக்கங்கள் — ஒவ்வொரு சம்பளத் தொகைக்கும் உருவாக்கப்பட்ட மெல்லிய பக்கம் அல்ல.",
    minRead: "{n} நிமிட வாசிப்பு",
  },
  reviews: {
    heading: "பயனர் மதிப்புரைகள்",
    noReviews: "இன்னும் மதிப்புரைகள் இல்லை.",
    noReviewsDetail:
      "LankaSave இன்னும் தொடங்கவில்லை. உள்நுழைந்த பயனர்கள் ஒரு திட்டமிடல் அமர்வை முடித்த பிறகு, உண்மையான மதிப்புரைகள் இங்கே தோன்றும் — மதிப்பீடு, தேதி மற்றும் மதிப்புரை வகை எப்போதும் காட்டப்படும், முன்கூட்டியே நிரப்பப்படவோ வாங்கப்படவோ மாட்டாது.",
  },
  footer: {
    tagline: "இலங்கைக்கான வழங்குநர்-நடுநிலையான சேமிப்பு மற்றும் முதலீட்டு இலக்குத் திட்டமிடல். ஆராய்ச்சி மற்றும் தயாரிப்பு விவரக்குறிப்பு கட்டம் — இன்னும் பயன்பாட்டில் உள்ள சேவை அல்ல.",
    methodologyHeading: "முறைமை",
    methodologyItems: ["கணக்கீட்டு முறை மற்றும் அனுமானங்கள்", "மூல மற்றும் தரவு புதுமை கொள்கை", "தயாரிப்பு உள்ளடக்கம் மற்றும் திருத்தங்கள்"],
    planningToolsHeading: "திட்டமிடல் கருவிகள்",
    planningToolsBudget: "பட்ஜெட் மற்றும் இலக்குத் திட்டமிடுபவர்",
    planningToolsProducts: "சரிபார்க்கப்பட்ட தயாரிப்பு ஒப்பீடு",
    planningToolsLearning: "கற்றல் வழிகாட்டிகள்",
    languagesHeading: "மொழிகள்",
    languagesDetail: "முழுமையான முத்தமிழ் இடைமுகம், பாதுகாப்பு செயல்முறைகள் மற்றும் அறிக்கைகள் தொடக்க தேவையாக முன்னேறி வருகின்றன.",
    legal1:
      "LankaSave ஒரு ஆராய்ச்சி மற்றும் தயாரிப்பு-வடிவமைப்பு விவரக்குறிப்பு, உரிமம் பெற்ற நிதி ஆலோசகர் அல்லது பயன்பாட்டில் உள்ள நேரடி தரவு சேவை அல்ல. வெளியிடப்பட்ட தயாரிப்பு புள்ளிவிவரங்கள் தேதியிடப்பட்ட தரவு எடுத்துக்காட்டுகள் — முதலீடு செய்வதற்கு முன் எப்போதும் வழங்குநரிடம் தற்போதைய விகிதங்கள் மற்றும் நிபந்தனைகளை உறுதிப்படுத்திக் கொள்ளவும்.",
    legal2: "© {year} LankaSave. செயல்பாட்டு பிராண்ட் பெயர்; டொமைன், நிறுவனப் பெயர் மற்றும் வர்த்தக முத்திரை சரிபார்ப்புகள் இன்னும் முடிவடையவில்லை.",
  },
  wizard: {
    validation: {
      required: "{label} உள்ளிடவும்.",
      mustBeNumber: "{label} ஒரு எண்ணாக இருக்க வேண்டும்.",
      mustBeAtLeast: "{label} குறைந்தது {min} ஆக இருக்க வேண்டும்.",
      mustBeAtMost: "{label} அதிகபட்சம் {max} ஆக இருக்க வேண்டும்.",
      labels: {
        targetAmount: "உங்கள் இலக்குத் தொகை",
        startingBalance: "தொடக்க இருப்பு",
        monthlyIncome: "உங்கள் மாதாந்திர வருமானம்",
        monthlyExpenses: "உங்கள் மாதாந்திர செலவுகள்",
        monthlyDebt: "உங்கள் மாதாந்திர கடன் திருப்பிச் செலுத்துதல்",
        monthlyBuffer: "மாதாந்திர இருப்பு",
        months: "மாதங்களில் காலக்கெடு",
        monthlyContribution: "மாதாந்திர பங்களிப்பு",
        annualReturnPct: "கருதப்படும் வருடாந்திர வருவாய்",
      },
    },
    stepLabels: ["இலக்கு", "பட்ஜெட்", "பங்களிப்பு", "மதிப்பாய்வு"],
    saveTitle: "இந்த உலாவியில் என் முன்னேற்றத்தைச் சேமிக்கவும்",
    saveDescription: "இந்த சாதனத்தில் மட்டுமே இருக்கும் — எதுவும் எங்கும் அனுப்பப்படாது. பகிரப்பட்ட அல்லது பொது கணினியில் இதை இயக்க வேண்டாம்.",
    clearDraft: "சேமிக்கப்பட்ட வரைவை அழிக்கவும்",
    restoredNotice: "இந்த உலாவியிலிருந்து உங்கள் சேமிக்கப்பட்ட வரைவு மீண்டும் தொடங்கப்பட்டது.",
    dismiss: "நிராகரி",
    fixErrors: "தொடர்வதற்கு முன் பின்வருவனவற்றை சரிசெய்யவும்:",
    back: "பின்",
    next: "அடுத்து",
    startOver: "மீண்டும் தொடங்கு",
    step0: {
      targetLabel: "இலக்குத் தொகை",
      targetHelp: "நீங்கள் LKR இல் சேமித்து வைத்திருக்க விரும்பும் தொகை.",
      startingLabel: "தொடக்க இருப்பு",
      startingHelp: "இருந்தால், இந்த இலக்கிற்காக ஏற்கனவே ஒதுக்கப்பட்ட பணம்.",
    },
    step1: {
      incomeLabel: "மாதாந்திர வருமானம்",
      incomeHelp: "நிகர (கையில் கிடைக்கும்) வருமானம், மொத்த சம்பளம் அல்ல.",
      expensesLabel: "மாதாந்திர அத்தியாவசிய செலவுகள்",
      expensesHelp: "வாடகை, உணவு, பயன்பாடுகள், போக்குவரத்து மற்றும் பிற தொடர் செலவுகள்.",
      debtLabel: "மாதாந்திர கடன் திருப்பிச் செலுத்துதல்",
      debtHelp: "கடன் அல்லது கடன் தவணைகள். இல்லையெனில் காலியாக விடவும்.",
      bufferLabel: "மாதாந்திர இருப்பு",
      bufferHelp: "சேமிப்பதற்கு முன் ஒதுக்கப்படாமல் விடப்படும் பாதுகாப்பு வரம்பு.",
      affordablePlaceholder: "வருமானம் மற்றும் செலவுகள் நிரப்பப்பட்டவுடன் ஏற்கக்கூடிய மாதாந்திர பங்களிப்பு இங்கே தோன்றும்.",
      affordableNegative: "உங்கள் செலவுகள், கடன் மற்றும் இருப்பு உங்கள் வருமானத்தை மாதத்திற்கு {amount} ஆல் மீறுகிறது. சேமிப்பு பங்களிப்புக்கு உறுதியளிக்கும் முன் உங்கள் பட்ஜெட்டை சரிசெய்வதைக் கருத்தில் கொள்ளுங்கள்.",
      affordablePositive: "ஏற்கக்கூடிய மாதாந்திர பங்களிப்பு: {amount}. நீங்கள் இதைப் பயன்படுத்தலாம், அல்லது அடுத்த படியில் உங்கள் சொந்தத்தை அமைக்கலாம்.",
    },
    step2: {
      deadlineLabel: "காலக்கெடு",
      deadlineHelp: "இன்று முதல் {years}.",
      yearsLabel: "ஆண்டுகள்",
      monthsLabel: "மாதங்கள்",
      presetsLabel: "விரைவுத் தேர்வுகள்",
      presetYears: "{n} ஆண்டு",
      presetMonths: "{n} மாதம்",
      contributionLabel: "மாதாந்திர பங்களிப்பு",
      contributionHelpDefault: "நீங்கள் ஒவ்வொரு மாதமும் சேமிக்க திட்டமிடும் தொகை.",
      contributionHelpWarn: "இது முந்தைய படியில் உங்கள் ஏற்கக்கூடிய பங்களிப்பை விட அதிகமானது.",
      returnLabel: "கருதப்படும் வருடாந்திர வருவாய்",
      returnHelp: "கற்பனையானது, உறுதியளிக்கப்பட்ட வருவாய் அல்ல. ஒப்பிட 0%, 8% அல்லது 10% முயற்சிக்கவும்.",
    },
    step3: {
      liquidityLegend: "திரவத்தன்மை தேவை",
      liquidityHelp: "இந்தப் பணத்தை நீங்கள் எவ்வளவு விரைவில் அணுக வேண்டியிருக்கலாம்?",
      liquidityAnytime: "எப்போது வேண்டுமானாலும்",
      liquiditySome: "சில நெகிழ்வுத்தன்மை",
      liquidityLocked: "பூட்டி வைக்கலாம்",
      lossLegend: "இழப்பு சகிப்புத்தன்மை",
      lossHelp: "இந்த இருப்பு தற்காலிகமாக மதிப்பு குறைவதை நீங்கள் ஏற்றுக்கொள்ள முடியுமா?",
      lossNo: "இல்லை — மூலதன நிலைத்தன்மை மிக முக்கியமானது",
      lossYes: "ஆம் — தற்காலிக வீழ்ச்சிகளை என்னால் ஏற்றுக்கொள்ள முடியும்",
    },
    livePreview: {
      badge: "நேரலை முன்னோட்டம்",
      placeholder: "உங்கள் இலக்குத் தொகையை உள்ளிடவும் — படிவத்தை முதலில் முடிக்க வேண்டிய அவசியமின்றி, உங்கள் முடிவு இங்கே உடனடியாகத் தோன்றும்.",
      requiredOnlyLead: "{years} இல் உங்கள் இலக்கை அடைய, சேமிக்கவும்",
      perMonth: "/மாதம்",
      requiredOnlyNote: "உண்மையில் ஏற்கக்கூடியதையும், உங்கள் முழு கணிக்கப்பட்ட இருப்பையும் பார்க்க உங்கள் வருமானம் மற்றும் செலவுகளைச் சேர்க்கவும்.",
      projectedBalance: "கணிக்கப்பட்ட இருப்பு",
      onTrackReached: "சரியான பாதையில் — {time} இல் அடையப்பட்டது",
      onTrackDeadline: "உங்கள் காலக்கெடுவிற்கு சரியான பாதையில்",
      shortBy: "{amount} குறைவு",
      monthlyContribution: "மாதாந்திர பங்களிப்பு",
      totalContributed: "நீங்கள் மொத்தமாக பங்களிக்கிறீர்கள்",
      modeledGrowth: "மாதிரி வளர்ச்சி",
      needInstead: "அதற்கு பதிலாக உங்களுக்குத் தேவை",
      usingAffordableNote: "முன்னோட்டமாக உங்கள் ஏற்கக்கூடிய பங்களிப்பைப் பயன்படுத்துகிறது — படி 3 இல் உங்கள் சொந்த தொகையை அமைக்கவும்.",
      hypotheticalNote: "கற்பனையான {rate}% வருடாந்திர வருவாய். விளக்கமானது, உறுதியளிக்கப்பட்ட முடிவு அல்ல.",
    },
    exportSection: {
      heading: "உங்கள் திட்டத்தைப் பதிவிறக்கவும் அல்லது சேமிக்கவும்",
      description: "இந்த சரியான திட்டத்தின் தேதியிடப்பட்ட நகல் — உங்கள் உள்ளீடுகள், முடிவுகள் மற்றும் பொருத்தமான தயாரிப்புகள். எதுவும் எங்கும் அனுப்பப்படாது; இரண்டு கோப்புகளும் உங்கள் உலாவியில் உருவாக்கப்படுகின்றன.",
      downloadCsv: "CSV பதிவிறக்கவும்",
      savePdf: "PDF ஆக சேமிக்கவும்",
      printTitle: "LankaSave — உங்கள் சேமிப்புத் திட்டம்",
      printGenerated: "{date} அன்று உருவாக்கப்பட்டது",
      printInputsHeading: "உங்கள் உள்ளீடுகள்",
      printResultsHeading: "உங்கள் முடிவுகள்",
      printPlansHeading: "பொருத்தமான திட்ட வகைகள்",
      printDisclaimer:
        "விளக்கமான, உறுதியான கணக்கீடு — உறுதியளிக்கப்பட்ட வருவாய் அல்ல. வரி, கட்டணங்கள் மற்றும் பணவீக்கம் விலக்கப்பட்டுள்ளன. சரிபார்க்கப்பட்ட தயாரிப்பு விகிதங்கள் தேதியிடப்பட்ட தரவு எடுத்துக்காட்டுகள் — முதலீடு செய்வதற்கு முன் எப்போதும் வழங்குநரிடம் தற்போதைய விகிதங்களை உறுதிப்படுத்திக் கொள்ளவும். LankaSave ஒரு உரிமம் பெற்ற நிதி ஆலோசகர் அல்ல, ஆராய்ச்சி மற்றும் தயாரிப்பு-வடிவமைப்பு விவரக்குறிப்பு ஆகும்.",
    },
    chart: {
      title: "காலப்போக்கில் உங்கள் இருப்பு",
      legendContributions: "உங்கள் பங்களிப்புகள்",
      legendProjected: "கணிக்கப்பட்ட இருப்பு",
      legendGrowth: "மாதிரி வளர்ச்சி",
      target: "இலக்கு {amount}",
      reachedIn: "{time} இல் அடையப்படும்",
      today: "இன்று",
      yearTick: "ஆண்டு {n}",
      monthTick: "மாதம் {n}",
      readoutTime: "மாதம் {month} · {time}",
      hint: "எந்த மாதத்தையும் பார்க்க வரைபடத்தில் தட்டவும் அல்லது இழுக்கவும், அல்லது அதைத் தேர்ந்தெடுத்து அம்புக்குறி விசைகளைப் பயன்படுத்தவும்.",
      showTable: "அட்டவணையாகக் காட்டு",
      hideTable: "அட்டவணையை மறை",
      tableTime: "காலம்",
      tableContributed: "உங்கள் பங்களிப்பு",
      tableProjected: "கணிக்கப்பட்ட இருப்பு",
      tableGrowth: "மாதிரி வளர்ச்சி",
      summary: "மாதம் {monthly} சேமித்தால், {time} பிறகு உங்கள் கணிக்கப்பட்ட இருப்பு {balance}: அதில் {contributed} உங்களிடமிருந்து, {growth} மாதிரி வளர்ச்சி.",
      summaryReached: "{target} இலக்கு {reached} இல் அடையப்படும்.",
      summaryShort: "இது {target} இலக்கை விட {amount} குறைவு.",
    },
  },
  planMatches: {
    intro: "மூன்று திட்ட வகைகளில் எது பொருந்தும் என்பதைப் பார்க்க மேலே உள்ள திரவத்தன்மை மற்றும் இழப்பு சகிப்புத்தன்மை கேள்விகளுக்குப் பதிலளிக்கவும்.",
    introEmpty: "உங்கள் பதில்களுக்கு பொருந்தக்கூடிய திட்ட வகை இல்லை. மேலே உள்ள உங்கள் திரவத்தன்மை அல்லது இழப்பு சகிப்புத்தன்மை தேர்வை சரிசெய்வதைக் கருத்தில் கொள்ளுங்கள்.",
    noMatch: "ஒவ்வொரு பொருத்தமான திட்டத்திற்குள்ளும் விகிதத்தின் அடிப்படையில் தரவரிசைப்படுத்தப்பட்ட வேட்பு தயாரிப்புகள் — மேலே உள்ள சரிபார்க்கப்பட்ட தயாரிப்புகள் மீதான காட்சி வடிகட்டி, தனிப்பயனாக்கப்பட்ட முதலீட்டு ஆலோசனை அல்ல.",
    heading: "இந்தப் பணத்தை எப்படிப் பெறுவது",
    matches: "பொருந்துகிறது",
    notShown: "காட்டப்படவில்லை",
    bestRate: "சிறந்த விகிதம்",
    capitalPreservation: {
      name: "மூலதனப் பாதுகாப்பு",
      purpose: "இழப்புகளுக்கு ஒப்பீட்டளவில் குறைவான சகிப்புத்தன்மை கொண்ட ஒரு வரையறுக்கப்பட்ட இலக்கு.",
      limitation: "பணவீக்கம், புதுப்பித்தல் விகிதங்கள் மற்றும் முன்கூட்டிய வெளியேற்ற நிபந்தனைகள் முடிவை பாதிக்கின்றன — இந்த லேபிள் இழப்பு-இல்லா உத்தரவாதம் அல்ல.",
      reasonYes: "நீங்கள் தற்காலிக வீழ்ச்சிகளை ஏற்றுக்கொள்ள முடியும் என்று குறிப்பிட்டதால், அதற்கு பதிலாக வளர்ச்சி சார்ந்த விருப்பங்கள் காட்டப்படுகின்றன.",
      reasonDefault: "மூலதன நிலைத்தன்மைக்கான விருப்பத்திற்கு பொருந்துகிறது.",
    },
    flexibleSavings: {
      name: "நெகிழ்வான சேமிப்பு",
      purpose: "பணத்தை அணுக வலுவான தேவையுடன் கூடிய வழக்கமான பங்களிப்புகள்.",
      limitation: "நிதி வருவாய் மற்றும் கடன்/திரவத்தன்மை வெளிப்பாடு வங்கி வைப்புகளிலிருந்து வேறுபடுகிறது.",
      reasonLocked: "நீங்கள் நிதியை பூட்டி வைக்க முடியும் என்று குறிப்பிட்டதால், எளிதான அணுகல் ஒரு முன்னுரிமை குறைவு.",
      reasonDefault: "இந்தப் பணத்திற்கு எளிதான அணுகல் தேவைக்கு பொருந்துகிறது.",
    },
    longTermGrowth: {
      name: "நீண்டகால வளர்ச்சி",
      purpose: "நீண்ட இலக்கு மற்றும் இழப்புகளை ஈடுகட்டும் திறன்.",
      limitation: "மூலதனம் குறையக்கூடும், இலக்கு தேதியும் மாறக்கூடும்.",
      reasonNotYes: "மதிப்பில் தற்காலிக வீழ்ச்சிகளை நீங்கள் ஏற்றுக்கொள்ள முடியும் போது மட்டுமே காட்டப்படும்.",
      reasonShort: "பொதுவாக 3 ஆண்டுகள் அல்லது அதற்கு மேற்பட்ட இலக்குகளுக்கு பொருந்தும் — உங்கள் காலக்கெடு குறைவானது.",
      reasonDefault: "நீண்ட காலக்கட்டத்திற்கும் நிலையற்ற தன்மையை ஏற்கும் விருப்பத்திற்கும் பொருந்துகிறது.",
    },
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, si, ta };

/** Localized duration for a whole number of months: "3 years", "අවුරුදු 2", "1 ஆண்டு 4 மாதம்". */
export function formatDuration(d: Dictionary["duration"], totalMonths: number): string {
  const months = Math.max(0, Math.round(totalMonths));
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return formatTemplate(m === 1 ? d.month : d.months, { n: m });
  if (m === 0) return formatTemplate(y === 1 ? d.year : d.years, { n: y });
  return formatTemplate(d.yearsMonths, { y, m });
}

export function formatTemplate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}
