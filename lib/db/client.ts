import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { after } from "next/server";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// Kept on globalThis because dev reloads modules, and PGlite must open only once.
const store = globalThis as typeof globalThis & { moharDb?: Promise<Db> };
const onCloudflare = () => globalThis.navigator?.userAgent === "Cloudflare-Workers";
const perRequest = new WeakMap<object, Db>();

/** Connects on first use, so builds don't need a database. */
export function getDb(): Promise<Db> {
  if (onCloudflare()) return connectForRequest();
  return (store.moharDb ??= connect().catch((error: unknown) => {
    store.moharDb = undefined;
    throw error;
  }));
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) return drizzle(postgres(url), { schema });
  // On your own computer (`pnpm dev` or `pnpm local`), cards are saved in .data/.
  // Hosted builds fix MOHAR_LOCAL_DB to "", so bundlers drop this branch, and PGlite with it.
  if (process.env.NODE_ENV !== "production" || process.env.MOHAR_LOCAL_DB === "1") {
    const { openLocal } = await import("./local");
    return openLocal(process.env.MOHAR_DATA_DIR ?? ".data/pglite");
  }
  throw new Error("DATABASE_URL is not set. See .env.example.");
}

/** Cloudflare doesn't let requests share a connection: one each, closed after the reply. */
async function connectForRequest(): Promise<Db> {
  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { ctx } = getCloudflareContext();
  const open = perRequest.get(ctx);
  if (open) return open;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  // No prepared statements or type lookup: fewer round trips, and safe behind Neon's pooler.
  const client = postgres(url, { max: 1, prepare: false, fetch_types: false });
  const db = drizzle(client, { schema });
  perRequest.set(ctx, db);
  after(() => client.end({ timeout: 1 }));
  return db;
}

/** For tests. */
export function setDb(db: Db) {
  store.moharDb = Promise.resolve(db);
}
