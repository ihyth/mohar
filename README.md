# Mohar

Free stamp cards for cafes. A guest scans the poster at your counter and gets a stamp card on their phone, with no app and no sign-up. Your staff scan it and press one button. After 6, 8 or 10 visits, the guest gets their reward.

Mohar runs on your own computer. Your cards stay there.

**See it first:** [ihyth.github.io/mohar](https://ihyth.github.io/mohar/) shows how it works, and [the owner demo](https://ihyth.github.io/mohar/demo/) lets you click through the setup and owner screens with made-up numbers.

| Set up your cafe | See the numbers | Add your staff | Print the poster | The guest's card |
|---|---|---|---|---|
| ![Picking the cafe's colour during setup](docs/images/setup.jpg) | ![The numbers page with stamps per day](docs/images/numbers.jpg) | ![A staff member's sign-in link as a QR code](docs/images/staff.jpg) | ![The poster with the cafe's QR code](docs/images/poster.jpg) | ![A guest's stamp card on a phone](docs/images/guest-card.jpg) |

The owner screens above come from the demo, so the numbers are made up.

## What it does

- **Guests** open their card as a web page. No name or phone number is asked for. "Save to my WhatsApp" sends them the link, so they can find the card again.
- **Staff** scan the guest's card and press **Add stamp**. A card gets one stamp every 4 hours at most. When it's full, they press **Give the reward** and the card starts again.
- **You, the owner,** answer four questions to make your card, then print the poster, add staff, change the card and watch the numbers.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer, and [git](https://git-scm.com) (or use **Code → Download ZIP** on GitHub instead of the first line below).

```
git clone https://github.com/ihyth/mohar.git
cd mohar
npm install -g pnpm
pnpm install
pnpm local
```

The first start takes a minute or two. Then your browser opens on your setup link. Answer the four questions and your card is ready. Print the poster and put it on your counter.

The setup link has a secret in it, so nobody else on your Wi-Fi can set up your cafe first. If you close the page, open the link again from the window where Mohar is running.

Keep the window open while the cafe is open. Press Ctrl+C to stop. Next time, just run `pnpm local` in the `mohar` folder.

## What works on one computer

- **Guests' phones** open their card over your cafe's Wi-Fi, at the address `pnpm local` prints under "Phones on your Wi-Fi". The poster uses that address. Away from the cafe, the card won't load.
- **Stamping** works on the computer itself: press **Scan cards** and hold the guest's phone up to its camera. Phone cameras only work on a secure (https) address, so staff phones can't scan until Mohar is online.
- If the computer's Wi-Fi address changes, the poster stops working: print it again. To stop that happening, give the computer a fixed address in your router's settings.

## Good to know

- **Locked out?** Each time `pnpm local` starts, it prints an owner sign-in link. Open it on the same computer.
- **Your cards** are saved in the `.data` folder. To back them up, stop Mohar and copy that folder.
- **To start again from nothing,** stop Mohar and delete the `.data` folder. This deletes every card.
- **Settings**, put before `pnpm local`:
  - `PORT=3001` uses another port.
  - `MOHAR_DATA_DIR=/some/folder` saves cards somewhere else.
  - `PUBLIC_URL=https://cards.yourcafe.in` is the address for the poster and staff links once Mohar is online.
- `pnpm local --build` builds it again, if something looks out of date.

## Putting it online

Online, guests' cards work anywhere and staff can scan with their own phones. There's no step-by-step guide yet. Mohar is a Next.js app with a Postgres database: set `DATABASE_URL`, run `pnpm db:push`, then `pnpm build` and `pnpm start`, and set `PUBLIC_URL` to its https address. Also set `MOHAR_SIGNIN_CODE` to a long random secret (at least 20 letters and numbers), then open `/setup/<your secret>` to set up your cafe. Later, `/owner-signin/<your secret>` is your way back in. [docs/hosting.md](docs/hosting.md) has notes from a test on Cloudflare.

## Privacy

Mohar keeps a random card number and the times of each visit. No names, no phone numbers, and no location. Guests can read this, and delete their card, at `/privacy`. You run Mohar yourself, so the data never leaves your computer.

## For developers

```
pnpm dev          # development, with test tools at /dev/poster and made-up data (pnpm demo:data)
pnpm test         # tests
pnpm typecheck
pnpm site:build   # the GitHub Pages site (the *.site.tsx pages) into site-out/; stop pnpm local first
```

- [docs/spec.md](docs/spec.md): what is built and why. [DESIGN.md](DESIGN.md): the look. [PRODUCT.md](PRODUCT.md): who it is for.
- Next.js, TypeScript, Drizzle and Postgres. On your own computer the database is [PGlite](https://pglite.dev), in `.data/`.
- Google Wallet support is in the code but off until its keys are set (see `.env.example`). Apple Wallet isn't built.
- Every push to `main` rebuilds the GitHub Pages site (`.github/workflows/pages.yml`).

## Licence

MIT. See [LICENSE](LICENSE).
