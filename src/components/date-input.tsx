"use client";

import { CalendarIcon } from "lucide-react";
import { useRef, useState } from "react";
import { isoToDMY, parseDMY, todayIST } from "@/lib/dates";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Typing 02122026 becomes 02/12/2026. Slashes are rebuilt from the digits, so backspace works. */
function format(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Date field that shows and accepts dd/mm/yyyy (native date inputs follow the browser's
 * locale, which can't be overridden). Values in and out are ISO "YYYY-MM-DD", or "" when empty.
 *
 * - Form use: pass `name` (+ `defaultValue`); the ISO value is submitted via a hidden input.
 * - Controlled use: pass `value` + `onValueChange`. `onValueChange` only fires for an empty
 *   field or a complete, real date — never for half-typed text.
 */
export function DateInput({
  id,
  name,
  defaultValue,
  value,
  onValueChange,
  required,
  className,
}: {
  id: string;
  name?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (iso: string) => void;
  required?: boolean;
  className?: string;
}) {
  const initial = value ?? defaultValue ?? "";
  const [text, setText] = useState(initial ? isoToDMY(initial) : "");
  const [touched, setTouched] = useState(false);
  const pickerRef = useRef<HTMLInputElement>(null);
  const fallbackYear = Number((initial || todayIST()).slice(0, 4));
  const iso = parseDMY(text, fallbackYear);

  // Controlled: when the parent changes the value (e.g. a filter reset), show it.
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== undefined && value !== (iso ?? "")) setText(value ? isoToDMY(value) : "");
  }

  function applyIso(next: string) {
    setText(next ? isoToDMY(next) : "");
    onValueChange?.(next);
  }

  const showError = text.length > 0 && iso === null && (touched || text.length >= 8);

  return (
    <>
      {name && <input type="hidden" name={name} value={iso ?? ""} />}
      <div className="relative">
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/yyyy"
          maxLength={10}
          className={cn("h-10 pr-10", className)}
          value={text}
          onChange={(e) => {
            const next = format(e.target.value);
            setText(next);
            if (!onValueChange) return;
            if (next === "") onValueChange("");
            else {
              const parsed = parseDMY(next, fallbackYear);
              if (parsed && next.length === 10) onValueChange(parsed);
            }
          }}
          onBlur={() => {
            setTouched(true);
            // "02/12" → "02/12/2026"
            if (iso && text.length < 10) {
              setText(isoToDMY(iso));
              onValueChange?.(iso);
            }
          }}
          aria-invalid={showError}
          required={required}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Pick a date from the calendar"
          className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-10 items-center justify-center"
          onClick={() => pickerRef.current?.showPicker?.()}
        >
          <CalendarIcon className="size-4" />
        </button>
        {/* Browser calendar. Hidden: the dd/mm/yyyy field above is what people see. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute right-0 bottom-0 size-0 opacity-0"
          value={iso ?? ""}
          onChange={(e) => applyIso(e.target.value)}
        />
      </div>
      {showError && (
        <p role="alert" className="text-destructive text-xs">
          Enter a valid date as dd/mm/yyyy
        </p>
      )}
    </>
  );
}
