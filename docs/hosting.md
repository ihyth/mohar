# Hosting: does Mohar fit Cloudflare's free plan?

Tested Dec 20, 2026, on a Mac, with the real Cloudflare build. Nothing has been put online.

**Answer: no, not safely.** The app works on Cloudflare, but the first request after a quiet spell uses about 10 to 20 times the free plan's computing limit. Try the free plan for testing only. For real guests, budget for **Cloudflare's paid plan: $5 a month minimum.**

## Results

| Check | Limit | Measured | Result |
|---|---|---|---|
| Code size | 64 MiB uncompressed | 6.7 MiB (1.4 MiB compressed) | Fits |
| Computing per request, once running | 10 ms | 2.6 to 4.9 ms | Fits |
| Computing for the **first** request after a start | 10 ms | 90 to 190 ms (5 starts) | **Far over** |
| Guest and staff journey | Same as development | Same | Works |

Once running, per request over three runs:

| Request | Computing time |
|---|---|
| Guest page | 4.1 to 4.9 ms |
| Card | 4.1 to 4.6 ms |
| Card check (every 3 s while a card is open) | 2.6 to 3.0 ms |
| Make a card | 3.0 to 3.1 ms |
| Scanner page | 3.5 to 4.1 ms |
| Look up a card | 3.3 to 3.5 ms |
| Stamp | 3.7 to 3.9 ms |

## Why the first request matters

Cloudflare stops idle apps and starts them again when someone visits. A small cafe is quiet most of the time, so many guests could be that first visitor. Most of the cost is Next.js loading itself, so simpler pages would not fix it.

Cloudflare allows an app that "infrequently runs over" its limit, but gives no number. Past that, the guest sees an error page. Only a test on a real free account can show how often that happens.

The paid plan allows 30 seconds per request by default. It includes 10 million requests and 30 million ms of computing a month, far more than a pilot needs.

## How it was measured

- Processor time of Cloudflare's local runtime, read before and after 200 or 400 requests in a row. This includes the runtime's own work (about 0.65 ms), so the app's share is a little lower.
- First requests: five fresh starts, one request each. The clock only counts in 10 ms steps, so these are rough.
- A Mac is probably faster than Cloudflare's servers. Real numbers may be higher.

## Not tested

- **Several stamps at the same moment on a normal Postgres.** The throwaway database shares one session between all connections, so it can't show this. Check it on Neon before real guests.
- Delay between Cloudflare and Neon. Neon's closest servers are in Singapore.
- Retrying failed Google Wallet updates. The timer in `instrumentation.ts` won't run reliably on Cloudflare. It needs a scheduled job if Google Wallet is switched on.

## Before opening accounts

1. Read both free plans' terms on business use. **Done: both allow it. See docs/go-online.md.**
2. Put a test copy on the free plan. Leave it alone for an hour, open a card, and repeat. Count errors named 1102.
3. Any such error: move to the $5 plan before the first cafe.

## Run it yourself

```
pnpm cf:build
pnpm cf:db        # leave running; prints a guest link and a staff link
pnpm cf:preview   # in a second terminal
```

Use it for one person at a time, because of the shared session described above.

Sources: [Cloudflare pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/), both read Dec 20, 2026.
