import { ApiError, apiErrorCode } from "@/lib/api-client";
import { formatNgn } from "@/lib/format";

function errorDetails(err: ApiError): { minimum?: string; maximum?: string } {
  const error = (err.body as { error?: { details?: unknown } } | null)?.error;
  const details = error?.details;
  if (!details || typeof details !== "object") return {};
  const d = details as Record<string, unknown>;
  return {
    minimum: typeof d.minimum === "string" ? d.minimum : undefined,
    maximum: typeof d.maximum === "string" ? d.maximum : undefined,
  };
}

const MONEY_CONTEXTS = new Set<string>([
  "transfer",
  "send-usdc",
  "sell",
  "airtime",
  "data",
  "electricity",
  "cable",
  "betting",
]);

function hasViolations(err: ApiError): boolean {
  const details = (
    err.body as { error?: { details?: { violations?: unknown } } } | null
  )?.error?.details;
  return Boolean(details?.violations);
}

function trustedMessage(err: ApiError): string | null {
  const message = err.message?.trim();
  // Only customer-facing sentences: short, no codes or stack-ish content.
  if (!message || message.length > 200 || /[{}<>]|Error:|\bat\s/.test(message))
    return null;
  return message;
}

export type ErrorContext =
  | "load"
  | "login"
  | "register"
  | "transfer"
  | "send-usdc"
  | "sell"
  | "airtime"
  | "data"
  | "electricity"
  | "cable"
  | "betting"
  | "bill-lookup"
  | "recipient"
  | "resolve-account"
  | "change-pin"
  | "statement"
  | "sign-out-all"
  | "profile"
  | "avatar"
  | "kyc"
  | "referral";

const fallback: Record<ErrorContext, string> = {
  load: "We couldn't load this. Pull to refresh or try again in a moment.",
  login: "We couldn't log you in. Try again in a moment.",
  register: "We couldn't create your account. Try again in a moment.",
  transfer:
    "We couldn't confirm this transfer. Check Activity before trying again — it may already be on its way.",
  "send-usdc":
    "We couldn't confirm this send. Check Activity before trying again — it may already have gone through.",
  sell: "We couldn't confirm this sale. Check Activity before trying again — the payout may already be on its way.",
  airtime:
    "We couldn't confirm this airtime purchase. Check Activity before trying again.",
  data: "We couldn't confirm this data purchase. Check Activity before trying again.",
  electricity:
    "We couldn't confirm this electricity payment. Check Activity before trying again.",
  cable:
    "We couldn't confirm this TV payment. Check Activity before trying again.",
  betting:
    "We couldn't confirm this betting top-up. Check Activity before trying again.",
  "bill-lookup": "We couldn't check that number. Check it and try again.",
  recipient: "We couldn't find that recipient. Check the username or address.",
  "resolve-account":
    "We couldn't verify that account. Check the number and bank.",
  "change-pin": "We couldn't change your PIN. Try again in a moment.",
  statement: "We couldn't prepare your statement. Try again in a moment.",
  "sign-out-all": "We couldn't sign out your other devices. Try again.",
  profile: "We couldn't save your profile. Try again in a moment.",
  avatar: "We couldn't update your photo. Try a different one.",
  kyc: "We couldn't verify your details. Try again in a moment.",
  referral: "We couldn't add that referral code. Check it and try again.",
};

/** Contexts whose backend messages are written for customers and safe to show. */
const TRUSTED_CONTEXTS = new Set<string>([
  "profile",
  "avatar",
  "kyc",
  "referral",
  "bill-lookup",
]);

/**
 * Turns any thrown value into copy a customer can act on. Never surfaces raw
 * backend messages, codes or URLs.
 */
