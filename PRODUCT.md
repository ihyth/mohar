# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Cafe owners** in Indian cities who download Mohar from GitHub and run it on their own computer, often with help from someone handier with computers. They set it up themselves, in the browser.
- **Guests** at the counter, mostly on Android phones, some on iPhones. They want their free drink without an app or a form.
- **Staff** at the counter, one-handed in a rush, often in bright light. They scan and stamp.

## Product Purpose
Digital stamp cards for cafes. A guest scans the cafe's poster and gets a card on their phone. Staff scan the card with their own phone and a stamp lands on the guest's screen within seconds. A full card earns a reward. Mohar is a free, open-source hobby project (MIT). Success: an owner gets from download to a printed poster without help, and guests come back to use their card.

## Positioning
The stamp lands live on the guest's own phone while they stand at the counter. No app for the guest, no machine for the cafe.

## Operating Context
Mohar runs on one computer at the cafe (`pnpm local`). Poster with a QR code at the counter. Guest card is a web page, reached over the cafe's Wi-Fi. Staff stamp on that computer's camera, or on their own phones once Mohar is online with https. A showcase and owner demo run on GitHub Pages.

## Capabilities and Constraints
- Cards have 6, 8 or 10 stamps; the cafe sets its name, place, colour and reward.
- Web card only. No Apple or Google Wallet, so pages must not promise it.
- Free, no pricing. One cafe per install. No users yet: never invent any.
- Light pages: a cheap Android phone on mobile data. Goal 150 KB first load; the home page is about 230 KB now.
- The QR code must stay dark on a plain light ground.

## Brand Commitments
- Name: Mohar (a seal or stamp).
- Plain English, short sentences. Money in INR.
- The owner rejected two earlier looks as AI-made: cream paper with serif and terracotta, and a pink coupon on grey with heavy condensed green type. They want depth, motion, an unusual layout, and new colours and lettering.

## Home page action
On GitHub Pages: "Get it on GitHub", and "Try the owner screens" for the demo. In the app, `/` is the cafe's front door: setup on a new install, the owner's numbers once signed in.

## Evidence on Hand
A working demo card. No testimonials, photos, logos, prices or usage numbers exist. Do not make them up.

## Product Principles
1. The stamp arriving is the moment that sells Mohar.
2. Counter speed beats decoration on staff screens.
3. The cafe's identity leads on guest pages.
4. Never claim what the pilot can't do.

## Accessibility & Inclusion
Text contrast 4.5:1, keyboard focus, reduced motion respected, staff targets at least 72px.
