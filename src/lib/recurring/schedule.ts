/**
 * Monthly schedule maths for recurring transactions (F-TXN-04). Pure and IST-agnostic:
 * everything is a "YYYY-MM-DD" calendar date, so the caller decides what "today" is.
 */

function daysInMonth(year: number, month: number): number {
  // month is 1-12; day 0 of the next month is the last day of this one.
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function parts(isoDate: string): { y: number; m: number; d: number } {
  const [y, m, d] = isoDate.split("-").map(Number) as [number, number, number];
  return { y, m, d };
}

/** The day-of-month (1-31) of a "YYYY-MM-DD" date. */
export function dayOfMonthOf(isoDate: string): number {
  return parts(isoDate).d;
}

/**
 * Dates a monthly rule should have produced but hasn't yet.
 *
 * - `startDate`: first date the rule may fire on (inclusive).
 * - `lastRunOn`: latest date already produced, or null. Only later dates are returned.
 * - `today`: nothing after this date is returned.
 * - Months that don't have `dayOfMonth` (e.g. 31 in April) are skipped, not clamped.
 */
export function dueDates(input: {
  dayOfMonth: number;
  startDate: string;
  lastRunOn: string | null;
  today: string;
}): string[] {
  const { dayOfMonth, startDate, lastRunOn, today } = input;
  const from = lastRunOn && lastRunOn > startDate ? lastRunOn : startDate;
  const first = parts(from);
  const last = parts(today);

  const result: string[] = [];
  let y = first.y;
  let m = first.m;
  while (y < last.y || (y === last.y && m <= last.m)) {
    if (dayOfMonth <= daysInMonth(y, m)) {
      const date = `${y}-${pad(m)}-${pad(dayOfMonth)}`;
      const afterLastRun = lastRunOn === null || date > lastRunOn;
      if (date >= startDate && afterLastRun && date <= today) result.push(date);
    }
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return result;
}