export function friendlyError(err: unknown, context: ErrorContext): string {
  if (err instanceof Error && err.message === "cancelled") return "";
  if (!(err instanceof ApiError)) return fallback[context];

  const code = apiErrorCode(err);
  const moneyAction = MONEY_CONTEXTS.has(context);

  if (err.status === 0) {
    return moneyAction
      ? "The connection dropped before we could confirm. Check Activity before trying again — it may already have gone through."
      : "You're offline or the connection dropped. Check your internet and try again.";
  }

  if (TRUSTED_CONTEXTS.has(context)) {
    if (code === "SERVICE_UNAVAILABLE" && context === "kyc") {
      return "Identity verification isn't switched on yet. We'll let you know as soon as it is.";
    }
    if (err.status < 500 && err.status !== 401 && !hasViolations(err)) {
      const message = trustedMessage(err);
      if (message) return message;
    }
  }

  switch (code) {
    case "PAYOUT_UNKNOWN_OUTCOME":
    case "UPSTREAM_TIMEOUT":
      return "This was submitted but isn't confirmed yet. Check your balance and Activity before trying again.";
    case "IDEMPOTENT_REQUEST_IN_PROGRESS":
      return "This is still being processed. Check Activity in a moment.";
    case "IDEMPOTENCY_KEY_CONFLICT":
      return "Something changed since you reviewed this. Go back and review it again.";
    case "BILL_ORDER_REJECTED":
      return "The provider couldn't complete this. Your USDC was refunded.";
    case "BILL_PRODUCT_NOT_FOUND":
      return (
        trustedMessage(err) ??
        "That plan is no longer available. Choose another."
      );
    case "BILL_AMOUNT_NOT_ALLOWED":
    case "BILL_CUSTOMER_INVALID":
      return trustedMessage(err) ?? fallback[context];
    case "SERVICE_UNAVAILABLE":
      return "This isn't available right now. Try again later.";
    case "INVALID_CREDENTIALS":
      if (moneyAction) return "That PIN is incorrect. Try again.";
      return context === "change-pin"
        ? "Your current PIN is incorrect."
        : "That phone number and PIN don't match. Check both and try again.";
    case "ACCOUNT_LOCKED":
      return "Your account is locked after too many attempts. Reset your PIN in WhatsApp to unlock it.";
    case "ACCOUNT_SUSPENDED":
      return "Your account is suspended. Contact support to find out more.";
    case "INSUFFICIENT_BALANCE":
      return context === "transfer"
        ? "You don't have enough balance for this transfer."
        : "You don't have enough USDC on this network.";
    case "UPSTREAM_ERROR":
      if (moneyAction) return trustedMessage(err) ?? fallback[context];
      break;
    case "PRECONDITION_FAILED":
    case "RESOURCE_NOT_FOUND":
      // Portal action errors are written for customers (no wallet linked, rate changed…).
      if (moneyAction || context === "recipient")
        return trustedMessage(err) ?? fallback[context];
      break;
    case "PAYOUT_AMOUNT_NOT_ALLOWED": {
      const details = errorDetails(err);
      if (details.minimum)
        return `The minimum transfer is ${formatNgn(details.minimum)}.`;
      if (details.maximum)
        return `The maximum transfer is ${formatNgn(details.maximum)}.`;
      return "Transfers must be in whole naira, within the transfer limits.";
    }
    case "PAYOUT_DUPLICATE_REFERENCE":
      return "This transfer was already submitted. Check Activity before trying again.";
    case "RESOURCE_ALREADY_EXISTS":
      return context === "register"
        ? "That phone number or username is already registered. Log in instead, or pick another username."
        : fallback[context];
    case "UNSUPPORTED_MEDIA_TYPE":
    case "PAYLOAD_TOO_LARGE":
      return context === "avatar"
        ? "That photo couldn't be used. Try a JPG or PNG under a few MB."
        : fallback[context];
    case "VALIDATION_FAILED":
      // Field-level validator errors carry `violations`; business-rule errors don't.
      if (moneyAction && !hasViolations(err))
        return trustedMessage(err) ?? fallback[context];
      if (context === "change-pin") {
        return "Choose a new PIN that's different from your current one and hard to guess.";
      }
      if (context === "register" && !hasViolations(err)) {
        return (
          trustedMessage(err) ??
          "Some details aren't valid. Check each field and try again."
        );
      }
      return context === "register"
        ? "Some details aren't valid. Check each field and try again."
        : context === "transfer"
          ? "Some transfer details aren't valid. Check them and try again."
          : fallback[context];
  }

  if (err.status === 401 && context !== "login" && context !== "change-pin") {
    return "Your session has ended. Log in again to continue.";
  }
  if (err.status === 429) {
    return "Too many attempts. Wait a minute, then try again.";
  }
  if (err.status >= 500) {
    return moneyAction
      ? "BANJEE is having trouble confirming this. Check Activity before trying again — it may already have gone through."
      : "BANJEE is having trouble right now. Try again shortly.";
  }
  return fallback[context];
}

/**
 * True when money may already have moved and a blind retry is unsafe.
 * The same Idempotency-Key can still recover a lost success response.
 */
export function isAmbiguousMoneyOutcome(err: unknown): boolean {
  if (!(err instanceof ApiError)) return true; // network / abort / parse
  if (err.status === 0) return true;
  if (err.status >= 500) return true;
  // Proxies sometimes surface gateway timeouts as 408/499.
  if (err.status === 408 || err.status === 499) return true;
  const code = apiErrorCode(err);
  return (
    code === "PAYOUT_UNKNOWN_OUTCOME" ||
    code === "UPSTREAM_TIMEOUT" ||
    code === "UPSTREAM_ERROR" ||
    code === "IDEMPOTENT_REQUEST_IN_PROGRESS" ||
    code === "PAYOUT_DUPLICATE_REFERENCE"
  );
}
