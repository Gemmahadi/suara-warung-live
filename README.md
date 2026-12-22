# 🗣️ SuaraWarung Live

**Live:** https://gemmaworks.web.id/suara-warung-live/

Speak an order in Indonesian — *"dua kopi, tiga gorengan, es teh satu, ngutang dulu"*
(two coffees, three fritters, one iced tea, put it on my tab) — and watch it land
in the warung queue in realtime.

A *warung* is Indonesia's beloved neighborhood kiosk/eatery. Orders are spoken,
quantities come before or after the item, and regulars often pay later, recorded
in the handwritten *Buku Utang* (debt book). SuaraWarung Live digitizes exactly that.

## How it works

1. **Voice/text in** — Web Speech API (`id-ID`) or typing, with one-tap examples.
2. **Mastra workflow** (`server/order-workflow.ts`) — two schema-validated steps:
   normalize Indonesian text + detect pay-later words (*ngutang, bon, kasbon*),
   then parse menu items with quantities as digits or Indonesian number words
   (*satu, dua, tiga…*), before or after the item name.
3. **Convex** (`convex/`) — orders table with index, reactive `list` query,
   `create` / `advance` / `seedDemo` mutations. Every open screen updates live;
   the queue, sales total, and debt-book total are always in sync.
4. **Sentry** (`src/main.tsx`) — browser error monitoring via `@sentry/browser`,
   enabled when `VITE_SENTRY_DSN` is set.

The kitchen advances each order New → Cooking → Served → Paid. Pay-later orders
stay highlighted in the Buku Utang until paid.

## Stack / partner evidence

| Partner | Where |
|---|---|
| **Convex** | `convex/schema.ts`, `convex/orders.ts`, `ConvexProvider` in `src/main.tsx`, reactive `useQuery(api.orders.list)` in `src/App.tsx` |
| **Mastra** | `server/order-workflow.ts` (`createStep`/`createWorkflow`), `new Mastra({ workflows })` in `server/mastra-api.ts`, live at `/suara-warung-live/api/health` |
| **Sentry** | `Sentry.init` in `src/main.tsx` (`@sentry/browser`) |

Convex runs as the official open-source self-hosted backend
(`ghcr.io/convex/convex-backend`) behind nginx at
`https://gemmaworks.web.id/convex-warung`, so the demo stays online through
judging without a temporary deployment expiring. Functions are pushed with the
standard Convex CLI (`npx convex deploy`).

## Run locally

```bash
npm install
CONVEX_AGENT_MODE=anonymous npx convex dev --once   # local Convex backend, no account
npm run api                                          # Mastra workflow API on :8797
VITE_CONVEX_URL=http://127.0.0.1:3210 VITE_API_BASE=http://127.0.0.1:8797 npm run dev
```

## Try it

- `dua kopi, tiga gorengan, satu es teh` → Rp17.000
- `indomie goreng satu, telur balado dua, ngutang dulu` → Rp24.000, debt book
- `nasi ayam dua, kerupuk empat, susu satu` → Rp46.000

Built by GEMMA WORKS (Indonesia) for **Build Break Week 2**. MIT licensed.
