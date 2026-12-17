/** Digits-only phone typing helpers (Nigeria-first). Matches backend `Phone.normalize`. */

/** Strip everything except digits and a leading +. */
export function sanitizePhoneInput(raw: string): string {
  const s = String(raw ?? "");
  if (s.startsWith("+")) {
    return `+${s.slice(1).replace(/\D/g, "")}`;
  }
  return s.replace(/\D/g, "");
}

/**
 * Canonical form for API calls: local `08…` preferred when NG mobile,
 * otherwise E.164 `+234…`. Backend normalizes both to E.164.
 */
export function toApiPhone(raw: string): string {
  const s = sanitizePhoneInput(raw);
  if (!s) return "";
  if (s.startsWith("+")) return s;
  // 2348012345678 → 08012345678 (WhatsApp id without +)
  if (s.startsWith("234") && s.length >= 13) {
    return `0${s.slice(3)}`;
  }
  return s;
}

/** True if the value looks like a usable NG mobile (local or E.164). */
export function looksLikePhone(value: string): boolean {
  const d = sanitizePhoneInput(value).replace(/^\+/, "");
  if (/^234\d{10}$/.test(d)) return true;
  if (/^0\d{10}$/.test(d)) return true;
  return /^\d{10,14}$/.test(d);
}

/** True if the string contains an @ (email autofill landed in the wrong box). */
export function looksLikeEmail(value: string): boolean {
  return /@/.test(String(value ?? ""));
}

/** Shared helper copy — stays visible while typing (not placeholder-only). */
export const PHONE_FIELD_HINT =
  "Use the same number as your WhatsApp account, e.g. 0801 234 5678";
