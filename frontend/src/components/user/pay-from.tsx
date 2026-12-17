"use client";

import { useId } from "react";
import { CurrencyLogo, UsdcOnNetwork } from "@/components/ui/brand-image";
import { Skeleton } from "@/components/ui/skeleton";
import { useNgnBalance, useWallets } from "@/hooks/use-api";
import { formatNgn, formatUsdcAmount } from "@/lib/format";
import { walletSpendableUsd } from "@/lib/wallet-balance";
import { cn } from "@/lib/utils";
import type { Network } from "@/types";

export type PaySource = "ngn" | Network;

type Option = {
  value: PaySource;
  label: string;
  balance: string;
  /** Whether this source can cover the amount (null = amount not known yet). */
  covers: boolean | null;
};

/**
 * Which balance pays. Naira pays bank transfers directly; USDC on Stellar or
 * Celo is converted at the sell rate — the same choice WhatsApp offers.
 */
export function PayFrom({
  value,
  onChange,
  sources,
  needNgn,
  needUsdc,
  label = "Pay from",
}: {
  value: PaySource | null;
  onChange: (v: PaySource) => void;
  sources: PaySource[];
  /** Naira needed when paying from the Naira balance. */
  needNgn?: number;
  /** USDC needed when paying from a USDC balance. */
  needUsdc?: number;
  label?: string;
}) {
  const name = useId();
  const ngn = useNgnBalance();
  const wallets = useWallets();

  if ((sources.includes("ngn") && ngn.isPending) || wallets.isPending) {
    return (
      <div>
        <p className="mb-1.5 text-small font-medium text-fg">{label}</p>
        <Skeleton className="h-28 w-full rounded-panel" />
      </div>
    );
  }

  const options: Option[] = [];
  for (const source of sources) {
    if (source === "ngn") {
      const available = Number(ngn.data?.available ?? 0);
      options.push({
        value: "ngn",
        label: "Naira balance",
        balance: formatNgn(available),
        covers: needNgn == null ? null : available + 1e-9 >= needNgn,
      });
      continue;
    }
    const wallet = wallets.data?.find((w) => w.type === source);
    if (!wallet) continue;
    const available = walletSpendableUsd(wallet);
    options.push({
      value: source,
      label: source === "celo" ? "USDC on Celo" : "USDC on Stellar",
      balance: `${formatUsdcAmount(available)} USDC`,
      covers: needUsdc == null ? null : available + 1e-9 >= needUsdc,
    });
  }

  if (!options.length) {
    return (
      <p className="rounded-panel bg-surface px-4 py-3 text-small text-fg-muted">
        No balance can pay for this yet.
      </p>
    );
  }

  return (
    <fieldset>
      <legend className={label ? "mb-1.5 text-small font-medium text-fg" : "sr-only"}>
        {label || "Pay from"}
      </legend>
      <div className="divide-y divide-border overflow-hidden rounded-panel bg-surface">
        {options.map((o) => {
          const disabled = o.covers === false;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-focus",
                value === o.value ? "bg-primary-soft/60" : "hover:bg-surface-2/60",
                disabled && "cursor-not-allowed opacity-55",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={value === o.value}
                disabled={disabled}
                onChange={() => onChange(o.value)}
                className="size-4 accent-[var(--primary)]"
              />
              {o.value === "ngn" ? (
                <CurrencyLogo currency="ngn" size={32} />
              ) : (
                <UsdcOnNetwork network={o.value} size={32} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-body font-medium text-fg">{o.label}</span>
                <span className="block text-small text-fg-muted tabular-nums">
                  {o.balance}
                  {disabled ? " · not enough" : ""}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** First source that can cover the amount, preferring the order given. */
export function useDefaultPaySource(
  sources: PaySource[],
  needNgn?: number,
  needUsdc?: number,
): PaySource | null {
  const ngn = useNgnBalance();
  const wallets = useWallets();
  for (const source of sources) {
    if (source === "ngn") {
      if (needNgn != null && Number(ngn.data?.available ?? 0) + 1e-9 >= needNgn) return "ngn";
      continue;
    }
    const wallet = wallets.data?.find((w) => w.type === source);
    if (wallet && needUsdc != null && walletSpendableUsd(wallet) + 1e-9 >= needUsdc) return source;
  }
  return null;
}
