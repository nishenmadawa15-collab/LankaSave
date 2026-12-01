// Learning guide content — original explainers, Sri Lanka-specific where it
// matters. One file per guide, so a guide can be written or rewritten without
// touching any other.
//
// The older explainers deliberately avoid quoting specific current rates or tax
// percentages as fact (those date quickly) and point readers to the verified
// product snapshot and their own provider for anything time-sensitive. The
// guides that do state a figure carry `sources` naming where it came from and
// the day it was read.

import { guide as savingOneMillion } from "./saving-1-million-from-a-salary";
import { guide as fdMaturityVsMonthlyPayout } from "./fd-maturity-vs-monthly-payout";
import { guide as aerExplained } from "./aer-explained";
import { guide as moneyMarketVsUnitTrusts } from "./money-market-accounts-vs-unit-trusts";
import { guide as goldPurchaseAndResaleCosts } from "./gold-purchase-and-resale-costs";
import { guide as buildingAnEmergencyFund } from "./building-an-emergency-fund";
import { guide as taxAndInflation } from "./tax-and-inflation-effect-on-goal";
import { guide as withholdingTaxOnDepositInterest } from "./withholding-tax-on-fixed-deposit-interest";
import { guide as depositInsurance } from "./deposit-insurance-in-sri-lanka";
import { guide as checkEpfBalance } from "./how-to-check-your-epf-balance";
import { guide as checkEtfBalance } from "./how-to-check-your-etf-balance";
import { guide as epfVsEtf } from "./epf-vs-etf";
import { guide as moneyMarketFundVsFixedDeposit } from "./money-market-fund-vs-fixed-deposit";
import { guide as nrfcAndPfcaAccounts } from "./nrfc-and-pfca-accounts";
import { guide as salaryTaxDeduction } from "./how-salary-tax-is-deducted-in-sri-lanka";
import { guide as seniorCitizenDeposits } from "./fixed-deposits-for-senior-citizens";

import type { Guide } from "./types";

export type { Guide, GuideSection, GuideSource } from "./types";

/** Index order is reading order: the guide index page and the sitemap both follow it. */
export const guides: Guide[] = [
  savingOneMillion,
  fdMaturityVsMonthlyPayout,
  aerExplained,
  moneyMarketVsUnitTrusts,
  goldPurchaseAndResaleCosts,
  buildingAnEmergencyFund,
  taxAndInflation,
  withholdingTaxOnDepositInterest,
  depositInsurance,
  checkEpfBalance,
  checkEtfBalance,
  epfVsEtf,
  moneyMarketFundVsFixedDeposit,
  nrfcAndPfcaAccounts,
  salaryTaxDeduction,
  seniorCitizenDeposits,
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
