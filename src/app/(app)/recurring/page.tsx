import { requireUserId } from "@/lib/auth/session";
import { formatINR } from "@/lib/money";
import { listRecurring } from "@/lib/recurring/queries";
import { StopButton } from "./stop-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// F-TXN-04. Rules are created from the add-transaction form ("Repeat every month").
export default async function RecurringPage() {
  const userId = await requireUserId();
  const rules = await listRecurring(userId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Repeating</h1>
        <p className="text-muted-foreground text-sm">
          Added to your transactions automatically every month. To add one, tick &ldquo;Repeat every
          month&rdquo; when adding a transaction.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly</CardTitle>
        </CardHeader>
        <CardContent className="divide-border flex flex-col divide-y">
          {rules.length === 0 && (
            <p className="text-muted-foreground py-2 text-sm">Nothing repeats yet.</p>
          )}
          {rules.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{r.note || r.categoryName}</p>
                <p className="text-muted-foreground text-sm">
                  {r.categoryName} · day {r.dayOfMonth} of every month
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold tabular-nums">
                  {r.type === "income" ? "+" : ""}
                  {formatINR(r.amountMinor)}
                </span>
                <StopButton id={r.id} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
