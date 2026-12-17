"use client";

import Link from "next/link";
import { ChevronRight, Eye, EyeOff, RefreshCw } from "lucide-react";
import { CurrencyLogo } from "@/components/ui/brand-image";
import { Skeleton } from "@/components/ui/skeleton";
import { WaveCard } from "@/components/ui/wave-card";
import { useNgnBalance, useRates, useWallets } from "@/hooks/use-api";
import { formatNgn, formatNgnWhole, formatUsdcAmount } from "@/lib/format";
import { walletsSpendableUsd } from "@/lib/wallet-balance";
import { usePrefsStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const MASK = "••••••";

export function HideBalancesButton({ className }: { className?: string }) {
  const hidden = usePrefsStore((s) => s.hideBalances);
  const toggle = usePrefsStore((s) => s.toggleHideBalances);
  const Icon = hidden ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={hidden}
      aria-label={hidden ? "Show balances" : "Hide balances"}
      className={cn(
        "flex size-10 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg",
        className,
      )}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}

function OfflineInline() {
  return <p className="mt-1 text-small text-fg-muted">Shows when you&apos;re back online</p>;
}

function RetryInline({ onRetry, label }: { onRetry: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onRetry}
      className="mt-1 inline-flex items-center gap-1.5 text-small text-fg-muted hover:text-fg"
    >
      <RefreshCw className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}

/** USDC and Naira balances side by side (stacked on small phones). */
export function BalanceSummary({ linkRows = false }: { linkRows?: boolean }) {
  const hidden = usePrefsStore((s) => s.hideBalances);
  const wallets = useWallets();
  const ngn = useNgnBalance();
  const rates = useRates();

  const usdcTotal = walletsSpendableUsd(wallets.data);
  const ngnAvailable = Number(ngn.data?.available ?? 0);
  const ngnLocked = Number(ngn.data?.locked ?? 0);
  const usdcInNgn = rates.data ? usdcTotal * rates.data.sellRateNgn : null;

  const Row = linkRows ? LinkedCell : Cell;

  return (
    <WaveCard
      as="section"
      tone="brand"
      aria-label="Balances"
      className="grid shadow-[0_12px_32px_-18px_rgb(6_90_56/0.7)] sm:grid-cols-2 sm:divide-x sm:divide-border"
    >
      <Row href="/wallets#usdc" label="USDC" sublabel="Stellar and Celo" icon={<CurrencyLogo currency="usdc" size={20} />}>
        {wallets.isPending && wallets.fetchStatus === "paused" ? (
          <OfflineInline />
        ) : wallets.isPending ? (
          <Skeleton className="mt-1 h-8 w-32" />
        ) : wallets.isError ? (
          <RetryInline onRetry={() => void wallets.refetch()} label="Couldn't load. Retry" />
        ) : (
          <>
            <Amount hidden={hidden} value={formatUsdcAmount(usdcTotal)} unit="USDC" />
            <p className="mt-0.5 text-small text-fg-muted tabular-nums">
              {hidden ? MASK : usdcInNgn != null ? `≈ ${formatNgnWhole(usdcInNgn)}` : " "}
            </p>
          </>
        )}
      </Row>

      <div className="border-t border-border sm:border-t-0">
        <Row href="/wallets#naira" label="Naira" sublabel="Available to send" icon={<CurrencyLogo currency="ngn" size={20} />}>
          {ngn.isPending && ngn.fetchStatus === "paused" ? (
            <OfflineInline />
          ) : ngn.isPending ? (
            <Skeleton className="mt-1 h-8 w-32" />
          ) : ngn.isError ? (
            <RetryInline onRetry={() => void ngn.refetch()} label="Couldn't load. Retry" />
          ) : (
            <>
              <Amount hidden={hidden} value={formatNgn(ngnAvailable)} />
              <p className="mt-0.5 text-small text-fg-muted tabular-nums">
                {hidden ? MASK : ngnLocked > 0 ? `${formatNgn(ngnLocked)} on hold` : " "}
              </p>
            </>
          )}
        </Row>
      </div>
    </WaveCard>
  );
}

function Amount({ hidden, value, unit }: { hidden: boolean; value: string; unit?: string }) {
  if (hidden) {
    return (
      <p className="mt-1 text-amount font-semibold text-fg">
        <span aria-hidden>{MASK}</span>
        <span className="sr-only">Balance hidden</span>
      </p>
    );
  }
  return (
    <p className="mt-1 flex items-baseline gap-1.5 text-amount font-semibold text-fg tabular-nums">
      <span className="truncate">{value}</span>
      {unit && <span className="text-small font-medium tracking-normal text-fg-muted">{unit}</span>}
    </p>
  );
}

type CellProps = {
  href: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  children: React.ReactNode;
};

function Cell({ label, sublabel, icon, children }: CellProps) {
  return (
    <div className="px-4 py-4 sm:px-5">
      <p className="flex items-center gap-2 text-small text-fg-muted">
        {icon}
        <span className="font-medium text-fg">{label}</span> · {sublabel}
      </p>
      {children}
    </div>
  );
}

function LinkedCell({ href, label, sublabel, icon, children }: CellProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-2 px-4 py-4 transition-colors hover:bg-white/10 focus-visible:bg-white/10 active:bg-white/15 sm:px-5"
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-small text-fg-muted">
          {icon}
          <span className="font-medium text-fg">{label}</span> · {sublabel}
        </p>
        {children}
      </div>
      <ChevronRight
        className="size-4 shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
