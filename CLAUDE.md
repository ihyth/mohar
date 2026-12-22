# Mohar
Free web stamp cards for Indian cafes. No guest app. Open source (MIT): anyone downloads it and runs it on their own computer.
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
pnpm local (real use on this computer: builds if needed, saves to .data/, prints a secret setup link on first run and an owner sign-in link) | pnpm local --build

pnpm dev | pnpm test | pnpm typecheck | pnpm build | pnpm db:generate | pnpm db:push (needs DATABASE_URL)

pnpm site:build (GitHub Pages site into site-out/; refuses while `pnpm local` runs, because Next.js also writes in .next)

pnpm stamp:add [serial] [--skip-cooldown] | pnpm stamp:redeem [serial] (need `pnpm dev`; default is the newest card)

pnpm staff:link "Name" (one-time join link) | pnpm staff:remove "Name" (signs them out everywhere). Need `pnpm dev`.

pnpm owner:link "Name" (one-time owner link) | pnpm demo:data (30 days of made-up cards for the test cafe, dev only). Need `pnpm dev`.

pnpm cf:build | pnpm cf:db | pnpm cf:preview (Cloudflare build on this computer, docs/hosting.md)

Dev-only pages: `/dev/poster` (guided try-out: scan, stamp, free coffee, then the staff scanner), `/dev/stamp` (KolamCard). They make the test cafe if it's missing.
In `pnpm dev` there is no wait between stamps (lib/dev/no-wait.ts). `KEEP_WAIT=1` brings it back. Production always waits.
Without DATABASE_URL, dev and `pnpm local` save to `.data/` (PGlite, one program at a time). Delete it to start fresh; `/` then goes to setup.
Setup needs the secret in its link (`/setup/<MOHAR_SIGNIN_CODE>`), checked in the page and again in the action, so nobody else on the Wi-Fi can make themselves owner. To try setup in `pnpm dev`, start it with `MOHAR_SIGNIN_CODE` set to 20+ characters.
If new pages give 404 in dev, restart `pnpm dev`.

Two builds from one project: the app, and with `MOHAR_SITE=1` a static GitHub Pages site where only `*.site.tsx` files are pages (showcase at `/`, owner demo at `/demo/`, sample data in the browser). Owner screens live in `components/owner/` so both use them.

## Status
Open source since Dec 22, 2026: MIT, `pnpm local` for real use, GitHub Pages for the showcase and demo (`.github/workflows/pages.yml`).
Built: guest web card, staff scanner (`/join/<token>`, then `/scan`), first-run setup (`/setup`), owner tabs (Numbers `/dashboard`, Card, Staff, Poster under `/owner/`).
One cafe per install. Staff phones can't scan over plain Wi-Fi (the camera needs https); the computer's own camera works at localhost.
Hosting online is optional and not set up (docs/hosting.md). Apple Wallet isn't built; Google Wallet stays off until its keys are set.
The pilot gate in docs/spec.md is paused.
