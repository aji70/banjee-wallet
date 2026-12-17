"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CurrencyLogo } from "@/components/ui/brand-image";
import { AirtimeDataFlow } from "@/components/user/bills/airtime-data-flow";
import { BettingFlow, ElectricityFlow, TvFlow } from "@/components/user/bills/utility-flows";
import { HeroBanner } from "@/components/user/commerce-ui";
import { useRates, useWallets } from "@/hooks/use-api";
import { BILL_SERVICES, billServiceHref, type BillServiceId } from "@/lib/bill-services";
import { formatNgnWhole, formatUsdcAmount } from "@/lib/format";
import { walletsSpendableUsd } from "@/lib/wallet-balance";
import { usePrefsStore } from "@/store/auth";
import { cn } from "@/lib/utils";

/** Airtime, data, TV, electricity and betting — one place, one switcher. */
export function BillsClient({ initialService }: { initialService: BillServiceId }) {
  const [service, setService] = useState<BillServiceId>(initialService);
  const { data: rates } = useRates();
  const wallets = useWallets();
  const hidden = usePrefsStore((s) => s.hideBalances);
  const usdc = walletsSpendableUsd(wallets.data);

  const choose = (id: BillServiceId) => {
    setService(id);
    // Keep the URL shareable without a navigation that would reset the page.
    window.history.replaceState(null, "", billServiceHref(id));
  };

  const header = (
    <>
      <Link
        href="/dashboard"
        className="-ml-2 mb-3 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-small font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Home
      </Link>

      <HeroBanner
        title="Pay bills"
        stats={[
          {
            label: "Spendable USDC",
            value: wallets.isPending ? "…" : hidden ? "••••" : formatUsdcAmount(usdc),
            icon: <CurrencyLogo currency="usdc" size={20} />,
          },
          {
            label: "Rate",
            value: rates ? `${formatNgnWhole(rates.sellRateNgn)} / USDC` : "…",
            icon: <CurrencyLogo currency="ngn" size={20} />,
          },
        ]}
      />

      <div
        role="group"
        aria-label="Bill type"
        className="mb-6 mt-4 grid grid-cols-5 gap-1.5 sm:gap-2"
      >
        {BILL_SERVICES.map((s) => {
          const Icon = s.icon;
          const active = s.id === service;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => choose(s.id)}
              className={cn(
                "flex min-w-0 flex-col items-center gap-1.5 rounded-panel border bg-surface px-1 py-3 text-center transition-colors",
                active ? "border-primary" : "border-transparent hover:border-border-strong",
              )}
            >
              <span className={cn("flex size-9 items-center justify-center rounded-full", s.tone)}>
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span
                className={cn(
                  "w-full truncate text-micro font-medium sm:text-small",
                  active ? "text-fg" : "text-fg-muted",
                )}
              >
                {s.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="mx-auto max-w-lg">
      {service === "airtime" || service === "data" ? (
        <AirtimeDataFlow key={service} category={service} header={header} />
      ) : service === "tv" ? (
        <TvFlow header={header} />
      ) : service === "electricity" ? (
        <ElectricityFlow header={header} />
      ) : (
        <BettingFlow header={header} />
      )}
    </div>
  );
}
