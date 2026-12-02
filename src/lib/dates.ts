import { TIMEZONE } from "./constants";

export function yesterdayOf(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

const isoFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE });

/** Today's date in IST as "YYYY-MM-DD" (rule 2: occurredOn is a date string, not a timestamp). */
export function todayIST(now: Date = new Date()): string {
  return isoFormatter.format(now);
}

/** "2026-12-02" → "02/12/2026" (the format the app shows and accepts: dd/mm/yyyy). */
export function isoToDMY(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/**
 * "02/12/2026" → "2026-12-02", or null when it isn't a real calendar date.
 * A missing year ("02/12") uses `fallbackYear`. Accepts / - . as separators.
 */
export function parseDMY(text: string, fallbackYear?: number): string | null {
  const match = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = match[3] ? Number(match[3]) : fallbackYear;
  if (year === undefined || month < 1 || month > 12 || day < 1) return null;
  // Day 0 of the next month is the last day of this one.
  if (day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
