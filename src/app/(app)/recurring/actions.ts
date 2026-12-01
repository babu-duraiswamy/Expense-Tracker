"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUserId } from "@/lib/auth/session";
import { deleteRecurring } from "@/lib/recurring/queries";

export async function deleteRecurringAction(id: string): Promise<void> {
  const userId = await requireUserId();
  const parsedId = z.string().uuid().parse(id);
  await deleteRecurring(userId, parsedId);
  revalidatePath("/recurring");
}
