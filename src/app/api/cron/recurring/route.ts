import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { todayIST } from "@/lib/dates";
import { generateDueTransactions } from "@/lib/recurring/queries";

// Called once a day by Vercel Cron (see vercel.json). Vercel sends
// `Authorization: Bearer $CRON_SECRET`; anyone else gets 401.
function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return new Response("Unauthorized", { status: 401 });

  const created = await generateDueTransactions(todayIST());
  if (created > 0) {
    revalidatePath("/transactions");
    revalidatePath("/");
  }
  return Response.json({ created });
}
