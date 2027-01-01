import type { Period } from "@/lib/periods";
import { periodLengthDays, previousPeriod } from "@/lib/periods";
import {
  getCategoryBreakdown,
  getMonthlyTrend,
  getNeedsVsWants,
  getPeriodSummary,
  getSmallTransactionGroups,
} from "@/lib/reports/queries";
import { listBudgetsWithProgress } from "@/lib/budgets/queries";
import { todayIST } from "@/lib/dates";
import {
  biggestMovers,
  budgetRisk,
  needsWantsGuideline,
  savingsRateTrend,
  shareOfWallet,
  smallLeaks,
  type Insight,
} from "./rules";

/** Runs the full insight engine for any period (F-INS-01). */
export async function computeInsightsForPeriod(
  userId: string,
  period: Period,
  personId?: string,
  includeBudgets = true,
): Promise<Insight[]> {
  const previous = previousPeriod(period);
  const today = todayIST();

  const [
    currentBreakdown,
    previousBreakdown,
    summary,
    needsVsWants,
    smallGroups,
    monthlyTrend,
    budgets,
  ] = await Promise.all([
    getCategoryBreakdown(userId, period, "expense", personId),
    getCategoryBreakdown(userId, previous, "expense", personId),
    getPeriodSummary(userId, period, personId),
    getNeedsVsWants(userId, period, personId),
    getSmallTransactionGroups(userId, period, undefined, personId),
    getMonthlyTrend(userId, period, personId),
    listBudgetsWithProgress(userId, today),
  ]);

  return [
    ...biggestMovers(currentBreakdown, previousBreakdown),
    ...shareOfWallet(currentBreakdown),
    ...needsWantsGuideline(summary.incomeMinor, needsVsWants.needMinor, needsVsWants.wantMinor),
    ...smallLeaks(smallGroups, periodLengthDays(period)),
    ...savingsRateTrend(monthlyTrend),
    // Budgets belong to the household owner; others never see budget tips.
    ...(includeBudgets ? budgetRisk(budgets) : []),
  ];
}
