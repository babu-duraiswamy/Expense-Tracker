import { describe, expect, it } from "vitest";
import { dayOfMonthOf, dueDates } from "./schedule";

describe("dueDates", () => {
  it("returns the start date itself when it is today and nothing has run", () => {
    expect(
      dueDates({ dayOfMonth: 1, startDate: "2026-12-01", lastRunOn: null, today: "2026-12-01" }),
    ).toEqual(["2026-12-01"]);
  });

  it("returns nothing before the day arrives", () => {
    expect(
      dueDates({
        dayOfMonth: 15,
        startDate: "2026-12-01",
        lastRunOn: "2026-11-15",
        today: "2026-12-14",
      }),
    ).toEqual([]);
  });

  it("returns this month's date once the day arrives", () => {
    expect(
      dueDates({
        dayOfMonth: 15,
        startDate: "2026-11-15",
        lastRunOn: "2026-11-15",
        today: "2026-12-15",
      }),
    ).toEqual(["2026-12-15"]);
  });

  it("catches up every missed month, oldest first", () => {
    expect(
      dueDates({
        dayOfMonth: 5,
        startDate: "2026-09-05",
        lastRunOn: "2026-09-05",
        today: "2026-12-20",
      }),
    ).toEqual(["2026-10-05", "2026-11-05", "2026-12-05"]);
  });

  it("does not repeat a date that already ran", () => {
    expect(
      dueDates({
        dayOfMonth: 1,
        startDate: "2026-12-01",
        lastRunOn: "2026-12-01",
        today: "2026-12-01",
      }),
    ).toEqual([]);
  });

  it("skips months that do not have the day (31st)", () => {
    expect(
      dueDates({
        dayOfMonth: 31,
        startDate: "2026-01-31",
        lastRunOn: "2026-01-31",
        today: "2026-05-31",
      }),
    ).toEqual(["2026-03-31", "2026-05-31"]);
  });

  it("handles 29 Feb only in leap years", () => {
    expect(
      dueDates({
        dayOfMonth: 29,
        startDate: "2027-01-29",
        lastRunOn: "2027-01-29",
        today: "2027-03-29",
      }),
    ).toEqual(["2027-03-29"]);
    expect(
      dueDates({
        dayOfMonth: 29,
        startDate: "2028-01-29",
        lastRunOn: "2028-01-29",
        today: "2028-03-29",
      }),
    ).toEqual(["2028-02-29", "2028-03-29"]);
  });

  it("rolls over the year boundary", () => {
    expect(
      dueDates({
        dayOfMonth: 10,
        startDate: "2026-11-10",
        lastRunOn: "2026-11-10",
        today: "2027-02-10",
      }),
    ).toEqual(["2026-12-10", "2027-01-10", "2027-02-10"]);
  });

  it("never returns dates before the start date", () => {
    expect(
      dueDates({ dayOfMonth: 1, startDate: "2026-12-10", lastRunOn: null, today: "2027-01-01" }),
    ).toEqual(["2027-01-01"]);
  });
});

describe("dayOfMonthOf", () => {
  it("reads the day from an ISO date", () => {
    expect(dayOfMonthOf("2026-12-07")).toBe(7);
  });
});
