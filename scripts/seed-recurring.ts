/**
 * One-off: sets up the user's existing monthly expenses as recurring rules (F-TXN-04).
 * Safe to re-run: a rule with the same category, amount and note is not added twice.
 *
 *   npx tsx --env-file=.env.local scripts/seed-recurring.ts
 */
import { and, eq, ilike } from "drizzle-orm";
import { db, schema } from "../src/db";
import { todayIST } from "../src/lib/dates";
import { generateDueTransactions } from "../src/lib/recurring/queries";

const DAY_OF_MONTH = 1;

const ITEMS = [
  { category: "Personal care", note: "Kindle subscription", rupees: 169 },
  { category: "Investments", note: "SIP", rupees: 10000 },
  { category: "Investments", note: "Home loan", rupees: 4106 },
  { category: "Personal care", note: "Google subscription", rupees: 130 },
  { category: "Personal care", note: "Netflix", rupees: 199 },
  { category: "For Home", note: "Cook", rupees: 10000 },
  { category: "Appa Spends", note: null, rupees: 3000 },
] as const;

async function main() {
  const email = process.env.AUTH_USER_EMAIL;
  if (!email) throw new Error("AUTH_USER_EMAIL is not set");

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!user) throw new Error(`No user row for ${email}. Sign in once first.`);

  const today = todayIST();
  const paymentMode = user.defaultPaymentMode ?? "upi";
  const existing = await db
    .select()
    .from(schema.recurringTransactions)
    .where(eq(schema.recurringTransactions.userId, user.id));

  for (const item of ITEMS) {
    let [category] = await db
      .select()
      .from(schema.categories)
      .where(
        and(
          eq(schema.categories.userId, user.id),
          eq(schema.categories.kind, "expense"),
          ilike(schema.categories.name, item.category),
        ),
      );
    if (!category) {
      [category] = await db
        .insert(schema.categories)
        .values({ userId: user.id, name: item.category, kind: "expense", needOrWant: "need" })
        .returning();
      console.log(`Created category "${item.category}" (Need)`);
    }

    const amountMinor = item.rupees * 100;
    const note = item.note;
    const duplicate = existing.some(
      (r) => r.categoryId === category!.id && r.amountMinor === amountMinor && r.note === note,
    );
    if (duplicate) {
      console.log(`Skipped (already set up): ${item.category} ₹${item.rupees} ${note ?? ""}`);
      continue;
    }

    await db.insert(schema.recurringTransactions).values({
      userId: user.id,
      type: "expense",
      amountMinor,
      categoryId: category!.id,
      paymentMode,
      note,
      dayOfMonth: DAY_OF_MONTH,
      startDate: today,
      lastRunOn: null,
    });
    console.log(`Added rule: ${item.category} ₹${item.rupees} ${note ?? ""}`);
  }

  const created = await generateDueTransactions(today);
  console.log(`Created ${created} transaction(s) that are due as of ${today}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
