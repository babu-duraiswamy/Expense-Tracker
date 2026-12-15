import { requireUserId } from "@/lib/auth/session";
import { listCategoriesByUsage } from "@/lib/categories/queries";
import { todayIST } from "@/lib/dates";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewTransactionPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const userId = await requireUserId();
  const [expenseCategories, incomeCategories] = await Promise.all([
    listCategoriesByUsage(userId, "expense"),
    listCategoriesByUsage(userId, "income"),
  ]);

  return (
    <div className="mx-auto max-w-lg">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Add transaction</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionForm
            mode="create"
            expenseCategories={expenseCategories}
            incomeCategories={incomeCategories}
            today={todayIST()}
            defaultType={type === "income" ? "income" : "expense"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
