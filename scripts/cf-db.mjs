// A throwaway Postgres for trying the Cloudflare build on this computer: pnpm cf:db
// Lives in memory, so it starts fresh each time. All connections share one session,
// so requests at the same moment can fail here. That is this tool, not the app. Prints a staff join link.
import { createHash, randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const db = new PGlite("memory://");
await migrate(drizzle(db), { migrationsFolder: "drizzle" });

const token = randomBytes(32).toString("base64url");
await db.exec(`
  with cafe as (insert into business (name) values ('Test Cafe') returning id),
  place as (insert into outlet (business_id, name, lat, lng, address) select id, 'Adyar', 13.0067, 80.2574, 'Adyar, Chennai' from cafe),
  design as (insert into card (business_id, slug, title, brand_colour, text_colour, reward_text)
    select id, 'test-cafe', 'Test Cafe stamp card', '#f6afbc', '#0e3b2e', 'Free filter coffee' from cafe),
  person as (insert into staff (business_id, name, role) select id, 'Asha', 'staff' from cafe returning id)
  insert into staff_invite (staff_id, token_hash, expires_at)
    select id, '${createHash("sha256").update(token).digest("hex")}', now() + interval '7 days' from person;
`);

await new PGLiteSocketServer({ db, port: 54329, host: "127.0.0.1", maxConnections: 50 }).start();
console.log(`Database ready. Now run \`pnpm cf:preview\`, then open:
Guest  http://localhost:8787/c/test-cafe
Staff  http://localhost:8787/join/${token}`);
