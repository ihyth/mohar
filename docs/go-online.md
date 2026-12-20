# Putting Mohar online: Cloudflare + Neon

Read on Dec 20, 2026, from the companies' own pages. Prices are in US dollars. Nothing has been signed up for. This is a summary, not legal advice.

## What the terms say

| Question | Cloudflare (runs the site) | Neon (keeps the database) |
|---|---|---|
| Can a business use it for a customer-facing app? | Yes. No rule against commercial use, on the free or the paid plan. | Yes. No rule limiting the free plan to hobby or testing. Its terms say use "for Customer's business purposes". |
| Free plan | 100,000 requests a day, and 10 ms of computing per request. Our first request after a quiet spell goes far over this (docs/hosting.md). | Permanent, not a trial. 100 compute-hours a month, 1 GB of data per project. Idle projects are not deleted. |
| Cheapest paid plan | **$5 a month minimum.** Includes 10 million requests a month. | **No monthly minimum.** You pay for what you use. |
| Spending cap | Yes, on the paid plan: it can block new requests at an amount you set. | Alerts at 80% and 100%. The pages disagree on whether it stops usage, so check before relying on it. |
| If a free limit is hit | The guest sees an error page. | The database stops until next month. Data is kept. |
| Cancel and refunds | Cancel any time. You pay the month you cancel in. **Fees are non-refundable.** | Cancel before the month ends. Charged to your card each month. |
| Can they shut it down? | Yes, "at any time, with or without notice". Prices can change with 30 days' notice. | Their terms let them change terms and prices. |
| Who owns the guests' data? | You do. | You do. |
| Keeping backups | Not applicable. | **Your job.** Their terms put backing up on you. On the free plan, history lasts only 6 hours. |
| Where is it? | Everywhere, close to the guest. | **No Mumbai.** Singapore is the closest. The region can't be changed later. |
| Card payments | Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay. They charge GST in India. | A payment card. Nothing about India found. |

**Not read yet:** both companies' data-protection addenda, and Cloudflare's updated terms that start **January 15, 2027**. Read those before the first real guest.

## What I'd choose

- **Cloudflare: the $5 plan from the first day.** The free plan fails on the first visit after a quiet spell, and guests would see error pages. $5 a month is about ₹420 plus GST.
- **Neon: the free plan for the pilot.** It's allowed for business, and for a few cafes it's more than enough. The card page stops asking the database after 3 minutes of no touch, so a forgotten page doesn't use up the free hours. Move to paid if you see the database stopping, or if you want to keep more than 6 hours of history.
- **Backups:** every week, copy the database to this Mac with one command (I'll add it). Neon's free history is too short to count as a backup.
- **Web address:** buy your own (about ₹800 to ₹1,200 a year) before printing any poster. Cloudflare says its free `workers.dev` addresses are for hobby projects, and can change them with a week's notice. A poster with that address could stop working.

## Your steps, in order

Each step costs nothing until step 3. Stop and tell me at any point.

1. **Neon account.** Sign up with your email at neon.com. Create a project named `mohar` in **Singapore (aws-ap-southeast-1)**. Copy the connection string and keep it private: it is a password. Don't paste it into chat. I'll tell you where it goes.
2. **Cloudflare account.** Sign up with your email at cloudflare.com. Add your GST details under billing, so tax is charged properly.
3. **Cloudflare $5 plan.** Choose the Workers Paid plan and add your card. Then set a spending limit under Workers, so a mistake can't run up a bill. Start at $10.
4. **Web address.** Buy it from a seller you trust, or through Cloudflare. Tell me the name. I'll connect it.
5. **Send me one thing:** the exact name of your first cafe, its colour, and the reward, such as "Free filter coffee after 8 stamps".

## What I'll do once you've done steps 1 and 2

1. Put the database tables into Neon and add your first cafe (a small cafe-setup command, which doesn't exist yet).
2. Test **several stamps at once** on Neon. We never could on this Mac, and it matters for a busy counter.
3. Try the free Cloudflare plan for an hour to measure it. This will probably show the error that's already expected.
4. After step 3 above, put the site online and test the scanner on your phone. The camera only works on a secure address, so this is the first real phone test.
5. Add the weekly backup command.
6. Test a rate limit on creating cards, so nobody can fill the database.

## Things that could go wrong

- Neon and Cloudflare are both in the US, with Singapore as the nearest database. Each request will wait a little longer than on this Mac. I'll measure it.
- Neon recommends a helper called Hyperdrive for connecting from Cloudflare. We connect directly. I'll test both before choosing.
- Cloudflare charges in dollars. If your card has foreign-payment limits, check them first.
