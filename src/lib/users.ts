import { eq, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { seedDefaultCategories } from "@/lib/categories/queries";
import { isHouseholdOwner, shortName } from "@/lib/household";

async function findOrCreate(email: string, name?: string | null): Promise<{ id: string }> {
  const [existing] = await db
    .select({ id: schema.users.id, name: schema.users.name })
    .from(schema.users)
    .where(eq(sql`lower(${schema.users.email})`, email.toLowerCase()));
  if (existing) {
    if (!existing.name && name) {
      await db.update(schema.users).set({ name }).where(eq(schema.users.id, existing.id));
    }
    return existing;
  }
  const [created] = await db
    .insert(schema.users)
    .values({ email, name: name ?? null })
    .returning({ id: schema.users.id });
  return created!;
}

/**
 * Creates the user row on sign-in. `id` is the person; `dataId` is whose data they use:
 * themselves if they are the owner, otherwise the household owner (F-AUTH-02).
 */
export async function ensureUser(
  email: string,
  name?: string | null,
): Promise<{ id: string; dataId: string }> {
  const ownerEmail = process.env.AUTH_USER_EMAIL;
  const user = await findOrCreate(email, name);

  if (isHouseholdOwner(email, ownerEmail)) {
    await seedDefaultCategories(user.id);
    return { id: user.id, dataId: user.id };
  }

  const owner = await findOrCreate(ownerEmail!);
  await seedDefaultCategories(owner.id);
  await db
    .update(schema.users)
    .set({ householdOwnerId: owner.id })
    .where(eq(schema.users.id, user.id));
  return { id: user.id, dataId: owner.id };
}

export type HouseholdMember = { id: string; name: string | null; email: string };

/** The owner plus everyone who shares their data. `dataId` is the household's data id. */
export async function listHouseholdMembers(dataId: string): Promise<HouseholdMember[]> {
  return db
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email })
    .from(schema.users)
    .where(or(eq(schema.users.id, dataId), eq(schema.users.householdOwnerId, dataId)))
    .orderBy(sql`${schema.users.id} <> ${dataId}`, schema.users.createdAt);
}

export type PersonOption = { id: string; name: string; isMe: boolean };

/** People for the mine / hers / both switch. Empty when only one person uses the household. */
export async function listPeople(dataId: string, actorId: string): Promise<PersonOption[]> {
  const members = await listHouseholdMembers(dataId);
  if (members.length < 2) return [];
  return members.map((m) => ({
    id: m.id,
    name: m.id === actorId ? "Me" : shortName(m.name, m.email),
    isMe: m.id === actorId,
  }));
}
