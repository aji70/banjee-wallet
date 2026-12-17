import { cleanBankDisplayName } from "@/lib/bank-name";
import type { Transaction, TxStatus } from "@/types";

export type ActivityKind = "bank_send" | "airtime" | "bill" | "buy" | "sell" | "other";

/** Utility bills that aren't airtime or data. */
const UTILITY_TYPES = new Set<Transaction["type"]>(["electricity", "cable", "betting"]);

export interface ActivityGroup {
  id: string;
  kind: ActivityKind;
  title: string;
  status: TxStatus;
  createdAt: string;
  amountUsdc?: number;
  amountNgn?: number;
  legs: Transaction[];
  /** Expected settlement window copy, e.g. "usually completes in 5–10 min". */
  expectedHint?: string;
  /** Minutes after createdAt when a pending item becomes overdue. */
  overdueAfterMinutes: number;
  supportHref: string;
}

function baseReference(ref: string | undefined | null): string | null {
  if (!ref) return null;
  const trimmed = ref.trim();
  if (!trimmed) return null;
  return trimmed.replace(/_(?:credit|debit|fund|payout|delivery)$/i, "");
}

function combineStatus(statuses: TxStatus[]): TxStatus {
  if (statuses.some((s) => s === "failed")) return "failed";
  if (statuses.some((s) => s === "reversed")) return "reversed";
  if (statuses.every((s) => s === "success")) return "success";
  if (statuses.some((s) => s === "processing")) return "processing";
  return "pending";
}

