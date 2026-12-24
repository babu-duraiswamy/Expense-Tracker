import { auth } from "@/auth";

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
