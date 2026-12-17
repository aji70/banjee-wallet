"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Plus } from "lucide-react";
import { HideBalancesButton } from "@/components/user/balance-summary";
import { WhatsAppLogo, CurrencyLogo, UsdcOnNetwork, type CurrencyId } from "@/components/ui/brand-image";
import { PageHeader, SectionHeader } from "@/components/ui/page-header";
import { ListGroup, ListRow } from "@/components/ui/list";
import { Skeleton, RowsSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { WaveCard } from "@/components/ui/wave-card";
import { useNgnBalance, useRates, useWallets } from "@/hooks/use-api";
import { friendlyError } from "@/lib/errors";
import {
  formatNgn,
  formatNgnWhole,
  formatUsdcAmount,
  truncateAddress,
} from "@/lib/format";
import { walletSpendableUsd, walletsSpendableUsd } from "@/lib/wallet-balance";
import { whatsappLink } from "@/lib/whatsapp";
import { usePrefsStore } from "@/store/auth";
import type { CryptoWallet } from "@/types";

const MASK = "••••••";

export default function WalletsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Wallets" actions={<HideBalancesButton className="-mr-2" />} />
      <div className="space-y-8">
        <NairaWallet />
        <UsdcWallet />
      </div>
    </div>
  );
}

function BalanceBlock({
  label,
  value,
  note,
  hidden,
  currency,
}: {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  hidden: boolean;
  currency: CurrencyId;
}) {
  return (
    <div className="flex items-start gap-3">
      <CurrencyLogo currency={currency} size={40} className="mt-0.5" />
      <div className="min-w-0">
      <p className="text-small text-fg-muted">{label}</p>
      <p className="mt-1 text-display font-semibold tabular-nums text-fg">{hidden ? MASK : value}</p>
      {note && <p className="mt-1 text-small text-fg-muted tabular-nums">{hidden ? MASK : note}</p>}
      </div>
    </div>
  );
}

function ActionLinks({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex flex-wrap gap-2">{children}</div>;
}

function NairaWallet() {
  const hidden = usePrefsStore((s) => s.hideBalances);
  const { data, isPending, isError, error, refetch } = useNgnBalance();
  const locked = Number(data?.locked ?? 0);

  return (
    <section id="naira" aria-labelledby="naira-title" className="scroll-mt-6">
      <SectionHeader id="naira-title" title="Naira" />
      {isError ? (
        <Notice
          tone="error"
          title="We couldn't load your Naira balance"
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(error, "load")}
        </Notice>
      ) : (
        <WaveCard tone="brand" className="p-5">
          {isPending ? (
            <div className="space-y-2" role="status" aria-label="Loading balance">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-9 w-44" />
            </div>
          ) : (
            <BalanceBlock
              label="Available"
              currency="ngn"
              hidden={hidden}
              value={formatNgn(data?.available)}
              note={locked > 0 ? `${formatNgn(locked)} on hold for transfers in progress` : undefined}
            />
          )}
          <ActionLinks>
            <Link href="/send?asset=ngn" className={buttonVariants({ size: "sm" })}>
              <ArrowUpRight aria-hidden />
              Send to bank
            </Link>
            <Link href="/receive?asset=ngn" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              <Plus aria-hidden />
              Add Naira
            </Link>
          </ActionLinks>
        </WaveCard>
      )}
    </section>
  );
}

function UsdcWallet() {
  const hidden = usePrefsStore((s) => s.hideBalances);
  const { data: wallets, isPending, isError, error, refetch } = useWallets();
  const { data: rates } = useRates();
  const total = walletsSpendableUsd(wallets);

  return (
    <section id="usdc" aria-labelledby="usdc-title" className="scroll-mt-6">
      <SectionHeader id="usdc-title" title="USDC" />
      {isError ? (
        <Notice
          tone="error"
          title="We couldn't load your USDC wallets"
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(error, "load")}
        </Notice>
      ) : isPending ? (
        <RowsSkeleton rows={2} />
      ) : !wallets?.length ? (
        <div className="rounded-panel bg-surface">
          <EmptyState
            illustration={<CurrencyLogo currency="usdc" size={56} />}
            title="No USDC wallet linked yet"
            description="Check your balance once in WhatsApp. Your wallet will show here right after."
            action={
              <a
                href={whatsappLink("balance")}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                <WhatsAppLogo size={16} />
                Open WhatsApp
              </a>
            }
          />
        </div>
      ) : (
        <>
          <WaveCard className="p-5">
            <BalanceBlock
              label="Total"
              currency="usdc"
              hidden={hidden}
              value={
                <>
                  {formatUsdcAmount(total)}{" "}
                  <span className="text-body font-medium tracking-normal text-fg-muted">USDC</span>
                </>
              }
              note={rates ? `≈ ${formatNgnWhole(total * rates.sellRateNgn)} at today's sell rate` : undefined}
            />
            <ActionLinks>
              <Link href="/receive?asset=usdc" className={buttonVariants({ size: "sm" })}>
                <ArrowDownLeft aria-hidden />
                Receive
              </Link>
              <Link href="/send?asset=usdc" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                <ArrowUpRight aria-hidden />
                Send
              </Link>
              <Link href="/buy-sell?mode=sell" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                <ArrowLeftRight aria-hidden />
                Sell for Naira
              </Link>
            </ActionLinks>
          </WaveCard>

          <p className="mb-2 mt-5 px-1 text-small font-medium text-fg">By network</p>
          <ListGroup>
            {wallets.map((w) => (
              <NetworkRow key={w.id} wallet={w} hidden={hidden} />
            ))}
          </ListGroup>
          <p className="mt-2 px-1 text-small text-fg-muted">
            Your USDC is held on the Stellar and Celo networks. Anyone sending you USDC must use
            the same network as the address you share.
          </p>
        </>
      )}
    </section>
  );
}

function NetworkRow({ wallet: w, hidden }: { wallet: CryptoWallet; hidden: boolean }) {
  const isCelo = w.type === "celo";
  const stables = isCelo
    ? (
        [
          ["usdc", "USDC", w.balanceUsdc],
          ["usdt", "USDT", w.balanceUsdt],
          ["cusd", "cUSD", w.balanceCusd],
        ] as const
      ).filter(([, , v]) => Number(v ?? 0) > 0)
    : [];
  const breakdown = isCelo
    ? stables.length
      ? (
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            {stables.map(([id, k, v]) => (
              <span key={id} className="inline-flex items-center gap-1">
                <CurrencyLogo currency={id} size={14} />
                {k} {formatUsdcAmount(v as number)}
              </span>
            ))}
          </span>
        )
      : ""
    : w.balanceXlm != null
      ? `${Number(w.balanceXlm).toFixed(2)} XLM for network fees`
      : "";

  return (
    <ListRow
      href={`/receive?asset=usdc&network=${w.type}`}
      chevron
      leading={<UsdcOnNetwork network={w.type} size={40} />}
      title={
        <span className="flex items-center gap-2">
          {isCelo ? "Celo" : "Stellar"}
          {w.status !== "active" && (
            <span className="rounded bg-warning-soft px-1.5 py-px text-micro font-medium text-warning">
              Setting up
            </span>
          )}
        </span>
      }
      subtitle={hidden ? truncateAddress(w.address, 6, 4) : breakdown || truncateAddress(w.address, 6, 4)}
      trailing={
        <span className="text-body font-medium tabular-nums text-fg">
          {hidden ? "••••" : formatUsdcAmount(walletSpendableUsd(w))}
        </span>
      }
    />
  );
}
