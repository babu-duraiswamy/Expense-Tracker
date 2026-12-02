"use client";

import { useState } from "react";
import { isoToDMY, parseDMY } from "@/lib/dates";
import { Input } from "@/components/ui/input";

/**
 * Date field that shows and accepts dd/mm/yyyy (native date inputs follow the browser's
 * locale, which can't be overridden). Submits the ISO "YYYY-MM-DD" under `name`.
 */
export function DateInput({
  id,
  name,
  defaultValue,
}: {
  id: string;
  name: string;
  /** ISO "YYYY-MM-DD" */
  defaultValue: string;
}) {
  const [text, setText] = useState(isoToDMY(defaultValue));
  const fallbackYear = Number(defaultValue.slice(0, 4));
  const iso = parseDMY(text, fallbackYear);
  const showError = text.length >= 8 && iso === null;

  // Typing 02122026 becomes 02/12/2026. Slashes are rebuilt from the digits, so
  // backspace works (deleting "02/" leaves "02").
  function format(raw: string): string {
    const digits = raw.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  return (
    <>
      <input type="hidden" name={name} value={iso ?? ""} />
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/yyyy"
        maxLength={10}
        className="h-10"
        value={text}
        onChange={(e) => setText(format(e.target.value))}
        onBlur={() => {
          // "02/12" → "02/12/2026"
          if (iso && text.length < 10) setText(isoToDMY(iso));
        }}
        aria-invalid={showError}
        required
      />
      {showError && (
        <p role="alert" className="text-destructive text-xs">
          Enter a valid date as dd/mm/yyyy
        </p>
      )}
    </>
  );
}
