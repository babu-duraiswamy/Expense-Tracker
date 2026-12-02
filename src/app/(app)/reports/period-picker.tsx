"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Period } from "@/lib/periods";
import { Badge } from "@/components/ui/badge";
import { DateInput } from "@/components/date-input";
import { Label } from "@/components/ui/label";

const PRESETS = [
  { key: "this_month", label: "This month" },
  { key: "last_month", label: "Last month" },
  { key: "this_quarter_fy", label: "This quarter" },
  { key: "this_fy", label: "This FY" },
  { key: "this_year", label: "This year" },
] as const;

export function PeriodPicker({ activePreset, period }: { activePreset: string; period: Period }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [customFrom, setCustomFrom] = useState(activePreset === "custom" ? period.start : "");
  const [customTo, setCustomTo] = useState(activePreset === "custom" ? period.end : "");

  function setPreset(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("preset", key);
    params.delete("from");
    params.delete("to");
    router.push(`/reports?${params.toString()}`);
  }

  function setCustomRange(from: string, to: string) {
    if (!from || !to) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("preset", "custom");
    params.set("from", from);
    params.set("to", to);
    router.push(`/reports?${params.toString()}`);
  }

  return (
    <div className="bg-background flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <Badge
            key={p.key}
            variant={activePreset === p.key ? "default" : "outline"}
            className="cursor-pointer select-none"
            onClick={() => setPreset(p.key)}
          >
            {p.label}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="custom-from">Custom from</Label>
          <DateInput
            id="custom-from"
            value={customFrom}
            className="w-40"
            onValueChange={(iso) => {
              setCustomFrom(iso);
              setCustomRange(iso, customTo);
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="custom-to">Custom to</Label>
          <DateInput
            id="custom-to"
            value={customTo}
            className="w-40"
            onValueChange={(iso) => {
              setCustomTo(iso);
              setCustomRange(customFrom, iso);
            }}
          />
        </div>
        <p className="text-muted-foreground text-sm">
          Showing: <span className="text-foreground font-medium">{period.label}</span>
        </p>
      </div>
    </div>
  );
}
