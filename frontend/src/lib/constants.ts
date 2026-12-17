export const APP_NAME = "BANJEE";
export const APP_DESCRIPTION =
  "USDC, Naira, transfers and bills — airtime, data, TV, electricity and betting — the same flows you use in WhatsApp, with a wallet that stays open when chat closes.";
/** Legal parent entity — use in footers and formal copy. */
export const COMPANY_LEGAL_NAME = "BANJEE TECHNOLOGIES LLP";
/** Public support / company contact. */
export const SUPPORT_EMAIL = "banjeetechnologies@gmail.com";

/** Live backend by default; override with NEXT_PUBLIC_API_URL (e.g. a local backend). */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://zylo-production.up.railway.app/api/v1"
).replace(/\/$/, "");

export const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID ?? "";
/**
 * Internal tenant key in the backend database — not user-facing, so it keeps the
 * original "zylo" slug. Production has no "banjee" tenant; sending it fails every
 * request with TENANT_NOT_FOUND.
 */
export const TENANT_SLUG = process.env.NEXT_PUBLIC_TENANT_SLUG ?? "zylo";

/** The BANJEE WhatsApp number, digits only (international format, no +). */
export const WHATSAPP_BOT_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER ?? "2348060332714"
).replace(/\D/g, "");

/**
 * Mocks are permanently off. The portal talks to the Nest/WhatsApp backend only.
 * (NEXT_PUBLIC_USE_MOCKS is ignored so Vercel misconfig can't serve fake balances.)
 */
export const USE_MOCKS = false;

/* Storage keys keep their original names so existing sessions and preferences survive. */
export const THEME_STORAGE_KEY = "zylo-theme";
export const AUTH_STORAGE_KEY = "zylo-auth";
export const PREFS_STORAGE_KEY = "banjee-prefs";

export const NETWORKS = [
  { id: "mtn", label: "MTN" },
  { id: "airtel", label: "Airtel" },
  { id: "glo", label: "Glo" },
  { id: "9mobile", label: "9mobile" },
] as const;

export type MobileNetworkId = (typeof NETWORKS)[number]["id"];

export const QUICK_AIRTIME = [200, 500, 1000, 2000, 5000] as const;

/** Matches the WhatsApp airtime bounds in the backend (`ramp.bills.ts`). */
export const AIRTIME_MIN_NGN = 50;
export const AIRTIME_MAX_NGN = 20_000;

/** Buy orders below this are rejected in WhatsApp. */
export const BUY_MIN_NGN = 1_000;
