# Build Break build log — SuaraWarung Live (Week 2)

- **Event:** Build Break (Convex), Week 2: Mon Dec 21 – Sun Dec 27, 2026, closes 11:59 PM PT
  (= Mon Dec 28, 14:59 WIB). Solo builder, Indonesia.
- **Live URL:** https://gemmaworks.web.id/suara-warung-live/
- **Concept:** voice orders in Indonesian for a warung (neighborhood eatery),
  structured by a Mastra workflow, synced realtime by Convex, with a digital
  Buku Utang (pay-later debt book). Reuses GEMMA WORKS' SuaraWarung/Warung
  Madura domain; all code in this repo was written for Build Break Week 2
  (Dec 23, 2026).

## Partner usage (evidence)

- **Convex** — `convex/schema.ts` (orders table + `by_created` index),
  `convex/orders.ts` (reactive `list` query; `create`, `advance`, `seedDemo`
  mutations), `ConvexReactClient` + `ConvexProvider` in `src/main.tsx`,
  `useQuery`/`useMutation` in `src/App.tsx`. Backend: official self-hosted
  Convex (`ghcr.io/convex/convex-backend`) at
  https://gemmaworks.web.id/convex-warung, functions pushed via
  `npx convex deploy`. Chosen over a temporary agent cloud deployment so the
  live URL survives through judging (Jan 22, 2027).
- **Mastra** — `server/order-workflow.ts`: `createStep` ×2 +
  `createWorkflow().commit()`, zod-validated input/output per step.
  `server/mastra-api.ts`: `new Mastra({ workflows: { orderWorkflow } })`,
  `mastra.getWorkflowById("suara-warung-order")`, run via
  `createRun()` + `start()`. Live proof:
  `GET /suara-warung-live/api/health` → `{"ok":true,"partner":"mastra",...}`;
  `POST /suara-warung-live/api/parse` returns `engine:"mastra-workflow"`.
  Deterministic workflow (no LLM key needed): Indonesian number words,
  quantity before/after item, pay-later detection.
- **Sentry** — `@sentry/browser` `Sentry.init` in `src/main.tsx`, active when
  `VITE_SENTRY_DSN` is provided.

## Verified live (Dec 23, 2026)

- Frontend 200 at the live URL.
- `POST /convex-warung/api/query {"path":"orders:list"}` returns seeded orders.
- Parser checks: "indomie goreng satu telur dua kopi 3" → 1/2/3 items,
  Rp39.000; "dua kopi tiga gorengan es teh" → Rp17.000;
  "nasi ayam dua kerupuk empat ngutang" → Rp38.000, payLater=true.
- Queue advance New → Cooking → Served → Paid; debt totals update reactively.

## Prizes targeted (Week 2)

Mac mini (Hedra), glow skateboard (Sentry), Teenage Engineering EP-1320
(Convex). Per event rules, hardware that cannot be shipped to the winner's
location is replaced by a gift card of the same value.
