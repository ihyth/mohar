import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Db } from "./client";
import * as schema from "./schema";
import { seed } from "./seed";

/** Postgres inside Node, for development and tests. One program at a time. */
export async function openLocal(dir: string): Promise<Db> {
  if (!dir.startsWith("memory://")) mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  await seed(db);
  return db;
}
