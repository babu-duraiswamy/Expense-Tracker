import { auth } from "@/auth";

/** True when the signed-in person is the household owner (the one who manages budgets). */
export async function isHouseholdOwnerSession(): Promise<boolean> {
  const session = await auth();
  const id = session?.user?.id;
  return Boolean(id) && (session?.user?.actorId ?? id) === id;
}

/** Like requireUserId, but only the household owner may continue (budgets are owner-only). */
export async function requireOwnerId(): Promise<string> {
  const userId = await requireUserId();
  if (!(await isHouseholdOwnerSession())) throw new Error("Only the account owner can do this");
  return userId;
}

/** The signed-in person (not the household). Used to record who added something. */
export async function requireActorId(): Promise<string> {
  const session = await auth();
  const actorId = session?.user?.actorId ?? session?.user?.id;
  if (!actorId) throw new Error("Not authenticated");
  return actorId;
}

/** Every server action / query must call this to enforce ownership (rule 3). Returns the
 * household's data id, which is shared by everyone in the household. */
export async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}
