"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { CurrencyLogo } from "@/components/ui/brand-image";
import { SummaryList } from "@/components/ui/summary-list";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { useRates } from "@/hooks/use-api";
import { formatDateTime, formatNgnWhole, formatRelative, formatUsdcAmount } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function RatesPage() {
  const { data: rates, refetch, isFetching, isPending, isError } = useRates();

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="USDC rates"
        description={rates ? `Updated ${formatRelative(rates.timestamp)}` : "The same rates as WhatsApp"}
        back="/dashboard"
        actions={
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh rates"
            className="flex size-10 items-center justify-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg disabled:opacity-50"
          >
            <RefreshCw className={cn("size-[18px]", isFetching && "animate-spin")} aria-hidden />
          </button>
        }
      />

      {isError && !rates ? (
        <Notice
          tone="error"
          title="Rates aren't available right now"
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        >
          Check your connection, or ask for rates in WhatsApp.
        </Notice>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-center gap-3 py-2" aria-hidden>
            <CurrencyLogo currency="usdc" size={44} />
            <span className="text-title text-fg-muted">⇄</span>
            <CurrencyLogo currency="ngn" size={44} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <RateTile label="You buy at" hint="per 1 USDC" value={rates?.buyRateNgn} loading={isPending} />
            <RateTile label="You sell at" hint="per 1 USDC" value={rates?.sellRateNgn} loading={isPending} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/buy-sell?mode=sell" className={buttonVariants({ variant: "secondary" })}>
              Sell USDC
            </Link>
            <Link href="/send?asset=ngn" className={buttonVariants({ variant: "secondary" })}>
              Send to a bank
            </Link>
          </div>

          {rates && (
            <>
              <p className="mb-2 mt-7 px-1 text-small font-medium text-fg">Limits and fees</p>
              <SummaryList
                items={[
                  ...(rates.sellFeeNgn != null
                    ? [{ label: "Fee per sale", value: formatNgnWhole(rates.sellFeeNgn) }]
                    : []),
                  ...(rates.maxOrderUsdc
                    ? [{ label: "Most per sale", value: `${formatUsdcAmount(rates.maxOrderUsdc)} USDC` }]
                    : []),
                  ...(rates.minBankSendNgn
                    ? [{ label: "Smallest bank transfer", value: formatNgnWhole(rates.minBankSendNgn) }]
                    : []),
                  ...(rates.maxBankSendNgn
                    ? [{ label: "Largest bank transfer", value: formatNgnWhole(rates.maxBankSendNgn) }]
                    : []),
                  { label: "Last updated", value: formatDateTime(rates.timestamp) },
                ]}
              />
              <p className="mt-3 px-1 text-small text-fg-muted">
                Rates can change. If the rate moves while you review a sale, we show you the new quote before you confirm.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

function RateTile({
  label,
  hint,
  value,
  loading,
}: {
  label: string;
  hint: string;
  value?: number;
  loading: boolean;
}) {
  return (
    <div className="rounded-panel bg-surface p-4">
      <p className="text-small text-fg-muted">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-7 w-24" />
      ) : (
        <p className="mt-1 text-amount font-semibold tabular-nums text-fg">
          {value != null ? formatNgnWhole(value) : "—"}
        </p>
      )}
      <p className="text-micro text-fg-muted">{hint}</p>
    </div>
  );
}
