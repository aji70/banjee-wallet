> **Public release** of the Banjee monorepo (WhatsApp + web USDC ↔ Naira on Stellar). Product has been in MVP use; this repository is the open source home going forward.

# Banjee — Stellar USDC ↔ Naira, on WhatsApp and the web

**Banjee** (repo / deploy codename: **Zylo**) is a consumer wallet from **BANJEE TECHNOLOGIES LLP** for Nigerians who want dollars that actually move in and out of Naira — without P2P chaos, without learning DeFi, and without leaving WhatsApp.

It is a **command- and flow-driven finance bot** plus a PIN-gated web app — not an LLM / “finance AI” product. Say **finance bot** or **USDC ↔ NGN ramp**, not “AI chatbot.”

**Live:** [usebanjee.com](https://www.usebanjee.com)  
**API:** [zylo-production.up.railway.app/api/v1](https://zylo-production.up.railway.app/api/v1)  
**Product doc:** [`BANJEE-PRODUCT-DOC.txt`](./BANJEE-PRODUCT-DOC.txt)

Public split repos (Drips / open source):  
[Zylo-Finace/frontend](https://github.com/Zylo-Finace/frontend) · [backend](https://github.com/Zylo-Finace/backend) · [contract](https://github.com/Zylo-Finace/contract)

---

## The problem

Moving between **USDC and NGN** in Nigeria is still painful:

- P2P is slow, risky, and intimidating for non-crypto users  
- Most crypto apps ignore Naira rails or bury users in seed phrases  
- People already do money in **WhatsApp** — they shouldn’t need a new mental model to hold dollars, cash out, or pay bills  

Banjee closes that gap: **one PIN, two channels (WhatsApp + web), one set of rates and limits**, with **Stellar USDC** as the primary dollar rail.

---

## How it works

```
WhatsApp (Meta Cloud API)          Web portal (Next.js / Vercel)
        │                                    │
        └────────────┬───────────────────────┘
                     ▼
           NestJS backend (Railway)
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
   PostgreSQL     Redis     Providers
        │
        ├── Custody: Stellar classic G… (primary USDC) + optional Celo 0x
        ├── Sell USDC → NGN (FalconPay payout)
        ├── Bank send (NGN ledger or USDC → FalconPay)
        ├── Bills: airtime / data / electricity / cable / betting
        └── Rewards (BANJEE Points), KYC, admin ops
```

1. User signs up with phone + PIN  
2. Gets a **dedicated Stellar address** for USDC  
3. **Sell / send / bills** are command- and flow-driven  
4. Crypto debit on Stellar → fiat fulfilment on Naira rails, with receipts in chat and in-app  

Both channels share rates, limits, PIN rules, and fulfilment (`backend/src/modules/ramp/`).

---

## What works today

| Capability | WhatsApp | Web portal |
|------------|----------|------------|
| Sell USDC → bank (NGN) | Live | Live — Buy & sell |
| Send NGN to a bank | Live | Live — from Naira or USDC |
| Send USDC (P2P / address) | Live — Stellar or Celo | Live — Send |
| Receive USDC (address + QR) | Live + deposit notify | Live |
| Receive / fund Naira | Funding path | Live — Receive |
| Airtime & data | Live | Live — Bills |
| Electricity, cable TV, betting | Live | Live — Bills |
| Rates | Live | Live |
| Wallets / balances | Live | Live — Home, Wallets |
| Activity / history | Chat | Live — Activity |
| Rewards (points, streak, referrals) | Partial / chat | Live — Rewards |
| Statements | — | Live |
| PIN-gated money moves | Chat PIN or Meta Flow | PIN modal + `Idempotency-Key` |
| Branded green receipts | Live | In-app Ticket + WhatsApp |

**Web auth:** `/register` and `/login` with phone + PIN. Portal PIN is not the same as the WhatsApp chat PIN until the account is linked.

**Nav (web):** Home · Wallets · Activity · Rewards · Account — plus Send, Receive, Buy & sell, Bills, Rates.

---

## Why Stellar

- **USDC on Stellar** — low fees, fast finality, fit for small consumer sells and bill debits  
- **Classic G… custody** per user for WhatsApp-grade UX  
- **Soroban** factory/wallet path under `contract/`  
- Thesis: Stellar as the **best consumer dollar rail for Naira in/out**, not a trading terminal  

Classic payments use **dynamic Horizon fees + retries** so congested ledgers don’t fail sells/bank sends on bare `BASE_FEE`.

---

## Custody

### Stellar classic `G…` (primary)

- Per-user classic account from `WA_RAMP_STELLAR_HD_MNEMONIC`  
- Activation + USDC trustline; PIN authorizes vault-bound spends (sell, bills, bank send)  
- Legacy Soroban `C…` wallets can be drained and remapped to `G…`  

### Celo (optional)

- Per-user EOAs from `WA_RAMP_CELO_HD_MNEMONIC` (USDC / USDT / cUSD)  
- Soft opt-in in chat; deposit watcher notifies on inbound stables  

---

## Coming soon / incomplete

- **Buy USDC** — paused (“Soon”); rates/config remain  
- **Live BVN in WhatsApp** — copy only; web KYC via PayVessel when enabled  
- **One-tap signed login from chat** — not shipped  
- **Meta PIN Flow** — optional; default is typing PIN in chat  
- **Celo auto-refund** after failed bill — Stellar path exists; Celo still needs parity  
- Some **admin UI stubs**; live admin covers volume, txs, rates, users, vault float  

---

## Tech stack

| Layer | Stack |
|-------|--------|
| Web | Next.js, Tailwind v4, TanStack Query, Zustand, PWA |
| API | NestJS, Prisma, PostgreSQL, Redis, Pino |
| Chains | Stellar classic (`@stellar/stellar-sdk`); optional Celo; Soroban under `contract/` |
| Messaging | Meta WhatsApp Cloud API |
| Payouts | FalconPay |
| Funding | Paystack / PayVessel / PulseMFB (configurable) |
| Bills | SMEPlug, ClubKonnect (+ adapters) |
| KYC | PayVessel (or disabled) |
| Deploy | Backend → Railway (`zylo-production`); frontend → Vercel |

---

## Repository layout

| Path | Role |
|------|------|
| `frontend/` | Marketing site, customer portal, admin ops UI |
| `backend/` | NestJS: auth, ledger, payments, KYC, WhatsApp, **ramp**, bills, rewards, admin |
| `backend/src/modules/ramp/` | Consumer WhatsApp + portal fulfilment, custody, watchers, receipts |
| `backend/flows/` | Meta WhatsApp Flow JSON (PIN / onboarding) |
| `contract/` | Soroban factory/wallet |
| `BANJEE-PRODUCT-DOC.txt` | Full product / architecture reference |

Deeper docs: [`backend/README.md`](./backend/README.md) · [`frontend/README.md`](./frontend/README.md) · [`contract/README.md`](./contract/README.md)

---

## Environment (minimum)

Never commit `.env`. Copy `backend/.env.example` and `frontend/.env.example`.

```bash
# Backend — ramp + WhatsApp
WA_RAMP_ENABLED=true
WA_RAMP_BRAND_NAME=BANJEE
WHATSAPP_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=...

WA_RAMP_STELLAR_HD_MNEMONIC=...
WA_RAMP_STELLAR_DEPOSIT_ADDRESS=...
WA_RAMP_STELLAR_USDC_ISSUER=...
WA_RAMP_STELLAR_HORIZON_URL=https://horizon.stellar.org

WA_RAMP_RATE_SELL_NGN=...
WA_RAMP_MAX_ORDER_USDC=1          # keep small until float is proven

BILLS_PROVIDER=smeplug            # once only
BILLS_FALLBACK_PROVIDER=clubkonnect
PAYOUT_PROVIDER=falconpay

# Frontend
NEXT_PUBLIC_API_URL=https://zylo-production.up.railway.app/api/v1
NEXT_PUBLIC_TENANT_SLUG=zylo
NEXT_PUBLIC_SITE_URL=https://www.usebanjee.com
```

Add the frontend origin to backend `CORS_ORIGINS`.

---

## Run locally (outline)

1. Postgres + Redis up; `cd backend && cp .env.example .env` then `npx prisma migrate deploy`  
2. `npm install` in `backend/` and `frontend/`; start Nest and Next  
3. Point Meta’s webhook at a tunnel / Railway  
4. Override `NEXT_PUBLIC_API_URL` for a local API  
5. Keep `WA_RAMP_MAX_ORDER_USDC` tiny until float and providers are proven  

---

## Positioning

| Say this | Avoid this (today) |
|----------|---------------------|
| WhatsApp + web finance wallet | AI chatbot / Finance AI |
| USDC ↔ NGN ramp | “AI that advises your money” |
| Conversational payments | Claiming LLM reasoning |

---

## Honest backlog

- [ ] Unblock **Buy USDC** when NGN funding + float are ready  
- [ ] SMEPlug airtime path stable in production  
- [ ] ClubKonnect float/credentials healthy  
- [ ] Celo auto-refund parity after failed bills  
- [ ] Meta PIN Flow after business verification  
- [ ] Wire or drop stubbed admin screens  
- [ ] Raise `WA_RAMP_MAX_ORDER_USDC` when ops is stable  
