"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActorId, requireUserId } from "@/lib/auth/session";
import { createRecurring } from "@/lib/recurring/queries";
import { createTransactionSchema, updateTransactionSchema } from "@/lib/transactions/schema";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "@/lib/transactions/queries";

export async function createTransactionAction(
  _prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const userId = await requireUserId();
  const actorId = await requireActorId();

  const parsed = createTransactionSchema.safeParse({
    type: formData.get("type"),
    amountMinor: formData.get("amountMinor"),
    categoryId: formData.get("categoryId"),
    occurredOn: formData.get("occurredOn"),
    note: formData.get("note"),
  });
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid transaction";

  try {
    // createTransaction verifies the category belongs to this user before anything is saved.
    await createTransaction(userId, parsed.data, actorId);
    if (formData.get("repeatMonthly") === "on") {
      await createRecurring(
        userId,
        {
          ...parsed.data,
          startDate: parsed.data.occurredOn,
          firstEntryExists: true,
        },
        actorId,
      );
    }
  } catch (error) {
    return error instanceof Error ? error.message : "Could not save transaction";
  }

  revalidatePath("/transactions");
  revalidatePath("/recurring");
  revalidatePath("/");
  redirect("/transactions?added=1");
}

export async function updateTransactionAction(
  _prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const userId = await requireUserId();

  const parsed = updateTransactionSchema.safeParse({
    id: formData.get("id"),
    type: formData.get("type"),
    amountMinor: formData.get("amountMinor"),
    categoryId: formData.get("categoryId"),
    occurredOn: formData.get("occurredOn"),
    note: formData.get("note"),
  });
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Invalid transaction";

  try {
    await updateTransaction(userId, parsed.data.id, parsed.data);
  } catch (error) {
    return error instanceof Error ? error.message : "Could not update transaction";
  }

  revalidatePath("/transactions");
  revalidatePath("/");
  redirect("/transactions?updated=1");
}

export async function deleteTransactionAction(id: string): Promise<void> {
  const userId = await requireUserId();
  await deleteTransaction(userId, id);
  revalidatePath("/transactions");
  revalidatePath("/");
}
