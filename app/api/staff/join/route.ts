import { join } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { seeOther, staffCookie } from "@/lib/http";

/** "Start stamping". A tap, not a page view, so link previews can't use up the link. */
export async function POST(request: Request) {
  const token = String((await request.formData()).get("token") ?? "");
  const joined = await join(await getDb(), token);
  if (!joined) return seeOther(`/join/${encodeURIComponent(token || "-")}`);
  // Owners come to see how the cafe is doing; staff come to stamp.
  return seeOther(joined.role === "owner" ? "/dashboard" : "/scan", staffCookie(joined.token, joined.expiresAt));
}
