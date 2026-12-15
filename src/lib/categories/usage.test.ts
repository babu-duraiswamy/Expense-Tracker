import { describe, expect, it } from "vitest";
import { daysBefore, sortByUsage } from "./usage";

const cats = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];

describe("sortByUsage", () => {
  it("puts the most recently used category first", () => {
    const usage = [
      { categoryId: "a", recent: 2, total: 2 },
      { categoryId: "c", recent: 9, total: 9 },
    ];
    expect(sortByUsage(cats, usage).map((c) => c.id)).toEqual(["c", "a", "b", "d"]);
  });

  it("prefers recent usage over a bigger all-time count", () => {
    const usage = [
      { categoryId: "a", recent: 0, total: 100 },
      { categoryId: "b", recent: 3, total: 3 },
    ];
    expect(sortByUsage(cats, usage).map((c) => c.id)).toEqual(["b", "a", "c", "d"]);
  });

  it("uses all-time count when recent usage ties", () => {
    const usage = [
      { categoryId: "a", recent: 1, total: 1 },
      { categoryId: "b", recent: 1, total: 5 },
    ];
    expect(sortByUsage(cats, usage).map((c) => c.id)).toEqual(["b", "a", "c", "d"]);
  });

  it("keeps the original order for unused categories", () => {
    expect(sortByUsage(cats, []).map((c) => c.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("does not change the input array", () => {
    const input = [...cats];
    sortByUsage(input, [{ categoryId: "d", recent: 5, total: 5 }]);
    expect(input).toEqual(cats);
  });
});

describe("daysBefore", () => {
  it("subtracts days across month and year boundaries", () => {
    expect(daysBefore("2026-12-15", 180)).toBe("2026-06-18");
    expect(daysBefore("2027-01-05", 10)).toBe("2026-12-26");
  });
});
