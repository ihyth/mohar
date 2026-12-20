import { mkdirSync } from "node:fs";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { default: postgres } = await import("postgres");
    return drizzle(postgres(url), { schema });
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set. See .env.example.");
  return openLocal(".data/pglite");
}

/** Postgres inside Node, for development and tests. One program at a time. */
export async function openLocal(dir: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { seed } = await import("./seed");
  if (!dir.startsWith("memory://")) mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  await seed(db);
  return db;
}

// Kept on globalThis because dev reloads modules, and PGlite must open only once.
const store = globalThis as typeof globalThis & { moharDb?: Promise<Db> };

/** Connects on first use, so builds don't need a database. */
export function getDb(): Promise<Db> {
  return (store.moharDb ??= connect().catch((error: unknown) => {
    store.moharDb = undefined;
    throw error;
  }));
}

/** For tests. */
export function setDb(db: Db) {
  store.moharDb = Promise.resolve(db);
}
