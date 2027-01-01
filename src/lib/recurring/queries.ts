import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { RecurringTransaction } from "@/db/schema";
import { dayOfMonthOf, dueDates } from "./schedule";

export type CreateRecurringInput = {
  type: "expense" | "income";
  amountMinor: number;
  categoryId: string;
  paymentMode?: RecurringTransaction["paymentMode"];
  note?: string;
  /** Date of the first entry. The rule repeats on this day of every month. */
  startDate: string;
  /** True when that first entry already exists (the add form created it). */
  firstEntryExists: boolean;
};

/** Caller must have verified `categoryId` belongs to `userId` (createTransaction does this). */
export async function createRecurring(
  userId: string,
  input: CreateRecurringInput,
  createdBy?: string,
): Promise<RecurringTransaction> {
  const [row] = await db
    .insert(schema.recurringTransactions)
    .values({
      userId,
      createdBy: createdBy ?? null,
      type: input.type,
      amountMinor: input.amountMinor,
      categoryId: input.categoryId,
      paymentMode: input.paymentMode ?? "cash",
      note: input.note ?? null,
      dayOfMonth: dayOfMonthOf(input.startDate),
      startDate: input.startDate,
      lastRunOn: input.firstEntryExists ? input.startDate : null,
    })
    .returning();
  return row!;
}

export async function listRecurring(userId: string) {
  return db
    .select({
      id: schema.recurringTransactions.id,
      type: schema.recurringTransactions.type,
      amountMinor: schema.recurringTransactions.amountMinor,
      paymentMode: schema.recurringTransactions.paymentMode,
      note: schema.recurringTransactions.note,
      dayOfMonth: schema.recurringTransactions.dayOfMonth,
      categoryName: schema.categories.name,
    })
    .from(schema.recurringTransactions)
    .innerJoin(schema.categories, eq(schema.categories.id, schema.recurringTransactions.categoryId))
    .where(eq(schema.recurringTransactions.userId, userId))
    .orderBy(asc(schema.recurringTransactions.dayOfMonth), asc(schema.categories.name));
}

/** Stops a rule. Entries it already created stay in the list. */
export async function deleteRecurring(userId: string, id: string): Promise<void> {
  await db
    .delete(schema.recurringTransactions)
    .where(
      and(eq(schema.recurringTransactions.id, id), eq(schema.recurringTransactions.userId, userId)),
    );
}

/**
 * Creates every transaction that is due as of `today`, for all users' rules.
 * Safe to run repeatedly: the unique (recurring_id, occurred_on) index drops duplicates.
 * Each row is written with its own rule's userId, so users never see each other's data.
 */
export async function generateDueTransactions(today: string): Promise<number> {
  const rules = await db.select().from(schema.recurringTransactions);
  let created = 0;

  for (const rule of rules) {
    const dates = dueDates({
      dayOfMonth: rule.dayOfMonth,
      startDate: rule.startDate,
      lastRunOn: rule.lastRunOn,
      today,
    });
    if (dates.length === 0) continue;

    const inserted = await db
      .insert(schema.transactions)
      .values(
        dates.map((occurredOn) => ({
          userId: rule.userId,
          createdBy: rule.createdBy,
          type: rule.type,
          amountMinor: rule.amountMinor,
          occurredOn,
          categoryId: rule.categoryId,
          paymentMode: rule.paymentMode,
          note: rule.note,
          recurringId: rule.id,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: schema.transactions.id });
    created += inserted.length;

    await db
      .update(schema.recurringTransactions)
      .set({ lastRunOn: dates[dates.length - 1] })
      .where(eq(schema.recurringTransactions.id, rule.id));
  }
  return created;
}
