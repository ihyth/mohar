import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  return drizzle(postgres(url), { schema });
}

let db: ReturnType<typeof connect> | undefined;

/** Connects on first use, so builds and tests don't need a database. */
export function getDb() {
  return (db ??= connect());
}
