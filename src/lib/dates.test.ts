import { describe, expect, it } from "vitest";
import { isoToDMY, parseDMY, todayIST } from "./dates";

describe("todayIST", () => {
  it("formats as YYYY-MM-DD", () => {
    expect(todayIST(new Date("2026-06-15T10:00:00Z"))).toBe("2026-06-15");
  });

  it("rolls over to the next day near midnight IST (UTC+5:30)", () => {
    // 19:00 UTC on Jan 1 = 00:30 IST on Jan 2
    expect(todayIST(new Date("2026-01-01T19:00:00Z"))).toBe("2026-01-02");
  });

  it("stays on the same day just before midnight IST", () => {
    // 18:29 UTC on Jan 1 = 23:59 IST on Jan 1
    expect(todayIST(new Date("2026-01-01T18:29:00Z"))).toBe("2026-01-01");
  });
});

describe("dd/mm/yyyy helpers", () => {
  it("formats an ISO date as dd/mm/yyyy", () => {
    expect(isoToDMY("2026-12-02")).toBe("02/12/2026");
  });

  it("parses dd/mm/yyyy into an ISO date", () => {
    expect(parseDMY("02/12/2026")).toBe("2026-12-02");
    expect(parseDMY("2-1-2026")).toBe("2026-01-02");
    expect(parseDMY("31.03.2026")).toBe("2026-03-31");
  });

  it("reads day first, not month first", () => {
    expect(parseDMY("03/12/2026")).toBe("2026-12-03");
    expect(parseDMY("12/25/2026")).toBeNull();
  });

  it("rejects dates that do not exist", () => {
    expect(parseDMY("31/04/2026")).toBeNull();
    expect(parseDMY("29/02/2026")).toBeNull();
    expect(parseDMY("00/05/2026")).toBeNull();
    expect(parseDMY("garbage")).toBeNull();
  });

  it("accepts 29 Feb in a leap year", () => {
    expect(parseDMY("29/02/2028")).toBe("2028-02-29");
  });

  it("fills a missing year from the fallback", () => {
    expect(parseDMY("02/12", 2026)).toBe("2026-12-02");
    expect(parseDMY("02/12")).toBeNull();
  });
});
