import { and, asc, eq, isNull, lte } from "drizzle-orm";
import { getDb, type Db } from "../db/client";
import { pass, walletUpdate } from "../db/schema";
import { getPass } from "../pass/service";
import { googleApi, googleConfig, updateGoogle, type GoogleApi, type GoogleConfig } from "./wallet";

/** Sends queued changes. Each sends the latest state, so sending twice is harmless. */
export async function sendDueUpdates(db: Db, config: GoogleConfig, api: GoogleApi, now = new Date()) {
  const due = await db
    .select({ id: walletUpdate.id, attempts: walletUpdate.attempts, serial: pass.serial })
    .from(walletUpdate)
    .innerJoin(pass, eq(walletUpdate.passId, pass.id))
    .where(and(isNull(walletUpdate.doneAt), eq(walletUpdate.provider, "google"), lte(walletUpdate.nextAttemptAt, now)))
    .orderBy(asc(walletUpdate.createdAt))
    .limit(20);

  for (const item of due) {
    const attempts = item.attempts + 1;
    try {
      const view = await getPass(db, item.serial);
      if (view) await updateGoogle(config, api, view);
      await db.update(walletUpdate).set({ attempts, doneAt: now, lastError: null }).where(eq(walletUpdate.id, item.id));
    } catch (error) {
      // 30 s, 1 min, 2 min ... up to 6 hours apart.
      const wait = Math.min(30_000 * 2 ** (attempts - 1), 6 * 3_600_000);
      await db
        .update(walletUpdate)
        .set({ attempts, nextAttemptAt: new Date(now.getTime() + wait), lastError: String(error).slice(0, 500) })
        .where(eq(walletUpdate.id, item.id));
    }
  }
}

/** Does nothing until Google Wallet is set up. */
export async function flushGoogleUpdates() {
  const config = googleConfig();
  if (config) await sendDueUpdates(await getDb(), config, googleApi(config));
}
