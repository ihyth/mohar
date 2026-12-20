# Mohar spec

Taken from the product plan PDF (Dec 20, 2026), with corrections. **[changed]** marks every place this differs from the PDF.

## Scope
- v1: one card type (stamp card), one invite type (event), QR stamping, live pass updates, lock-screen nearby card, owner dashboard.
- Not in v1: POS links, NFC, points, guest app, paid campaigns.

## Flows

**Owner:** sign in, add business (name, logo, outlet), design the card, preview, publish, get an A5 QR poster and WhatsApp link. Optionally create an invite. Invite staff.

**Staff:** open the scanner, point at the guest's QR, see "4 of 8 · last visit 6 days ago", tap **Add stamp** or **Redeem reward**. Blocked cases say why: "Already stamped 40 min ago", "Card from another cafe", "Card removed".

**Guest:** scan the counter QR or tap the link, see card, reward and consent line, add to wallet. At an event the first scan turns the invite into a stamp card with stamp 1. Each visit updates the card. A full card is redeemed and resets to 0 with a cycle count.

## Features (v1)
| # | Feature | Acceptance test |
|---|---|---|
| F1 | Sign-in **[changed]** | Pilot: owner signs in by email, staff join by a one-time link. No password. Session lasts 30 days. Phone OTP comes in Milestone 6 |
| F2 | Business and outlets | Up to 10 outlets with map pin; each saves lat, lng |
| F3 | Card designer | Changing colour or stamp count updates both previews instantly |
| F4 | Apple pass (.pkpass, store card) | Adds on an iPhone from the landing page |
| F5 | Google pass (LoyaltyClass + Object) | Save link adds the card on Android |
| F6 | Guest landing with consent | Right wallet button first by device; consent line visible before add |
| F7 | Staff scanner PWA | Scan to card state in under 2 s on a mid Android phone |
| F8 | Stamp with rules | One stamp per pass per 4 hours (owner can set 1 to 24); each logged with staff id |
| F9 | Live pass update | Stamp shows on both phones within 10 s |
| F10 | Change message | Lock-screen note reads "N of M stamps" on each update |
| F11 | Reward and reset | Full card shows Redeem; redeem resets to 0 and adds a cycle |
| F12 | Invite becomes a stamp card | First door scan flips the pass to a stamp card with stamp 1 |
| F13 | Share kit | A5 QR poster PDF; WhatsApp link with preview image |
| F14 | Owner home | Today: adds, stamps, redemptions. Last 30 days: returning guests |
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

## Design: a coffee coupon on a steel counter **[changed]**
The PDF's "ink stamp on a cafe ledger" look (cream paper, serif, terracotta) was dropped: it looked generic.

1. The stamp is the hero: a real rubber stamp with the cafe's name round the ring and the visit date in the middle. It lands crooked, with patchy ink. Nothing else competes with it.
2. Counter speed first: staff screens are read at arm's length, in sun, one-handed.
3. The cafe's brand, not ours, on guest pages.
4. Honest, plain words: "3 more for a free filter coffee".
5. Works on a ₹8,000 Android phone: pages under 150 KB first load.

Values are in `styles/tokens.css`.
- Colour: steel-grey counter, coupon paper (the cafe's colour), bottle-green print, violet stamp ink. Violet is only for stamps and the main button. Dark theme is bottle green; the coupon stays the same.
- The cafe colour is a paper tint, so it must be light enough for green print and violet ink (4.5:1). The card designer uses a dark brand colour as the print colour instead.
- Type: Anek Latin only, heavy and narrow for headlines and numbers. Anek Tamil, Kannada and Devanagari match it.
- Shape: printed boxes and punched edges. No shadows, pills or floating cards. Buttons have 4px corners.
- Focus: 3px outline in the action colour.
- The stamp moment: 320 ms slam, the coupon dips as it lands, 30 ms vibration on Android. With reduced motion, fade only.

### Components
- Button: primary, secondary, ghost, danger. Min height 48, scanner 72.
- StampGrid: the coupon. 6, 8 or 10 numbered boxes; the last shows the reward. Empty, stamped, just stamped, full.
- RubberStamp: cafe, place and date. Without a date it shows a tumbler.
- PassPreview: apple, google; invite, active, full.
- ScanResult: ok, cooldown, wrong-cafe, removed, full. Colour band, one sentence, one action.
- Field (label always above), StatTile, Toast (4 s), Sheet, EmptyState.

### Wallet artwork
- Apple: logo 160 x 50 pt, strip 375 x 144 pt with the stamp row baked in (@2x, @3x), background is the cafe colour. Primary field "5 of 8", secondary reward. Back: outlets, terms, remove-card help.
- Google: program logo, hero image with the same stamp row, `loyaltyPoints.label` = "Stamps".
- Wallet images use stamps without dates, so one image per card and stamp count can be cached **[changed]**. Check current sizes with Apple and Google in Milestone 1.

## Screens
**Guest**
- G1 `/c/:slug`: cafe-colour hero, tilted PassPreview, reward line, one wallet button (other as a text link), consent line, optional name and phone behind "Add my name".
- G2 `/i/:slug`: same, with event name, date and venue; "Save my invite". Shows the stamp card after the event.
- G3 Added: stamp lands on "Saved"; "Show this at the counter".
- G4 Privacy and remove: what is stored and how to delete it.

**Staff (PWA, dark)**
- S1 Join or sign in; cafe and outlet picker if several.
- S2 Scanner: full-screen camera, outlet and staff name at top, torch bottom-left. **[changed]** No "Type code": codes are 22 characters, too long to type.
- S3 Result sheet: large StampGrid, state line, one 72px button. Returns to the scanner after 1.5 s. Errors replace the button with one sentence on a red band.

**Owner (light)**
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
| 0 | Scaffold, schema, tokens, StampGrid | `/dev/stamp` shows the stamp animation |
| 1 | One Apple pass and one Google pass, by script | Both cards are on real phones. Then request Google publishing access |
| 2 | Live updates, retry queue, `stamp:add` CLI, invite flip | Both cards change within 10 s |
| Gate | Cafe pilot on our own web card, no wallets **[changed]** | See below |
| 3 | Staff scanner S1 to S3 | Scan to stamp in under 5 s |
| 4 | Guest pages G1 to G4, web card **[order changed]** | A stranger adds a card unaided |
| 5 | Owner app O1 to O5 **[order changed]** | A friend sets up in under 10 minutes |
| 6 | Rate limits, error tracking, backups, deploy, phone OTP, billing | Every acceptance test passes |

**Pilot (decided Dec 20, 2026):** web card only. Apple and Google Wallet wait until after the gate. The pilot therefore needs a basic staff scanner, hosting and cafe setup before the gate; owner screens still wait.

**Gate (all must hold):** 2 of 3 pilot cafes still stamp in week 4 and pay for the next month; at least 30% of guests asked get the web card; at least 5 other cafes say yes at ₹999/month, or one chain deal.

Google demo-mode passes show "[TEST ONLY]" and only reach accounts added by hand, so they cannot be used with real cafe guests **[changed]**.
