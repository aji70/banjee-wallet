import type { Rates } from "@/types";

/** Mirrors the WhatsApp sell quote (`buildSellQuote` in the backend). */
export function sellQuote(amountUsdc: number, rates: Pick<Rates, "sellRateNgn" | "sellFeeNgn">) {
  const gross = Math.round(amountUsdc * rates.sellRateNgn);
  const fee = Math.max(0, rates.sellFeeNgn ?? 0);
  return { gross, fee, payout: Math.max(0, gross - fee) };
}

/** Estimated USDC for a Naira amount at the buy rate. */
export function buyQuote(amountNgn: number, rates: Pick<Rates, "buyRateNgn">) {
  if (!rates.buyRateNgn) return { usdc: 0 };
  return { usdc: Math.floor((amountNgn / rates.buyRateNgn) * 100) / 100 };
}
