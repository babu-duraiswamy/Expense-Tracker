/**
 * Orders categories for the entry pickers by how often they're used, so the ones
 * you pick every week are at the top.
 */

/** How far back "regular usage" looks. Older entries still break ties. */
export const RECENT_USAGE_DAYS = 180;

/** "YYYY-MM-DD" minus `days` calendar days. */
export function daysBefore(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d - days)).toISOString().slice(0, 10);
}

export type CategoryUsage = { categoryId: string; recent: number; total: number };

/**
 * Most-used first: entries in the recent window, then all-time entries, then the
 * incoming order (sort order, name) for categories with equal or no usage.
 */
export function sortByUsage<T extends { id: string }>(items: T[], usage: CategoryUsage[]): T[] {
  const byId = new Map(usage.map((u) => [u.categoryId, u]));
  return items
    .map((item, index) => ({ item, index, u: byId.get(item.id) }))
    .sort(
      (a, b) =>
        (b.u?.recent ?? 0) - (a.u?.recent ?? 0) ||
        (b.u?.total ?? 0) - (a.u?.total ?? 0) ||
        a.index - b.index,
    )
    .map((x) => x.item);
}
