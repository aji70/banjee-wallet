import type { IllustrationName } from "@/components/ui/brand-image";
import type { KycTierNumber } from "@/types";

export type TierInfo = {
  tier: KycTierNumber;
  name: string;
  requirement: string;
  perks: string[];
  illustration: IllustrationName;
};

/** What each verification level asks for and unlocks. Limits mirror the backend's `TIER_LIMITS`. */
export const KYC_TIERS: TierInfo[] = [
  {
    tier: 0,
    name: "Tier 0 · Basic",
    requirement: "Phone number",
    illustration: "phone",
    perks: ["Receive and send USDC", "Airtime, data, TV, electricity and betting", "Add up to ₦50,000 at a time, ₦50,000 a day"],
  },
  {
    tier: 1,
    name: "Tier 1 · BVN",
    requirement: "BVN, confirmed by SMS code or a selfie",
    illustration: "medal-bronze",
    perks: ["Add up to ₦200,000 at a time", "Up to ₦500,000 a day", "Your verified name on your account"],
  },
  {
    tier: 2,
    name: "Tier 2 · NIN",
    requirement: "NIN matching your BVN name, date of birth and gender",
    illustration: "medal-silver",
    perks: ["Add up to ₦1,000,000 at a time", "Up to ₦5,000,000 a day", "A permanent bank account number"],
  },
  {
    tier: 3,
    name: "Tier 3 · Full review",
    requirement: "Proof of address and a document, reviewed by our team",
    perks: ["No platform deposit limits", "Priority support", "Highest trust on your account"],
    illustration: "medal-gold",
  },
];

/** The medal (or phone, for basic) shown for a customer's current tier. */
export function tierIllustration(tier: number | undefined): IllustrationName {
  return KYC_TIERS.find((t) => t.tier === Math.min(tier ?? 0, 3))?.illustration ?? "phone";
}

export function tierLabel(tier: number | undefined): string {
  if (tier === undefined) return "Tier 0";
  return tier >= 3 ? "Tier 3 · Fully verified" : `Tier ${tier}`;
}
