# Mohar
Wallet-pass stamp cards and invites for Indian cafes. Apple Wallet + Google Wallet. No guest app.
Full spec: docs/spec.md. Where it differs from the original PDF, docs/spec.md wins.

## Stack
Next.js App Router, TypeScript strict, Drizzle + Postgres, passkit-generator, Google Wallet REST API, pnpm.

## Rules
- Pass serials are random 22-char ids. Never put phone numbers or names in a QR or URL.
- All stamp writes go through lib/stamp/service.ts in one DB transaction. Lock the pass row first,
  and insert the `wallet_update` rows in the same transaction. Send to the wallets after commit.
- Never delete a pass only because Apple sent an unregister call.
- Certificates and keys come from env vars only. Never commit anything in certs/.
- Design tokens live in styles/tokens.css. No raw hex in components.
- Font: Baloo 2 only, self-hosted.
- Look: a kolam on a red doorstep (DESIGN.md; docs/spec.md, Design). The cafe's colour goes through lib/colour.ts.
  Never go back to cream paper, serif headlines, terracotta, pink coupons or glossy balls.
- Staff screens: min touch target 72px, dark theme default.
- Money in INR. Copy in plain English, short sentences.
- In production each request opens its own database connection (Cloudflare can't share them). Always use `getDb()`.
- In pages, read `cookies()` before `getDb()`, or the build tries to prerender them without a database.
- Keep PGlite in lib/db/local.ts only, so it stays out of production builds.
- Every feature gets a test in tests/ named after its F-number in the spec.
- After changing lib/db/schema.ts, run `pnpm db:generate` and commit the migration.

## Commands
pnpm dev | pnpm test | pnpm typecheck | pnpm build | pnpm db:generate | pnpm db:push (needs DATABASE_URL)

pnpm stamp:add [serial] [--skip-cooldown] | pnpm stamp:redeem [serial] (need `pnpm dev`; default is the newest card)

pnpm staff:link "Name" (one-time join link) | pnpm staff:remove "Name" (signs them out everywhere). Need `pnpm dev`.

pnpm owner:link "Name" (one-time link to the dashboard at /dashboard) | pnpm demo:data (30 days of made-up cards for the test cafe, dev only). Need `pnpm dev`.

pnpm cf:build | pnpm cf:db | pnpm cf:preview (Cloudflare build on this computer, docs/hosting.md)

Dev-only pages: `/dev/poster` (guided try-out: scan, stamp, free coffee, then the staff scanner), `/dev/stamp` (KolamCard).
In `pnpm dev` there is no wait between stamps (lib/dev/no-wait.ts). `KEEP_WAIT=1` brings it back. Production always waits.
Without DATABASE_URL, dev saves to `.data/` (PGlite, one program at a time). Delete it to start fresh.
If new pages give 404 in dev, restart `pnpm dev`.

The home page's WhatsApp button needs `WHATSAPP_NUMBER` when the site is built.

## Status
Milestone 0 done, plus the guest card without Apple Wallet (docs/plan-guest-card.md, with known gaps).
Staff scanner done: `/join/<token>`, then `/scan`. Not yet tried on a real phone (the camera needs https).
Hosting: Cloudflare works, but plan on its $5 plan, not the free one (docs/hosting.md). Nothing is online yet.
Apple Wallet waits until the owner buys the developer account. 
The pilot uses the web card only: no Apple or Google Wallet work until the gate passes (docs/spec.md).
Before the gate, build only what the pilot needs: hosting, cafe setup. Owner screen: only the read-only dashboard (`/dashboard`, numbers only).
