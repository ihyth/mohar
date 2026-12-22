# Mohar spec

Taken from the product plan PDF (Dec 20, 2026), with corrections. **[changed]** marks every place this differs from the PDF.

## Scope
- v1: one card type (stamp card), one invite type (event), QR stamping, live pass updates, lock-screen nearby card, owner dashboard.
- Not in v1: POS links, NFC, points, guest app, paid campaigns.

## Flows

**Owner:** sign in, add business (name, logo, outlet), design the card, preview, publish, get an A5 QR poster and WhatsApp link. Optionally create an invite. Invite staff.

**Staff:** open the scanner, point at the guest's QR, see "4 of 8 · last visit 6 days ago", tap **Add stamp** or **Give the reward**. Blocked cases say why: "Already stamped 40 min ago", "Card from another cafe", "Card removed".

**Guest:** scan the counter QR or tap the link, see card, reward and consent line, add to wallet. At an event the first scan turns the invite into a stamp card with stamp 1. Each visit updates the card. A full card is redeemed and resets to 0 with a cycle count.

## Features (v1)
| # | Feature | Acceptance test |
|---|---|---|
| F1 | Sign-in **[changed, built]** | No passwords. Setup signs in the first owner; it needs the secret setup link `pnpm local` opens (or `MOHAR_SIGNIN_CODE` online), so another device on the Wi-Fi can't claim the cafe first. Owners add staff and other owners from `/owner/staff`, each with a one-time join link. `pnpm local` prints a rescue link (`/owner-signin/<code>`) for a locked-out owner. Session lasts 30 days |
| F2 | Business and outlets **[changed, built]** | One cafe per install, set up once at `/setup`, with one area. More outlets and map pins wait |
| F3 | Card designer **[built]** | `/setup` and `/owner/card`: changing the colour, reward or stamp count updates the card preview at once. The stamp count is locked once guests have cards |
| F4 | Apple pass (.pkpass, store card) | Adds on an iPhone from the landing page |
| F5 | Google pass (LoyaltyClass + Object) | Save link adds the card on Android |
| F6 | Guest landing with consent | Right wallet button first by device; consent line visible before add |
| F7 | Staff scanner PWA | Scan to card state in under 2 s on a mid Android phone |
| F8 | Stamp with rules | One stamp per pass per 4 hours (owner can set 1 to 24); each logged with staff id |
| F9 | Live pass update | Stamp shows on both phones within 10 s |
| F10 | Change message | Lock-screen note reads "N of M stamps" on each update |
| F11 | Reward and reset | Full card shows Give the reward; redeem resets to 0 and adds a cycle |
| F12 | Invite becomes a stamp card | First door scan flips the pass to a stamp card with stamp 1 |
| F13 | Share kit **[changed, built]** | `/owner/poster`: an A5 poster to print (or save as PDF from the print box), with the QR to `/c/<slug>`. Staff links go out by WhatsApp from `/owner/staff` |
| F14 | Owner home **[built]** | `/dashboard`, the Numbers tab of the owner screens. Today: new cards, stamps, free rewards. 7 or 30 days: stamps per day, busy hours (Indian time), where cards get to, who stamped, latest 10. Numbers only, never guest details |
| F15 | Web card **[added]** | `/p/:serial` shows the card and the same QR for guests without a working wallet |

v1.1: campaign messages (max 1 a week), UPI autopay plans, manager role, referral stamp, Tamil and Hindi.

## Pass lifecycle
Stored states: `invited`, `active`, `full`, `removed`. "Redeemed" is momentary (`full` to `active`, stamps 0, cycles + 1), so it is not stored.

Removal **[changed]**: an Apple unregister call can also mean the guest turned off updates or removed one of several devices, so it never deletes a pass by itself. A pass becomes `removed` after 180 days with no visit, or when the guest asks. Its data is deleted within 30 days. Google save/delete callbacks are recorded the same way. Confirm both behaviours in Milestone 2.

Apple cannot change a pass's style after issue, so an invite is a store card with event details in its fields and no stamp row. The first scan re-renders it with stamps. Prove this on real phones in Milestone 2 before building F12.

## Stamp sequence
1. Scanner reads the QR and gets the serial.
2. `POST /api/stamp {serial}` with the staff session. The outlet comes from the session **[added]**.
3. In one transaction **[changed]**: lock the pass row, run `checkScan` (`lib/stamp/rules.ts`), insert `visit`, update `pass`, insert `wallet_update` rows.
4. Reply to the scanner in under 1 s.
5. After commit: send the empty APNs push to each registered device and PATCH the Google object. Failures stay in `wallet_update` and are retried.

Redeeming keeps the last stamp time, so a guest cannot redeem and collect a new stamp on the same visit.

## Data model
See `lib/db/schema.ts`. Added to the PDF's tables: `session`, `staff_invite`, `staff.removed_at`, `wallet_update`, `card.slug`, `invite.slug`, `staff.email`, `pass.last_stamp_at`, `pass.created_at`.

## API
- Apple web service (paths fixed by Apple): POST and DELETE `/v1/devices/:device/registrations/:passType/:serial`; GET `/v1/devices/:device/registrations/:passType?passesUpdatedSince=`; GET `/v1/passes/:passType/:serial`; POST `/v1/log`
- Guest: GET `/c/:slug`, `/i/:slug`, `/p/:serial`; POST `/api/passes`
- Staff: POST `/api/stamp`, `/api/redeem`; GET `/api/passes/:serial`
- Owner: CRUD on `/api/cards`, `/api/outlets`, `/api/invites`, `/api/staff`; GET `/api/stats`

