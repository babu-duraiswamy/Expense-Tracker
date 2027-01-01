import { formatINR } from "@/lib/money";
import type { CategoryPersonRow, PersonSplit } from "@/lib/household-split";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// One colour per person, in household order (owner first), used on every bar and legend dot.
const COLORS = ["bg-indigo-500", "bg-pink-500"];
const colorFor = (index: number) => COLORS[index % COLORS.length]!;

/** Combined view: each person's income, spend and net next to the household total. */
export function HouseholdSplit({
  split,
  periodLabel,
}: {
  split: PersonSplit;
  periodLabel: string;
}) {
  const { rows, combined } = split;
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base">Together</CardTitle>
        <p className="text-muted-foreground text-xs">
          Everyone&apos;s income and spending for {periodLabel}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <Total label="Total income" value={combined.incomeMinor} tone="text-emerald-600" />
          <Total label="Total expenses" value={combined.expenseMinor} tone="text-rose-600" />
          <Total label="Net" value={combined.netMinor} tone="text-foreground" />
        </div>

        {combined.expenseMinor > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-muted-foreground text-xs">Who spent what</span>
            <div className="bg-muted flex h-3 overflow-hidden rounded-full">
              {rows.map((r, i) => (
                <div
                  key={r.id}
                  className={colorFor(i)}
                  style={{ width: `${(r.expenseShare ?? 0) * 100}%` }}
                  title={`${r.name}: ${formatINR(r.expenseMinor)}`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="divide-y">
          {rows.map((r, i) => (
            <div key={r.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <span className={cn("size-2.5 rounded-full", colorFor(i))} />
                {r.name}
                {r.expenseShare !== null && (
                  <span className="text-muted-foreground text-xs font-normal">
                    {(r.expenseShare * 100).toFixed(0)}% of spend
                  </span>
                )}
              </span>
              <span className="text-right font-semibold tabular-nums">{formatINR(r.netMinor)}</span>
              <span className="text-muted-foreground col-span-2 text-xs">
                Income{" "}
                <span className="text-emerald-600 tabular-nums">{formatINR(r.incomeMinor)}</span>
                {"  ·  "}
                Spent{" "}
                <span className="text-rose-600 tabular-nums">{formatINR(r.expenseMinor)}</span>
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Total({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className={cn("text-base font-semibold tabular-nums sm:text-lg", tone)}>
        {formatINR(value)}
      </span>
    </div>
  );
}

/** Top spending categories, each bar split by person. */
export function CategoryByPerson({
  rows,
  people,
}: {
  rows: CategoryPersonRow[];
  people: { id: string; name: string }[];
}) {
  if (rows.length === 0) return null;
  const max = Math.max(...rows.map((r) => r.totalMinor));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories, by person</CardTitle>
        <div className="text-muted-foreground flex gap-3 text-xs">
          {people.map((p, i) => (
            <span key={p.id} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", colorFor(i))} />
              {p.name}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {rows.map((r) => (
          <div key={r.categoryName} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{r.categoryName}</span>
              <span className="tabular-nums">{formatINR(r.totalMinor)}</span>
            </div>
            <div className="bg-muted flex h-2.5 overflow-hidden rounded-full">
              <div className="flex" style={{ width: `${(r.totalMinor / max) * 100}%` }}>
                {people.map((p, i) => (
                  <div
                    key={p.id}
                    className={colorFor(i)}
                    style={{ width: `${((r.byPerson[p.id] ?? 0) / r.totalMinor) * 100}%` }}
                  />
                ))}
              </div>
            </div>
            <span className="text-muted-foreground text-xs">
              {people
                .filter((p) => r.byPerson[p.id])
                .map((p) => `${p.name} ${formatINR(r.byPerson[p.id]!)}`)
                .join(" · ")}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
