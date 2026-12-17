"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight, Flame } from "lucide-react";
import { Avatar } from "@/components/user/avatar";
import { Illustration, WhatsAppLogo } from "@/components/ui/brand-image";
import { WaveCard } from "@/components/ui/wave-card";
import { BalanceSummary, HideBalancesButton } from "@/components/user/balance-summary";
import { FundingAccountPanel } from "@/components/user/funding-account";
import { moneyActions } from "@/components/user/nav-config";
import { BILL_SERVICES, billServiceHref } from "@/lib/bill-services";
import { TransactionFeed } from "@/components/user/transaction-feed";
import { SectionHeader } from "@/components/ui/page-header";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { Notice } from "@/components/ui/notice";
import { Button } from "@/components/ui/button";
import { InstallAppCard } from "@/components/shared/install-app";
import { useProfile, useRates, useRewards, useTransactions } from "@/hooks/use-api";
import { friendlyError } from "@/lib/errors";
import { formatNgnWhole, formatRelative } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const txs = useTransactions();
  // Loads the photo and KYC tier into the session user.
  useProfile();
  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? user?.username ?? null;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
      <div className="min-w-0">
        <header className="mb-4 flex items-center justify-between gap-3 lg:mb-6">
          <Link href="/profile" className="flex min-w-0 items-center gap-3" aria-label="Account">
            <Avatar
              src={user?.avatarUrl}
              name={user?.fullName ?? user?.username}
              className="size-10 text-body"
            />
            <div className="min-w-0">
              <p className="text-small text-fg-muted">{greeting()}</p>
              <h1 className="truncate text-title font-semibold text-fg">
                {firstName ?? "Welcome back"}
              </h1>
            </div>
          </Link>
          <HideBalancesButton className="-mr-2" />
        </header>

        <BalanceSummary linkRows />

        <nav aria-label="Move money" className="mt-4">
          <ul className="grid grid-cols-4 gap-2">
            {moneyActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <li key={action.href}>
                  <Link
                    href={action.href}
                    className="group flex flex-col items-center gap-1.5 rounded-panel py-2 text-center"
                  >
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-full transition-colors",
                        i === 0
                          ? "bg-primary text-primary-fg group-hover:bg-primary-hover"
                          : "bg-surface text-fg group-hover:bg-surface-3",
                      )}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-micro font-medium text-fg sm:text-small">
                      {action.shortLabel ?? action.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <PayBills />

        <div className="mt-4 space-y-2">
          <InstallAppCard />
          <PointsRow />
          {(user?.kycTier ?? 0) < 2 && <VerifyRow tier={user?.kycTier ?? 0} />}
        </div>

        <div className="mt-2 lg:hidden">
          <RatesRow />
        </div>

        <section aria-labelledby="recent-activity" className="mt-7">
          <SectionHeader
            id="recent-activity"
            title="Recent activity"
            action={
              txs.data?.items.length ? (
                <Link
                  href="/activity"
                  className="flex h-8 items-center rounded-md px-1 text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
                >
                  See all
                </Link>
              ) : undefined
            }
          />
          {txs.isPending && txs.fetchStatus === "paused" ? (
            <Notice tone="neutral" title="You're offline">
              Your recent activity will load when you reconnect.
            </Notice>
          ) : txs.isPending ? (
            <RowsSkeleton rows={4} />
          ) : txs.isError ? (
            <Notice
              tone="error"
              title="We couldn't load your activity"
              action={
                <Button variant="secondary" size="sm" onClick={() => void txs.refetch()}>
                  Try again
                </Button>
              }
            >
              {friendlyError(txs.error, "load")}
            </Notice>
          ) : (
            <TransactionFeed
              items={txs.data?.items ?? []}
              limit={5}
              filters={false}
              emptyAction={
                <Link href="/receive" className="text-small font-medium text-primary-soft-fg hover:underline dark:text-primary">
                  Add money to get started
                </Link>
              }
            />
          )}
        </section>
      </div>

      <aside className="hidden space-y-4 lg:block" aria-label="Rates and account details">
        <RatesRow />
        <FundingAccountPanel compact />
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2/60"
        >
          <WhatsAppLogo size={24} />
          <span className="flex-1 text-small">
            <span className="block font-medium text-fg">Continue in WhatsApp</span>
            <span className="text-fg-muted">Same account, same balances</span>
          </span>
          <ArrowUpRight className="size-4 text-fg-muted" aria-hidden />
        </a>
      </aside>
    </div>
  );
}

function RatesRow() {
  const { data: rates, isError } = useRates();
  return (
    <Link
      href="/rates"
      className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2/60"
    >
      <div className="min-w-0 flex-1">
        <p className="text-small font-medium text-fg">USDC rate</p>
        <p className="mt-0.5 truncate text-small text-fg-muted tabular-nums">
          {rates
            ? `Buy ${formatNgnWhole(rates.buyRateNgn)} · Sell ${formatNgnWhole(rates.sellRateNgn)}`
            : isError
              ? "Rates unavailable right now"
              : "Loading…"}
        </p>
      </div>
      {rates && (
        <span className="hidden text-micro text-fg-muted sm:inline">
          {formatRelative(rates.timestamp)}
        </span>
      )}
      <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
    </Link>
  );
}

function PointsRow() {
  const { data } = useRewards();
  return (
    <Link
      href="/rewards"
      className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2/60"
    >
      <Illustration name="gift" size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-small font-medium text-fg">BANJEE Points</p>
        <p className="mt-0.5 truncate text-small text-fg-muted">
          {data
            ? `${data.balance.toLocaleString("en-NG")} pts · Invite friends for ${data.referral.referrerPoints}`
            : "Earn points every day"}
        </p>
      </div>
      {data && data.streak.current > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-micro font-medium text-warning">
          <Flame className="size-3.5" aria-hidden />
          {data.streak.current}
        </span>
      )}
      <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
    </Link>
  );
}

function VerifyRow({ tier }: { tier: number }) {
  return (
    <Link
      href="/profile/verification"
      className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2/60"
    >
      <Illustration name="jewel" size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-small font-medium text-fg">
          {tier === 0 ? "Raise your limits" : "Unlock your highest limits"}
        </p>
        <p className="mt-0.5 truncate text-small text-fg-muted">
          {tier === 0 ? "Verify your BVN to reach Tier 1" : "Add your NIN to reach Tier 2"}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
    </Link>
  );
}

function PayBills() {
  return (
    <section aria-labelledby="pay-bills-title" className="mt-6">
      <SectionHeader
        id="pay-bills-title"
        title="Pay bills"
        action={
          <Link
            href="/bills"
            className="flex h-8 items-center rounded-md px-1 text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
          >
            See all
          </Link>
        }
      />
      <WaveCard>
      <ul className="grid grid-cols-5 gap-1.5 p-2 sm:gap-2 sm:p-3">
        {BILL_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <li key={service.id}>
              <Link
                href={billServiceHref(service.id)}
                className="group flex flex-col items-center gap-1.5 rounded-control px-0.5 py-2 text-center transition-colors hover:bg-primary-soft/70"
                aria-label={`${service.label}: ${service.description}`}
              >
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full transition-transform group-active:scale-95",
                    service.tone,
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-micro font-medium text-fg">{service.shortLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      </WaveCard>
    </section>
  );
}
