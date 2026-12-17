import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from "date-fns";

export function formatNgn(amount: number | string | null | undefined): string {
  const n = typeof amount === "string" ? Number(amount) : (amount ?? 0);
  if (Number.isNaN(n)) return "₦0.00";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(n);
}

export function formatUsdc(amount: number | string | null | undefined): string {
  const n = typeof amount === "string" ? Number(amount) : (amount ?? 0);
  if (Number.isNaN(n)) return "0.00 USDC";
  return `${n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })} USDC`;
}

export function truncateAddress(address: string, start = 6, end = 4): string {
  if (!address || address.length <= start + end) return address;
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

export function formatRelative(iso: string): string {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true });
  } catch {
    return iso;
  }
}

export function formatTxDate(iso: string): string {
  try {
    const d = parseISO(iso);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "MMM d, yyyy");
  } catch {
    return iso;
  }
}

export function formatTime(iso: string): string {
  try {
    return format(parseISO(iso), "h:mm a");
  } catch {
    return "";
  }
}

export function ngnToUsdc(ngn: number, rate: number): number {
  if (!rate) return 0;
  return Math.round((ngn / rate) * 1e6) / 1e6;
}

export function usdcToNgn(usdc: number, rate: number): number {
  return Math.round(usdc * rate * 100) / 100;
}

/** "25000.5" → "25,000.5" while typing; keeps a trailing dot. */
export function formatAmountDraft(raw: string): string {
  if (!raw) return "";
  const [whole, frac] = raw.split(".");
  const grouped = (whole ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac !== undefined ? `${grouped || "0"}.${frac}` : grouped;
}

/** USDC amount without the unit, for places where the unit is shown separately. */
export function formatUsdcAmount(amount: number | string | null | undefined): string {
  const n = typeof amount === "string" ? Number(amount) : (amount ?? 0);
  if (Number.isNaN(n)) return "0.00";
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Whole-naira display for rates and estimates, e.g. "₦1,550". */
export function formatNgnWhole(amount: number | null | undefined): string {
  const n = Number(amount ?? 0);
  return `₦${Math.round(Number.isFinite(n) ? n : 0).toLocaleString("en-NG")}`;
}

export function formatDateTime(iso: string): string {
  try {
    return format(parseISO(iso), "d MMM yyyy, h:mm a");
  } catch {
    return iso;
  }
}

export function formatAccountNumber(nuban: string): string {
  const d = nuban.replace(/\D/g, "");
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : nuban;
}

/** Groups a long wallet address into blocks of 4 for easier reading aloud. */
export function groupAddress(address: string): string {
  return address.replace(/(.{4})/g, "$1 ").trim();
}
