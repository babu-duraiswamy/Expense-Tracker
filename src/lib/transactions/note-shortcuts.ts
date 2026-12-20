/** One letter + space at the start of an empty note expands to a frequent place name. */
export const NOTE_SHORTCUTS: Record<string, string> = {
  a: "Annapoorna",
  c: "Chai Kings",
};

/**
 * "a " → "Annapoorna ", "C " → "Chai Kings ". Only when the note is exactly the letter and a
 * space, so normal words ("a coffee") typed later are never touched.
 */
export function expandNoteShortcut(text: string): string {
  if (text.length !== 2 || text[1] !== " ") return text;
  const full = NOTE_SHORTCUTS[text[0]!.toLowerCase()];
  return full ? `${full} ` : text;
}
