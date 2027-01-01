import { describe, expect, it } from "vitest";
import { buildCategoryByPerson, buildPersonSplit } from "./household-split";

const people = [
  { id: "me", name: "Me" },
  { id: "her", name: "Mridula" },
];

describe("buildPersonSplit", () => {
  it("adds up each person and the household, counting creator-less rows as the owner", () => {
    const split = buildPersonSplit(
      [
        { createdBy: null, type: "expense", totalMinor: 30000 },
        { createdBy: "me", type: "expense", totalMinor: 10000 },
        { createdBy: "me", type: "income", totalMinor: 100000 },
        { createdBy: "her", type: "expense", totalMinor: 60000 },
        { createdBy: "her", type: "income", totalMinor: 50000 },
      ],
      "me",
      people,
    );
    expect(split.rows[0]).toMatchObject({
      incomeMinor: 100000,
      expenseMinor: 40000,
      netMinor: 60000,
    });
    expect(split.rows[1]).toMatchObject({
      incomeMinor: 50000,
      expenseMinor: 60000,
      netMinor: -10000,
    });
    expect(split.rows[0]!.expenseShare).toBeCloseTo(0.4);
    expect(split.rows[1]!.expenseShare).toBeCloseTo(0.6);
    expect(split.combined).toEqual({ incomeMinor: 150000, expenseMinor: 100000, netMinor: 50000 });
  });

  it("has a null share when nothing was spent, and shows people with no entries as zero", () => {
    const split = buildPersonSplit([], "me", people);
    expect(split.rows.map((r) => r.expenseShare)).toEqual([null, null]);
    expect(split.combined.netMinor).toBe(0);
  });

  it("ignores rows from someone outside the household", () => {
    const split = buildPersonSplit(
      [{ createdBy: "ghost", type: "expense", totalMinor: 5 }],
      "me",
      people,
    );
    expect(split.combined.expenseMinor).toBe(0);
  });
});

describe("buildCategoryByPerson", () => {
  it("splits each category by person, biggest first, limited", () => {
    const rows = buildCategoryByPerson(
      [
        { categoryName: "Food", createdBy: null, totalMinor: 100 },
        { categoryName: "Food", createdBy: "her", totalMinor: 300 },
        { categoryName: "Fuel", createdBy: "me", totalMinor: 150 },
        { categoryName: "Gifts", createdBy: "her", totalMinor: 10 },
      ],
      "me",
      2,
    );
    expect(rows.map((r) => r.categoryName)).toEqual(["Food", "Fuel"]);
    expect(rows[0]).toEqual({
      categoryName: "Food",
      totalMinor: 400,
      byPerson: { me: 100, her: 300 },
    });
  });
});
