import { describe, expect, it } from "vitest";
import { expandNoteShortcut } from "./note-shortcuts";

describe("expandNoteShortcut", () => {
  it("expands a letter followed by a space", () => {
    expect(expandNoteShortcut("a ")).toBe("Annapoorna ");
    expect(expandNoteShortcut("c ")).toBe("Chai Kings ");
  });

  it("is case-insensitive", () => {
    expect(expandNoteShortcut("A ")).toBe("Annapoorna ");
    expect(expandNoteShortcut("C ")).toBe("Chai Kings ");
  });

  it("leaves other text alone", () => {
    expect(expandNoteShortcut("a")).toBe("a");
    expect(expandNoteShortcut("x ")).toBe("x ");
    expect(expandNoteShortcut("a coffee")).toBe("a coffee");
    expect(expandNoteShortcut("Annapoorna ")).toBe("Annapoorna ");
    expect(expandNoteShortcut("")).toBe("");
  });
});
