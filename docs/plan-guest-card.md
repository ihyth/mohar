# Plan: get the card onto a guest's phone, without an Apple account

Dec 20, 2026. Status: steps 1 to 6 built. Not yet tried on a real phone, and the Google Wallet button is not yet tried with a real Google account.

**Goal:** you scan a QR poster with your own phone, get a card, and watch a stamp land on it. Cost: ₹0.

## Part 1: what we know

**No cafe owner, staff member or guest has been interviewed yet.** This is a synthesis of the product plan, desk research and your own feedback. Treat guest behaviour below as a guess until Part 4 is done.

| Finding | Where it comes from | How sure | What it means for this build |
|---|---|---|---|
| It isn't obvious how a card reaches a guest | You asked this after seeing the demo | One person, but the person who will be selling it | Show the whole journey on a real phone, not only the card |
| Apple Wallet needs a paid account before the business earns anything | You; Apple's $99/year fee | Certain | Web card for iPhones now. Apple later |
| Google Wallet can be tested free, but test cards say "[TEST ONLY]" and only reach accounts added by hand | Google's developer documents | High | Good for your own phone. Not for cafe guests until Google approves |
| Most guests will be on Android, and many may not have Google Wallet set up | The plan says Android. The wallet part is my assumption | Low | The web card must work fully by itself, on both kinds of phone |
| Guests may lose a web card, because it's only a page | My assumption | Medium | Scanning the poster again must bring back the same card |
| Free and cheap stamp-card tools already exist | Software listing sites | High | Speed and looks must win. Don't spend long on parts every tool has |
| A generic look puts people off | Your reaction to the first design | One person | Every new screen uses the coupon design |

### Who it's for
| Person | Needs from this build |
|---|---|
| Guest on Android | Card in two taps; Google Wallet as an extra |
| Guest on iPhone | Card in two taps; a way to find it again |
| You, visiting cafes | A demo that works on the owner's own phone |

We don't know how guests split between Android and iPhone, or how many use Google Wallet. Count both during cafe visits.

### What follows from this
1. **The web card is the main product for now,** and wallets are an add-on.
2. **One scan, one card.** A second scan on the same phone opens the existing card.
3. **Show the stamp landing live.** That is the moment that sells it.

## Part 2: what I'll build

```
Poster QR  ->  /c/test-cafe  ->  tap "Get my card"  ->  /p/<serial>
                card, reward,                           coupon + QR code
                consent line                            stamp lands live
                                                        "Add to Google Wallet" (when set up)
```

### Step 1: save real data on this Mac
- `lib/db/client.ts`: with no `DATABASE_URL`, development uses PGlite saved in `.data/` (git-ignored). Nothing to install.
- `lib/db/seed.ts`: adds a test cafe, outlet, card and staff member the first time. Delete `.data/` to start fresh.

### Step 2: stamping that can't go wrong
- `lib/stamp/service.ts`: add a stamp or redeem in one transaction. Locks the card first, uses the existing `lib/stamp/rules.ts`, logs the visit, and queues the Google update.
- `pnpm stamp:add <serial>` and `pnpm stamp:redeem <serial>`. They call a route on the dev server, because PGlite allows only one program at a time. That route doesn't exist in production.
- `--skip-cooldown` for testing, so you don't wait hours between stamps.

### Step 3: guest page, `/c/:slug`
- Coupon, reward, one button: **Get my card**. Consent line above the button, linked to `/privacy`.
- Creates a card with a random 22-character serial and logs the consent version. No name or phone number asked.
- A cookie remembers the card, so a second scan on the same phone and browser reopens it.

### Step 4: web card, `/p/:serial`
- The coupon with dated stamps, and a QR code large enough to scan across a counter.
- Checks for changes every few seconds while open. A new stamp plays the slam.
- A short tip for keeping it: scan the poster again, or add the page to the home screen.
- `/privacy`: what is stored in plain words, and a working **Delete my card** button.
- Hidden from search engines. Anyone with the link can see the card, so it never shows personal details.

