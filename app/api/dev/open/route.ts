import { getDb } from "@/lib/db/client";
import { openCard } from "@/lib/dev/open-card";
import { getPass } from "@/lib/pass/service";

/** The card that is open on a phone right now, or null. Does not exist in production. */
export async function GET() {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const serial = openCard();
  return Response.json(serial ? await getPass(await getDb(), serial) : null, { headers: { "Cache-Control": "no-store" } });
}
