# BANJEE Frontend + Admin Dashboard

Next.js App Router UI for BANJEE. **Frontend only** — talks to your existing NestJS backend.


> Public Banjee monorepo: https://github.com/aji70/banjee · updated 2026-12-17
## Quick start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Env (frontend only)

```env
NEXT_PUBLIC_API_URL=https://zylo-production.up.railway.app/api/v1
NEXT_PUBLIC_TENANT_SLUG=zylo
NEXT_PUBLIC_WHATSAPP_BOT_NUMBER=2348060332714
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

The frontend talks to the live Railway backend by default. To use a local backend instead, set `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` and add `http://localhost:3001` to that backend's `CORS_ORIGINS`. `NEXT_PUBLIC_*` values are baked in at build/dev start — restart `npm run dev` after changing them.

Add `http://localhost:3001` (and your deployed frontend origin) to backend `CORS_ORIGINS`.
Railway must also allow headers `X-Tenant-Slug` / `X-Tenant-Id` (shipped in `configure-app.ts`).

WhatsApp PIN is **not** the web login PIN — register at `/register` first (platform User), then log in with that phone + PIN.

## Public site

- `/` — homepage (static, server-rendered). Sections: hero, capabilities, balances / transfers / airtime, WhatsApp + web app, getting started, security, FAQ, account safety, final CTA.
- `/login`, `/register` — sign-in (WhatsApp links point to `/login`; old `/?auth=` links redirect).
- `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/risk` — content in `src/lib/legal.ts`.
- `robots.txt`, `sitemap.xml`, Open Graph image and JSON-LD are generated from `src/lib/site.ts`.

Every claim on the homepage reflects current backend behaviour. There are no metrics, testimonials, partners or certifications — add them only when they're verified.

**Legal documents are drafts.** They describe how BANJEE actually handles data today, but must be reviewed by counsel. Items only counsel or the company can confirm are written as `{{…}}` and shown highlighted. Set `LEGAL_REVIEW_PENDING = false` in `src/lib/legal.ts` once approved.

## Customer portal

Mobile-first PWA. Tabs: **Home**, **Wallets**, **Activity**, **Account**. Task flows (Send, Receive, Buy & sell, Airtime & data, Rates) hide the tab bar.

| Feature | How it works | Backend route |
|---------|--------------|---------------|
| Log in / create account | In the portal | `POST /auth/customer/login`, `/register` |
| USDC and Naira balances | In the portal | `GET /ramp-portal/wallets`, `GET /wallet/balance` |
| Activity + details | In the portal | `GET /ramp-portal/activity` |
| Receive Naira | In the portal (funding account) | `GET /wallet/funding-account` |
| Receive USDC | In the portal (address + QR) | `GET /ramp-portal/wallets` |
| Send to a bank (from Naira) | In the portal: review, PIN, live status | `GET /payouts/banks`, `/payouts/resolve-account`, `POST /payouts` (PIN required), `GET /payouts/:reference` |
| Send to a bank (from USDC) | In the portal: server quote, review, PIN, live status | `GET /ramp-portal/bank-sends/quote`, `POST /ramp-portal/bank-sends`, `GET /ramp-portal/bank-sends/:ref` |
| Send USDC | In the portal: recipient resolved server-side, review, PIN | `GET /ramp-portal/recipients`, `POST /ramp-portal/transfers/usdc` |
| Sell USDC | In the portal: rate locked at review, PIN | `POST /ramp-portal/sells` |
| Airtime and data | In the portal: plans from the backend, review, PIN | `GET /ramp-portal/data-plans`, `POST /ramp-portal/airtime`, `POST /ramp-portal/data` |
| Buy USDC | Shown as coming soon (not automated in WhatsApp either) | — |
| Rates | In the portal | `GET /ramp-portal/rates` |
| Statements | In the portal | `GET /ramp-portal/statement` |
| Change PIN, log out everywhere | In the portal | `POST /auth/customer/pin`, `/auth/logout-all` |

Every money-moving `POST` sends the transaction PIN in the body and an `Idempotency-Key` header (`newIdempotencyKey()` in `src/lib/idempotency.ts`). Create the key when the review screen opens and reuse it on retry, so a double tap or a flaky network never sends twice. The server fulfils through the same services as the WhatsApp chat, so both channels share limits, rates and the PIN.

`NEXT_PUBLIC_WHATSAPP_BOT_NUMBER` (digits, international format) is still used for support and forgot-PIN links.

## PWA

- `src/app/manifest.ts`, icons in `public/icons/` (placeholder monogram — replace with brand artwork at the same sizes).
- `public/sw.js`: network-first pages with an `/offline` fallback, cache-first hashed build assets. API calls are never cached. Registered in production only. Bump `VERSION` in `sw.js` to evict old caches.

## Stack

Next.js · Tailwind v4 · TanStack Query · Zustand · React Hook Form + Zod · Recharts (admin)
