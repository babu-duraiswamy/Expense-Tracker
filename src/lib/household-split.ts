/** Pure helpers for the combined ("Both") household view (F-AUTH-02). */

export type RawPersonRow = {
  createdBy: string | null;
  type: "income" | "expense";
  totalMinor: number;
};
export type Person = { id: string; name: string };

export type PersonSplitRow = {
  id: string;
  name: string;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
  /** This person's share of the household's total spend, 0–1. Null when nothing was spent. */
  expenseShare: number | null;
};

export type PersonSplit = {
  rows: PersonSplitRow[];
  combined: { incomeMinor: number; expenseMinor: number; netMinor: number };
};

/** Rows with no creator (older entries) belong to the owner, whose id is `ownerId`. */
export function buildPersonSplit(
  raw: RawPersonRow[],
  ownerId: string,
  people: Person[],
): PersonSplit {
  const totals = new Map<string, { incomeMinor: number; expenseMinor: number }>();
  for (const p of people) totals.set(p.id, { incomeMinor: 0, expenseMinor: 0 });
  for (const r of raw) {
    const t = totals.get(r.createdBy ?? ownerId);
    if (!t) continue; // someone no longer in the household: left out of the split
    if (r.type === "income") t.incomeMinor += r.totalMinor;
    else t.expenseMinor += r.totalMinor;
  }
  const incomeMinor = [...totals.values()].reduce((s, t) => s + t.incomeMinor, 0);
  const expenseMinor = [...totals.values()].reduce((s, t) => s + t.expenseMinor, 0);
  return {
    rows: people.map((p) => {
      const t = totals.get(p.id)!;
      return {
        id: p.id,
        name: p.name,
        ...t,
        netMinor: t.incomeMinor - t.expenseMinor,
        expenseShare: expenseMinor > 0 ? t.expenseMinor / expenseMinor : null,
      };
    }),
    combined: { incomeMinor, expenseMinor, netMinor: incomeMinor - expenseMinor },
  };
}

export type RawCategoryPersonRow = {
  categoryName: string;
  createdBy: string | null;
  totalMinor: number;
};
export type CategoryPersonRow = {
  categoryName: string;
  totalMinor: number;
  byPerson: Record<string, number>;
};

/** Biggest spending categories, each split by person. */
export function buildCategoryByPerson(
  raw: RawCategoryPersonRow[],
  ownerId: string,
  limit = 8,
): CategoryPersonRow[] {
  const byCategory = new Map<string, CategoryPersonRow>();
  for (const r of raw) {
    const row = byCategory.get(r.categoryName) ?? {
      categoryName: r.categoryName,
      totalMinor: 0,
      byPerson: {},
    };
    const who = r.createdBy ?? ownerId;
    row.byPerson[who] = (row.byPerson[who] ?? 0) + r.totalMinor;
    row.totalMinor += r.totalMinor;
    byCategory.set(r.categoryName, row);
  }
  return [...byCategory.values()].sort((a, b) => b.totalMinor - a.totalMinor).slice(0, limit);
}
