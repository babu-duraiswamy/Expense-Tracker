/**
 * Household rules (F-AUTH-02). The owner (AUTH_USER_EMAIL) holds the shared data; anyone else
 * who is allowed to sign in joins the owner's household and sees the same data.
 * If no owner email is configured, everyone keeps their own data (the old single-user behaviour).
 */
export function isHouseholdOwner(email: string, ownerEmail: string | undefined): boolean {
  const owner = ownerEmail?.trim().toLowerCase();
  if (!owner) return true;
  return email.trim().toLowerCase() === owner;
}

/**
 * Whose entries to show. With two or more people the default is the signed-in person's own;
 * "both" (or one person alone in the household) means no restriction (undefined).
 */
export function resolvePerson(
  peopleIds: string[],
  actorId: string,
  by?: string,
): string | undefined {
  if (peopleIds.length < 2 || by === "both") return undefined;
  if (by && peopleIds.includes(by)) return by;
  return actorId;
}

/** "Priya Sharma" → "Priya"; falls back to the part of the email before the "@". */
export function shortName(name: string | null | undefined, email: string): string {
  const first = name?.trim().split(/\s+/)[0];
  return first || email.split("@")[0]!;
}
