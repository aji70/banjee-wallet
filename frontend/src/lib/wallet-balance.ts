import type { CryptoWallet } from "@/types";

/**
 * Spendable USD-ish balance for portal totals.
 * Celo matches WhatsApp: USDC + USDT + cUSD as 1:1 digital dollars.
 * Stellar uses USDC only.
 */
export function walletSpendableUsd(w: CryptoWallet): number {
  if (typeof w.balanceTotal === "number" && Number.isFinite(w.balanceTotal)) {
    return w.balanceTotal;
  }
  if (w.type === "celo") {
    const usdc = Number(w.balanceUsdc ?? 0);
    const usdt = Number(w.balanceUsdt ?? 0);
    const cusd = Number(w.balanceCusd ?? 0);
    return Math.round((usdc + usdt + cusd) * 1e6) / 1e6;
  }
  return Number(w.balanceUsdc ?? 0);
}

export function walletsSpendableUsd(wallets: CryptoWallet[] | null | undefined): number {
  return (wallets ?? []).reduce((sum, w) => sum + walletSpendableUsd(w), 0);
}