## Design: a kolam on the doorstep **[changed]**
Two earlier looks were dropped because they felt generic: cream paper with serif type, and a pink coupon on grey. The full system is in `DESIGN.md`.

1. The stamp is the hero: each visit draws the line round one more dot and drops a heap of powder with the date on it. Nothing else competes with it.
2. Counter speed first: staff screens are read at arm's length, in sun, one-handed. They barely move.
3. The cafe's brand, not ours, on guest pages: the whole page is the cafe's colour.
4. Honest, plain words: "3 more for a free filter coffee".
5. Works on a ₹8,000 Android phone: aim for 150 KB first load (the home page is about 230 KB now).

Values are in `styles/tokens.css`.
- Colour: hibiscus-red ground, white line, turmeric, white and leaf-green powder, maroon print. `lib/colour.ts` works out readable text, line and powder colours from the cafe's one colour.
- Type: Baloo 2 only, round and heavy.
- The line is always one thick stroke with a little thickness and shadow. Powder is matte and speckled, never glossy.
- The stamp moment: the line loops, the powder lands, grains scatter. A full card grows petals. A redeemed card is swept away. With reduced motion, fade only.

### Components
- Button: one solid colour, presses in slightly. Scanner buttons are at least 72px.
- KolamCard: 6, 8 or 10 dots in two rows; the last shows the reward. Empty, stamped, just stamped, full, swept.
- Scanner sheet: dark while deciding, green when stamped, yellow when blocked. One sentence, one action.

### Wallet artwork
- Apple: logo 160 x 50 pt, strip 375 x 144 pt with the stamp row baked in (@2x, @3x), background is the cafe colour. Primary field "5 of 8", secondary reward. Back: outlets, terms, remove-card help.
- Google: program logo, hero image with the same stamp row, `loyaltyPoints.label` = "Stamps".
- Wallet images use stamps without dates, so one image per card and stamp count can be cached **[changed]**. Check current sizes with Apple and Google in Milestone 1.

## Screens
**Guest**
- G1 `/c/:slug`: cafe-colour hero, tilted PassPreview, reward line, one wallet button (other as a text link), consent line, optional name and phone behind "Add my name".
- G2 `/i/:slug`: same, with event name, date and venue; "Save my invite". Shows the stamp card after the event.
- G3 Added: stamp lands on "Saved"; "Show this to the staff".
- Web card, finding it again **[added]**: "Save to my WhatsApp" sends the card link to the guest's own chat. Opening that link on a phone that doesn't have the card asks "Is this your card?" before keeping it. If the phone has another card for the same cafe, "Open my other card" comes first.
- G4 Privacy and remove: what is stored and how to delete it.

**Staff (PWA, dark)**
- S1 Join or sign in; cafe and outlet picker if several.
- S2 Scanner: full-screen camera, outlet and staff name at top, torch bottom-left. **[changed]** No "Type code": codes are 22 characters, too long to type.
- S3 Result sheet: large KolamCard, state line, one 72px button. Returns to the scanner after 1.5 s. Errors replace the button with one sentence on a red band.

**Owner (light)** **[changed]** Built as one setup flow and four tabs: Numbers (O2), Card (O3), Staff and Poster (O4). Settings (O5) waits.
- O1 Onboarding: business, outlet, card; ends on Share.
- O2 Home: three StatTiles, recent visits, "Share card".
- O3 Card designer: controls left, live previews right.
- O4 Share kit: poster preview, PDF, WhatsApp link.
- O5 Settings: outlets, staff, invites, plan.

## Privacy (DPDP Rules 2025)
- The cafe is the data fiduciary; Mohar is its processor.
- Store only a random serial and visit times. Name and phone are optional and off by default.
- Show the consent notice before the wallet button. Log its version per pass.
- Guest location is never sent to the server.

## Milestones
| # | Build | Done when |
|---|---|---|
| 0 | Scaffold, schema, tokens, KolamCard | `/dev/stamp` shows the stamp animation |
| 1 | One Apple pass and one Google pass, by script | Both cards are on real phones. Then request Google publishing access |
| 2 | Live updates, retry queue, `stamp:add` CLI, invite flip | Both cards change within 10 s |
| Gate | Cafe pilot on our own web card, no wallets **[changed]** | See below |
| 3 | Staff scanner S1 to S3 | Scan to stamp in under 5 s |
| 4 | Guest pages G1 to G4, web card **[order changed]** | A stranger adds a card unaided |
| 5 | Owner app O1 to O5 **[order changed]** | A friend sets up in under 10 minutes |
| 6 | Rate limits, error tracking, backups, deploy, phone OTP, billing | Every acceptance test passes |

**Open source (decided Dec 22, 2026):** Mohar is now a hobby project on GitHub under the MIT licence. Anyone can download it and run it on their own computer with `pnpm local`: one cafe per install, saved in `.data/`. GitHub Pages shows a showcase and a demo of the owner screens with made-up numbers (the `*.site.tsx` pages). The pilot, the gate and pricing below are paused, and there is no "message us" button any more.

**Pilot (decided Dec 20, 2026, paused Dec 22):** web card only. Apple and Google Wallet wait until after the gate. The pilot therefore needs a basic staff scanner, hosting and cafe setup before the gate; only the read-only owner dashboard (F14) was added, at the owner's request. Card designer, settings and sign-up still wait.

**Gate (all must hold):** 2 of 3 pilot cafes still stamp in week 4 and pay for the next month; at least 30% of guests asked get the web card; at least 5 other cafes say yes at ₹999/month, or one chain deal.

Google demo-mode passes show "[TEST ONLY]" and only reach accounts added by hand, so they cannot be used with real cafe guests **[changed]**.