### Step 5: test poster, `/dev/poster`
- A QR code pointing to this Mac's Wi-Fi address, with buttons to add a stamp or redeem. Development only.

### Step 6: Google Wallet button
- `lib/google/wallet.ts`: creates the card in Google Wallet and updates it after each stamp. Failed updates stay queued and are retried.
- The button stays hidden until the keys are in `.env`, so nothing looks broken.
- First version shows text such as "4 of 8". The picture with stamps comes later, because Google can only load images from a public web address.

Steps 1 to 5 need nothing from you. Step 6 can be written and partly tested now, but only proven once you have the Google account.

### Not in this build
Apple Wallet, staff scanner, owner screens, real sign-in, hosting, the event invite, A5 poster PDF.

## Part 3: how we'll know it works

**Automatic tests**
- F6: consent is logged; the consent line comes before the button; a second scan returns the same card.
- F8: cooldown holds, and two stamps sent at the same moment add only one.
- F11: redeeming starts a new cycle and clears the coupon.
- F15: the web card shows the right stamps; an unknown serial shows a clear "card not found" page.
- F5: the Google card data and signed link are correct, using a throwaway key.
- Deleting a card removes its visits and consent record.

**On your phones, over home Wi-Fi**
1. Open `/dev/poster` on this Mac and scan it with each phone.
2. Get the card in two taps.
3. Run `pnpm stamp:add` and see the stamp land within 10 seconds.
4. Fill the card, redeem it, and see it reset.
5. Scan the poster again and get the same card back.

**Limit:** this works only on your own Wi-Fi. To show it on a cafe owner's phone it needs to be put online, which I'd do as the next small step.

## Part 4: what to ask real people

Take the demo on your first 5 cafe visits. Write down what they do, not only what they say.

**Owners:** How do you reward regulars today? What went wrong with the last thing you tried? Who would do the stamping at 6 pm on a Saturday?

**Guests (at least 10, with the owner's permission):** Hand them the poster and say only "get the card". Note:
- Android or iPhone, and whether Google Wallet is already set up
- Whether they got the card without help, and where they stopped
- Whether they could find the card again 10 minutes later

**These answers change the plan:**
| If we see | Then |
|---|---|
| Fewer than 7 of 10 get the card without help | Fix the guest page before building anything else |
| Fewer than 5 of 10 can find it again | Get Apple and Google Wallet working sooner |
| Most Android guests have no Google Wallet | Keep the web card as the main card |
| iPhone guests are common and lose the web card | That is when the $99 Apple account is worth it |

Ten people is enough to spot big problems, not to prove demand. The pilot gate in `docs/spec.md` still decides whether to build the rest.

## What you need to do
- **Now:** nothing.
- **For step 6:** open the free Google Wallet issuer account and add your own Google account as a test user. I'll guide you through the keys. They go in `.env`, never in chat or GitHub.
- **Later, only if Part 4 says so:** the Apple Developer account.

## Known gaps, to fix before real guests use it
- **Page weight:** the first load is about 290 KB, over the 150 KB target. About 180 KB is the Next.js framework and 104 KB is the font. The page and the Get my card button work before either arrives.
- **Unused cards:** nothing deletes cards after 180 days yet. The privacy page says cards are kept until the guest deletes them, which is true today.
- **Privacy wording** is a draft and needs a proper review.
- **Limits:** nothing stops someone creating thousands of cards. Needed before this goes online.
- **Simultaneous stamps:** tested on the local database, which runs one change at a time. Test again on hosted Postgres.

## Change to the original order
This brings forward part of Milestone 4 (guest pages, web card) and part of Milestone 2 (Google updates). It's worth doing before the pilot because it gives you something real to show cafes. The staff scanner and owner screens still wait for the pilot gate.
