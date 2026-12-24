import { describe, expect, it } from "vitest";
import { isHouseholdOwner, shortName } from "./household";

describe("isHouseholdOwner", () => {
  it("is true for the owner email, ignoring case and spaces", () => {
    expect(isHouseholdOwner("Me@Example.com", " me@example.com ")).toBe(true);
  });
  it("is false for anyone else", () => {
    expect(isHouseholdOwner("her@example.com", "me@example.com")).toBe(false);
  });
  it("treats everyone as their own owner when no owner is configured", () => {
    expect(isHouseholdOwner("her@example.com", undefined)).toBe(true);
    expect(isHouseholdOwner("her@example.com", "")).toBe(true);
  });
});

describe("shortName", () => {
  it("uses the first word of the name", () => {
    expect(shortName("Priya Sharma", "p@x.com")).toBe("Priya");
  });
  it("falls back to the email prefix", () => {
    expect(shortName(null, "priya@x.com")).toBe("priya");
    expect(shortName("  ", "priya@x.com")).toBe("priya");
  });
});