export function parseUsdcFromText(text: string): number | undefined {
  const m =
    text.match(/\(([\d.]+)\s*USDC\)/i) ||
    text.match(/\(([\d.]+)\s*via\s+\w+\)/i) ||
    text.match(/([\d.]+)\s*USDC/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : undefined;
}

export function parseWithdrawalParty(text: string): {
  name?: string;
  bank?: string;
} {
  const cleaned = String(text ?? "").trim();
  // New: "Withdrawal to NAME · BANK"
  let m = cleaned.match(/Withdrawal\s+to\s+(.+?)\s*·\s*(.+)$/i);
  if (m) {
    return { name: m[1].trim(), bank: cleanBankDisplayName(m[2].trim()) };
  }
  // Legacy: "Withdrawal to NAME (BANK)" — BANK may itself contain parentheses
  // e.g. "… (Paycom (Opay))" from wrapping an already-parenthesized provider name.
  m = cleaned.match(/^Withdrawal\s+to\s+(.+)$/i);
  if (m) {
    const rest = m[1].trim();
    if (rest.endsWith(")")) {
      let depth = 0;
      for (let i = rest.length - 1; i >= 0; i--) {
        const ch = rest[i];
        if (ch === ")") depth += 1;
        else if (ch === "(") {
          depth -= 1;
          if (depth === 0) {
            const name = rest.slice(0, i).trim();
            const bank = cleanBankDisplayName(rest.slice(i + 1, -1).trim());
            if (name) return { name, bank };
            break;
          }
        }
      }
    }
  }
  return {};
}

export function isCreditLeg(tx: Transaction): boolean {
  if (tx.direction === "CREDIT") return true;
  if (tx.type === "deposit") return true;
  const n = (tx.narration ?? tx.counterparty ?? "").toLowerCase();
  return n.includes("bank send") && n.includes("→ngn");
}

export function isPayoutLeg(tx: Transaction): boolean {
  if (tx.type === "bank_send") return true;
  const n = (tx.narration ?? tx.counterparty ?? "").toLowerCase();
  return n.includes("withdrawal");
}

function isWhatsAppBankSendNarration(tx: Transaction): boolean {
  const n = (tx.narration ?? tx.counterparty ?? "").toLowerCase();
  return n.includes("whatsapp bank send") || n.includes("bank send →ngn");
}

function kindForLegs(legs: Transaction[]): ActivityKind {
  const text = legs.map((l) => `${l.narration ?? ""} ${l.counterparty ?? ""}`).join(" ").toLowerCase();
  if (legs.some((l) => UTILITY_TYPES.has(l.type))) return "bill";
  if (text.includes("airtime") || legs.some((l) => l.type === "airtime")) return "airtime";
  if (text.includes("data") || legs.some((l) => l.type === "data")) return "airtime";
  if (
    text.includes("bank send") ||
    text.includes("withdrawal") ||
    legs.some((l) => l.type === "bank_send" || l.type === "sell")
  ) {
    return "bank_send";
  }
  if (legs.some((l) => l.type === "buy")) return "buy";
  if (legs.some((l) => l.type === "sell")) return "sell";
  return "other";
}

function expectedFor(kind: ActivityKind): {
  expectedHint: string;
  overdueAfterMinutes: number;
} {
  switch (kind) {
    case "bank_send":
    case "sell":
      return {
        expectedHint: "usually completes in 5–10 min",
        overdueAfterMinutes: 30,
      };
    case "bill":
      return {
        expectedHint: "usually completes in a few minutes",
        overdueAfterMinutes: 20,
      };
    case "airtime":
      return {
        expectedHint: "usually completes in 1–2 min",
        overdueAfterMinutes: 10,
      };
    case "buy":
      return {
        expectedHint: "usually completes in a few minutes",
        overdueAfterMinutes: 30,
      };
    default:
      return {
        expectedHint: "usually completes in a few minutes",
        overdueAfterMinutes: 30,
      };
  }
}

function formatSoldTitle(
  usdc: number | undefined,
  ngn: number | undefined,
  name?: string,
  bank?: string,
): string {
  const usdcPart =
    usdc != null
      ? `${Number(usdc).toLocaleString("en-US", { maximumFractionDigits: 6 })} USDC`
      : "USDC";
  const ngnPart =
    ngn != null
      ? `₦${Number(ngn).toLocaleString("en-NG", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "NGN";
  const toPart =
    name && bank
      ? bank.includes("(")
        ? ` to ${name} · ${bank}`
        : ` to ${name} (${bank})`
      : name
        ? ` to ${name}`
        : bank
          ? bank.includes("(")
            ? ` · ${bank}`
            : ` (${bank})`
          : "";
  return `Sold ${usdcPart} → ${ngnPart}${toPart}`;
}

function titleForGroup(legs: Transaction[], kind: ActivityKind): string {
  const credit =
    legs.find(isWhatsAppBankSendNarration) ?? legs.find(isCreditLeg);
  const payout =
    legs.find((l) => isPayoutLeg(l) && !isWhatsAppBankSendNarration(l)) ??
    legs.find(isPayoutLeg);
  const creditText = credit?.narration ?? credit?.counterparty ?? "";
  const payoutText = payout?.narration ?? payout?.counterparty ?? "";

  // Paired (or credit+payout) bank send → one user-facing sell line
  if (
    legs.length >= 2 &&
    (kind === "bank_send" || kind === "sell") &&
    (credit || payout)
  ) {
    const usdc =
      credit?.amountUsdc ??
      parseUsdcFromText(creditText) ??
      legs.map((l) => l.amountUsdc).find((n) => n != null);
    const ngn =
      payout?.amountNgn ??
      credit?.amountNgn ??
      legs.map((l) => l.amountNgn).find((n) => n != null && n > 0);
    const { name, bank } = parseWithdrawalParty(payoutText);
    return formatSoldTitle(usdc, ngn, name, bank);
  }

  if (legs.length === 1) {
    const tx = legs[0]!;
    const raw = (tx.narration ?? tx.counterparty ?? "").trim();
    if (isPayoutLeg(tx)) {
      const { name, bank } = parseWithdrawalParty(raw);
      const ngn =
        tx.amountNgn != null
          ? `₦${Number(tx.amountNgn).toLocaleString("en-NG", {
              minimumFractionDigits: 2,
            })}`
          : null;
      if (name || bank || ngn) {
        const bankPart = bank
          ? bank.includes("(")
            ? ` · ${bank}`
            : ` (${bank})`
          : "";
        return `Bank send${ngn ? ` · ${ngn}` : ""}${name ? ` to ${name}` : ""}${bankPart}`;
      }
    }
    const label = tx.type.replace("_", " ");
    const display = raw.replace(/\(([^()]*\([^)]+\))\)/g, (_m, inner: string) =>
      cleanBankDisplayName(inner),
    );
    return display ? `${label} · ${display}` : label;
  }

  return `Multi-step · ${legs.length} legs`;
}

function amountsFor(legs: Transaction[]): {
  amountUsdc?: number;
  amountNgn?: number;
} {
  const usdc = legs.map((l) => l.amountUsdc).find((n) => n != null && n > 0);
  const ngn = legs
    .filter((l) => l.type === "bank_send" || isPayoutLeg(l))
    .map((l) => l.amountNgn)
    .find((n) => n != null && n > 0);
  const fallbackNgn = legs.map((l) => l.amountNgn).find((n) => n != null && n > 0);
  return {
    amountUsdc: usdc,
    amountNgn: ngn ?? fallbackNgn,
  };
}

/**
 * Pair ledger legs that share a base reference (`PAY-…` + `PAY-…_credit`),
 * then heuristically pair legacy WhatsApp bank-send rows by amount + time.
 */
export function groupActivityItems(items: Transaction[]): ActivityGroup[] {
  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const used = new Set<string>();
  const groups: ActivityGroup[] = [];

  const byBase = new Map<string, Transaction[]>();
  for (const tx of sorted) {
    const base =
      (tx.groupKey && String(tx.groupKey).trim()) ||
      baseReference(tx.reference);
    if (!base) continue;
    if (!byBase.has(base)) byBase.set(base, []);
    byBase.get(base)!.push(tx);
  }

  for (const [base, legs] of byBase) {
    if (legs.length < 2) continue;
    // Prefer pairs that look like credit + payout
    const hasPair =
      legs.some(isCreditLeg) && legs.some(isPayoutLeg)
        ? true
        : legs.length >= 2;
    if (!hasPair) continue;
    for (const leg of legs) used.add(leg.id);
    const kind = kindForLegs(legs);
    const { expectedHint, overdueAfterMinutes } = expectedFor(kind);
    const { amountUsdc, amountNgn } = amountsFor(legs);
    // Enrich credit leg with parsed USDC for title
    const enriched = legs.map((l) => {
      if (l.amountUsdc != null) return l;
      const parsed = parseUsdcFromText(l.narration ?? l.counterparty ?? "");
      return parsed != null ? { ...l, amountUsdc: parsed } : l;
    });
    groups.push({
      id: `grp_${base}`,
      kind,
      title: titleForGroup(enriched, kind),
      status: combineStatus(enriched.map((l) => l.status)),
      createdAt: enriched.reduce(
        (earliest, l) =>
          new Date(l.createdAt) < new Date(earliest) ? l.createdAt : earliest,
        enriched[0]!.createdAt,
      ),
      amountUsdc,
      amountNgn,
      legs: enriched.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
      expectedHint,
      overdueAfterMinutes,
      supportHref: "/profile",
    });
  }

  // Heuristic pairing for legacy rows without shared reference
  const leftovers = sorted.filter((tx) => !used.has(tx.id));
  const credits = leftovers.filter(
    (tx) => isWhatsAppBankSendNarration(tx) || (isCreditLeg(tx) && isWhatsAppBankSendNarration(tx)),
  );
  const payouts = leftovers.filter(
    (tx) => isPayoutLeg(tx) && !isWhatsAppBankSendNarration(tx),
  );

  for (const credit of credits) {
    if (used.has(credit.id)) continue;
    const creditNgn = credit.amountNgn ?? 0;
    const creditTs = new Date(credit.createdAt).getTime();
    const match = payouts.find((p) => {
      if (used.has(p.id)) return false;
      const sameAmount =
        creditNgn > 0 &&
        p.amountNgn != null &&
        Math.abs(p.amountNgn - creditNgn) < 0.02;
      const dt = Math.abs(new Date(p.createdAt).getTime() - creditTs);
      return sameAmount && dt < 15 * 60_000;
    });
    if (!match) continue;
    used.add(credit.id);
    used.add(match.id);
    const legs = [credit, match].map((l) => {
      if (l.amountUsdc != null) return l;
      const parsed = parseUsdcFromText(l.narration ?? l.counterparty ?? "");
      return parsed != null ? { ...l, amountUsdc: parsed } : l;
    });
    const kind: ActivityKind = "bank_send";
    const { expectedHint, overdueAfterMinutes } = expectedFor(kind);
    const { amountUsdc, amountNgn } = amountsFor(legs);
    groups.push({
      id: `grp_heur_${credit.id}`,
      kind,
      title: titleForGroup(legs, kind),
      status: combineStatus(legs.map((l) => l.status)),
      createdAt:
        new Date(credit.createdAt) < new Date(match.createdAt)
          ? credit.createdAt
          : match.createdAt,
      amountUsdc,
      amountNgn,
      legs: legs.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
      expectedHint,
      overdueAfterMinutes,
      supportHref: "/profile",
    });
  }

  for (const tx of leftovers) {
    if (used.has(tx.id)) continue;
    used.add(tx.id);
    const kind = kindForLegs([tx]);
    const { expectedHint, overdueAfterMinutes } = expectedFor(kind);
    const narration = (tx.narration ?? tx.counterparty ?? "").trim();
    const enriched =
      tx.amountUsdc == null
        ? {
            ...tx,
            amountUsdc: parseUsdcFromText(narration),
            counterparty: narration,
            narration,
          }
        : { ...tx, counterparty: narration, narration };
    groups.push({
      id: tx.id,
      kind,
      title: titleForGroup([enriched], kind),
      status: enriched.status,
      createdAt: enriched.createdAt,
      amountUsdc: enriched.amountUsdc,
      amountNgn: enriched.amountNgn,
      legs: [enriched],
      expectedHint,
      overdueAfterMinutes,
      supportHref: "/profile",
    });
  }

  return groups.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function isPendingLike(status: TxStatus): boolean {
  return status === "pending" || status === "processing";
}

export function isOverdue(group: ActivityGroup, now = Date.now()): boolean {
  if (!isPendingLike(group.status)) return false;
  const ageMin = (now - new Date(group.createdAt).getTime()) / 60_000;
  return ageMin > group.overdueAfterMinutes;
}
