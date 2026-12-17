import { z } from "zod";
import {
  looksLikeEmail,
  looksLikePhone,
  sanitizePhoneInput,
  toApiPhone,
} from "@/lib/phone";

export const emailSchema = z.string().email("Enter a valid email");

export const phoneSchema = z
  .string()
  .transform((v) => toApiPhone(sanitizePhoneInput(v)))
  .superRefine((v, ctx) => {
    if (looksLikeEmail(v)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "That looks like an email. Enter your phone number.",
      });
      return;
    }
    if (!looksLikePhone(v)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid phone number, e.g. 0803 123 4567.",
      });
    }
  });

/** An existing PIN. Older accounts may have 5–6 digits; every new PIN is 4 (`newPinProblem`). */
export const pinSchema = z
  .string()
  .regex(/^\d{4,6}$/, "Enter your PIN.");

export const phoneStepSchema = z.object({ phone: phoneSchema });

export const usernameSchema = z
  .string()
  .regex(
    /^[a-z][a-z0-9_]{2,31}$/,
    "3–32 characters. Start with a letter; use lowercase letters, numbers or _",
  );

export const referralCodeSchema = z
  .string()
  .transform((v) => v.toUpperCase().replace(/[\s-]/g, ""))
  .refine((v) => v === "" || /^[A-Z0-9]{4,16}$/.test(v), "Enter a valid referral code");

/** Step 1 of sign-up. The PIN is chosen on the keypad afterwards. */
export const registerDetailsSchema = z.object({
  phone: phoneSchema,
  fullName: z.string().trim().min(2, "Enter your full name").max(160),
  username: usernameSchema,
  email: emailSchema.optional().or(z.literal("")),
  referralCode: referralCodeSchema.optional(),
});

/** Why a newly chosen PIN is refused, or null when it's fine. */
export function newPinProblem(pin: string): string | null {
  if (!/^\d{4}$/.test(pin)) return "Your PIN is 4 digits.";
  if (isWeakPin(pin)) return "Too easy to guess. Avoid repeats and runs like 1111 or 1234.";
  return null;
}

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(160),
  username: usernameSchema,
  email: emailSchema.optional().or(z.literal("")),
});

export const adminLoginSchema = z.object({
  phone: phoneSchema,
  pin: pinSchema,
});

/** Mirrors the backend's weak-PIN rule (`auth.dto.ts`) so users hear about it before submitting. */
const WEAK_PINS = new Set(["2580", "1212", "0101", "1010", "121212", "112233"]);

export function isWeakPin(pin: string): boolean {
  if (WEAK_PINS.has(pin)) return true;
  if (/^(\d)\1+$/.test(pin)) return true;
  const digits = pin.split("").map(Number);
  const steps = digits.slice(1).map((d, i) => d - digits[i]!);
  return steps.every((s) => s === 1) || steps.every((s) => s === -1);
}
