import { eq, isNull, or, type SQL } from "drizzle-orm";
import { schema } from "@/db";

/**
 * Restricts transactions to one person's entries (the mine / hers switch, F-AUTH-02).
 * Older rows have no creator; they belong to the household owner, whose id is `dataId`.
 * Returns undefined (no restriction) when `personId` is not set.
 */
export function personCondition(dataId: string, personId?: string): SQL | undefined {
  if (!personId) return undefined;
  return personId === dataId
    ? or(eq(schema.transactions.createdBy, dataId), isNull(schema.transactions.createdBy))
    : eq(schema.transactions.createdBy, personId);
}
