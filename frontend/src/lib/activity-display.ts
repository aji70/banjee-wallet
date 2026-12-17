import {
  isCreditLeg,
  isOverdue,
  isPayoutLeg,
  parseWithdrawalParty,
  type ActivityGroup,
} from "@/lib/group-activity";
import { formatNgn, formatUsdcAmount, truncateAddress } from "@/lib/format";
import { unwrapBankInNarration } from "@/lib/bank-name";
import type { Transaction } from "@/types";

export type ActivityIcon =
  | "out"
  | "in"
  | "bank"
  | "phone"
  | "swap"
  | "refund"
  | "power"
  | "tv"
  | "betting";
export type Direction = "in" | "out";

export interface ActivityDisplay {
  title: string;
  subtitle: string;
  direction: Direction;
  /** Signed, formatted main amount, e.g. "−25.00 USDC" or "+₦5,000.00". */
  amount: string;
  /** Secondary amount, e.g. the Naira paid out for a USDC sale. */
  secondaryAmount?: string;
  icon: ActivityIcon;
  slow: boolean;
  /** Counterparty label for detail views ("To"/"From"). */
  party?: { label: "To" | "From"; value: string };
}

const ADDRESS = /\b(G[A-Z2-7]{55}|0x[a-fA-F0-9]{40})\b/g;

export function isIncoming(tx: Transaction): boolean {
  const d = String(tx.direction ?? "").toLowerCase();
  return (
    d === "in" ||
    d === "credit" ||
    tx.type === "deposit" ||
    tx.type === "buy" ||
    tx.type === "refund"
  );
}

function cleanNarration(text: string | null | undefined): string {
  return unwrapBankInNarration(String(text ?? ""))
    .replace(ADDRESS, (a) => truncateAddress(a, 5, 4))
    .replace(/\s+/g, " ")
    .trim();
}

function signed(direction: Direction, value: string): string {
  return `${direction === "in" ? "+" : "−"}${value}`;
}

function partyText(name?: string, bank?: string): string | undefined {
  if (name && bank) return `${name} · ${bank}`;
  return name ?? bank;
}

