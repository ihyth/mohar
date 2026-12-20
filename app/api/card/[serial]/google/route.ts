import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { pass } from "@/lib/db/schema";
import { googleApi, googleConfig, saveToGoogle, saveUrl } from "@/lib/google/wallet";
import { seeOther } from "@/lib/http";
import { getPass } from "@/lib/pass/service";

/** "Add to Google Wallet": creates the card at Google, then opens Google's save page. */
export async function POST(_: Request, { params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const config = googleConfig();
  const db = await getDb();
  const view = await getPass(db, serial);
  if (!config || !view) return new Response("Not found", { status: 404 });
  try {
    const id = await saveToGoogle(config, googleApi(config), view);
    await db.update(pass).set({ googleObjectId: id }).where(eq(pass.serial, serial));
  } catch (error) {
    console.error("Google Wallet save failed", error);
    return seeOther(`/p/${serial}?wallet=failed`);
  }
  return seeOther(saveUrl(config, view));
}