/** Short, human labels for an activity group — row title, subtitle, amounts. */
export function describeActivity(group: ActivityGroup): ActivityDisplay {
  const legs = group.legs;
  const primary = legs[legs.length - 1] ?? legs[0]!;
  const slow = isOverdue(group);
  const payoutLeg =
    legs.find((l) => l.type === "bank_send" || /withdrawal/i.test(l.narration ?? "")) ?? primary;
  // Group amounts are computed before legs are enriched from narration text.
  const usdc = group.amountUsdc ?? legs.map((l) => l.amountUsdc).find((n) => n != null && n > 0);
  const ngn = group.amountNgn;
  const narration = cleanNarration(primary.narration ?? primary.counterparty);

  // USDC sold to a bank account (credit + payout legs, or a single sell row).
  if (group.kind === "bank_send" && (legs.length > 1 || primary.type === "sell") && usdc != null) {
    const { name, bank } = parseWithdrawalParty(payoutLeg.narration ?? payoutLeg.counterparty ?? "");
    const to = partyText(name, bank);
    return {
      title: "Sold USDC",
      subtitle: to ? `To ${to}` : "To your bank account",
      direction: "out",
      amount: signed("out", `${formatUsdcAmount(usdc)} USDC`),
      secondaryAmount: ngn != null ? formatNgn(ngn) : undefined,
      icon: "swap",
      slow,
      party: to ? { label: "To", value: to } : undefined,
    };
  }

  if (group.kind === "bank_send") {
    const { name, bank } = parseWithdrawalParty(payoutLeg.narration ?? payoutLeg.counterparty ?? "");
    const to = partyText(name, bank);
    return {
      title: "Bank transfer",
      subtitle: to ? `To ${to}` : narration || "To a bank account",
      direction: "out",
      amount: signed("out", ngn != null ? formatNgn(ngn) : `${formatUsdcAmount(usdc)} USDC`),
      icon: "bank",
      slow,
      party: to ? { label: "To", value: to } : undefined,
    };
  }

  if (group.kind === "bill") {
    const bill = legs.find((l) => l.type === "electricity" || l.type === "cable" || l.type === "betting") ?? primary;
    const meta = {
      electricity: { title: "Electricity", fallback: "Electricity token", icon: "power" as const },
      cable: { title: "TV subscription", fallback: "TV subscription", icon: "tv" as const },
      betting: { title: "Betting top-up", fallback: "Betting wallet", icon: "betting" as const },
    }[bill.type as "electricity" | "cable" | "betting"];
    return {
      title: meta.title,
      subtitle: cleanNarration(bill.narration ?? bill.counterparty) || meta.fallback,
      direction: "out",
      amount: signed("out", ngn != null ? formatNgn(ngn) : `${formatUsdcAmount(usdc)} USDC`),
      secondaryAmount: ngn != null && usdc != null ? `${formatUsdcAmount(usdc)} USDC` : undefined,
      icon: meta.icon,
      slow,
    };
  }

  if (group.kind === "airtime") {
    const isData = legs.some((l) => l.type === "data") || /\bdata\b/i.test(narration);
    return {
      title: isData ? "Data" : "Airtime",
      subtitle: narration || (isData ? "Data bundle" : "Airtime top-up"),
      direction: "out",
      amount: signed(
        "out",
        ngn != null ? formatNgn(ngn) : `${formatUsdcAmount(usdc)} USDC`,
      ),
      secondaryAmount: ngn != null && usdc != null ? `${formatUsdcAmount(usdc)} USDC` : undefined,
      icon: "phone",
      slow,
    };
  }

  const direction: Direction = isIncoming(primary) ? "in" : "out";
  const value = usdc != null ? `${formatUsdcAmount(usdc)} USDC` : formatNgn(ngn ?? 0);
  const counterparty = cleanNarration(primary.counterparty);

  let title: string;
  let icon: ActivityIcon = direction;
  switch (primary.type) {
    case "buy":
      title = "Bought USDC";
      icon = "swap";
      break;
    case "refund":
      title = "Refund";
      icon = "refund";
      break;
    case "deposit":
      title = usdc != null ? "USDC received" : "Naira added";
      break;
    case "send":
      title = direction === "in" ? "USDC received" : "USDC sent";
      break;
    default:
      title = direction === "in" ? "Money in" : "Money out";
  }

  return {
    title,
    subtitle: narration || counterparty || (direction === "in" ? "Received" : "Sent"),
    direction,
    amount: signed(direction, value),
    icon,
    slow,
    party: counterparty
      ? { label: direction === "in" ? "From" : "To", value: counterparty }
      : undefined,
  };
}

/** Status explanation shown in the detail view. */
export function statusExplanation(
  group: ActivityGroup,
  slow: boolean,
): { tone: "info" | "warning" | "error" | "neutral"; title: string; body: string } | null {
  switch (group.status) {
    case "pending":
    case "processing":
      return slow
        ? {
            tone: "warning",
            title: "Taking longer than usual",
            body: "This is still being processed. If it hasn't completed soon, contact support and quote the reference.",
          }
        : {
            tone: "info",
            title: "In progress",
            body: group.expectedHint
              ? `This ${group.expectedHint}. You don't need to do anything.`
              : "This is being processed. You don't need to do anything.",
          };
    case "failed":
      return {
        tone: "error",
        title: "This didn't go through",
        body: "If your balance changed, contact support and quote the reference.",
      };
    case "reversed":
      return {
        tone: "neutral",
        title: "Reversed",
        body: "This transaction was reversed.",
      };
    default:
      return null;
  }
}

/** Human label for one leg of a multi-step transaction. */
export function legLabel(leg: Transaction, kind: ActivityGroup["kind"]): string {
  if (kind === "bank_send" && isCreditLeg(leg)) return "USDC converted to Naira";
  if (isPayoutLeg(leg)) {
    const { name, bank } = parseWithdrawalParty(leg.narration ?? leg.counterparty ?? "");
    const to = partyText(name, bank);
    return to ? `Paid out to ${to}` : "Paid out to bank";
  }
  return cleanNarration(leg.narration ?? leg.counterparty) || "Ledger entry";
}

/** Customer-facing reference: the shared group key for multi-step items, else the leg reference. */
export function activityReference(group: ActivityGroup): string | undefined {
  if (group.legs.length > 1) {
    const key = group.legs.map((l) => l.groupKey).find(Boolean);
    if (key) return key;
  }
  return group.legs.map((l) => l.reference).find(Boolean) ?? undefined;
}
