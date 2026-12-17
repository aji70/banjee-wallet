"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, Landmark } from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import {
  CurrencyLogo,
  NetworkLogo,
  UsdcOnNetwork,
} from "@/components/ui/brand-image";
import { Notice } from "@/components/ui/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WaveCard } from "@/components/ui/wave-card";
import { DoneLink, FlowFooter } from "@/components/user/flow";
import { useDefaultPaySource } from "@/components/user/pay-from";
import { HeroBanner, LiveDot, Ticket } from "@/components/user/commerce-ui";
import {
  usePayoutAccounts,
  useRates,
  useToken,
  useWallets,
} from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { friendlyError, isAmbiguousMoneyOutcome } from "@/lib/errors";
import {
  formatAccountNumber,
  formatNgnWhole,
  formatRelative,
  formatUsdcAmount,
} from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { parseAmountDraft } from "@/components/ui/amount-input";
import { sellQuote } from "@/lib/quotes";
import { networkLabel } from "@/lib/recipient";
import { walletSpendableUsd, walletsSpendableUsd } from "@/lib/wallet-balance";
import { useUiStore, usePrefsStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { Network, PayoutAccount, SellResult } from "@/types";

type Mode = "buy" | "sell";
type FlowStep = "amount" | "review" | "result";

const SELL_SOURCES: Network[] = ["stellar", "celo"];
const QUICK_SHARES = [
  { label: "25%", share: 0.25 },
  { label: "50%", share: 0.5 },
  { label: "Max", share: 1 },
] as const;

export default function BuySellClient() {
  const router = useRouter();
  const params = useSearchParams();
  // Selling is live; buying is coming soon, so sell is the default.
  const mode: Mode = params.get("mode") === "buy" ? "buy" : "sell";
  const setMode = (next: Mode) =>
    router.replace(`/buy-sell?mode=${next}`, { scroll: false });

  return (
    <div className="mx-auto max-w-lg">
      <Link
        href="/dashboard"
        className="-ml-2 mb-3 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-small font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Home
      </Link>
      <RateHero />
      <ModeSwitch mode={mode} onChange={setMode} />
      {mode === "buy" ? <BuyUnavailable /> : <SellFlow />}
    </div>
  );
}

/** Live rates, the customer's USDC and what it's worth right now. */
function RateHero() {
  const { data: rates } = useRates();
  const wallets = useWallets();
  const hidden = usePrefsStore((s) => s.hideBalances);
  const usdc = walletsSpendableUsd(wallets.data);

  return (
    <HeroBanner
      eyebrow={
        <>
          <LiveDot className="text-[#b8f3cf]" />
          Sell rate
          {rates ? ` · updated ${formatRelative(rates.timestamp)}` : ""}
        </>
      }
      title={
        rates ? (
          <span className="flex items-baseline gap-2">
            <span className="tabular-nums">
              {formatNgnWhole(rates.sellRateNgn)}
            </span>
            <span className="text-body font-medium text-fg-muted">
              per USDC
            </span>
          </span>
        ) : (
          <Skeleton className="h-7 w-40" />
        )
      }
      stats={[
        {
          label: "Your USDC",
          value: wallets.isPending
            ? "…"
            : hidden
              ? "••••"
              : `${formatUsdcAmount(usdc)}${rates ? ` · ≈ ${formatNgnWhole(usdc * rates.sellRateNgn)}` : ""}`,
          icon: <CurrencyLogo currency="usdc" size={20} />,
        },
      ]}
    />
  );
}

/** Pill toggle with a sliding thumb. */
function ModeSwitch({
  mode,
  onChange,
}: {
  mode: Mode;
  onChange: (m: Mode) => void;
}) {
  const options: { value: Mode; label: string; badge?: string }[] = [
    { value: "sell", label: "Sell USDC" },
    { value: "buy", label: "Buy USDC", badge: "Soon" },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Buy or sell"
      className="relative my-4 grid grid-cols-2 rounded-full bg-surface p-1"
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-primary transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          mode === "buy" && "translate-x-full",
        )}
      />
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative z-10 flex h-10 items-center justify-center gap-2 rounded-full text-body font-medium transition-colors duration-300",
              active ? "text-primary-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {o.label}
            {o.badge && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[0.625rem] font-semibold uppercase tracking-wide",
                  active
                    ? "bg-white/20 text-primary-fg"
                    : "bg-warning-soft text-warning",
                )}
              >
                {o.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Buying isn't offered anywhere yet — WhatsApp says the same. */
function BuyUnavailable() {
  return (
    <div className="rounded-panel bg-surface px-5 py-8 text-center">
      <CurrencyLogo currency="usdc" size={48} className="mx-auto" />
      <h2 className="mt-4 text-heading font-semibold text-fg">
        Buying USDC is coming soon
      </h2>
      <p className="mx-auto mt-1 max-w-sm text-small text-fg-muted">
        For now you can receive USDC from another wallet or BANJEE user, and
        sell USDC for Naira.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link
          href="/receive?asset=usdc"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Receive USDC
        </Link>
        <Link
          href="/receive?asset=ngn"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Add Naira
        </Link>
      </div>
    </div>
  );
}

function SellFlow() {
  const [step, setStep] = useState<FlowStep>("amount");
  const [amount, setAmount] = useState("");
  const [network, setNetwork] = useState<Network | null>(null);
  const [result, setResult] = useState<SellResult | null>(null);

  if (step === "result" && result) return <SellOutcome initial={result} />;
  if (step === "review" && network) {
    return (
      <SellReview
        amount={amount}
        network={network}
        onBack={() => setStep("amount")}
        onDone={(r) => {
          setResult(r);
          setStep("result");
        }}
      />
    );
  }
  return (
    <SellAmount
      amount={amount}
      onAmount={setAmount}
      network={network}
      onNetwork={setNetwork}
      onNext={() => setStep("review")}
    />
  );
}

function defaultAccount(
  accounts: PayoutAccount[] | undefined,
): PayoutAccount | undefined {
  const usable = accounts?.filter((a) => a.id > 0 && Boolean(a.bankCode));
  return usable?.find((a) => a.isDefault) ?? usable?.[0];
}

function SellAmount({
  amount,
  onAmount,
  network,
  onNetwork,
  onNext,
}: {
  amount: string;
  onAmount: (v: string) => void;
  network: Network | null;
  onNetwork: (n: Network) => void;
  onNext: () => void;
}) {
  const {
    data: rates,
    isPending: ratesPending,
    isError: ratesError,
    refetch,
  } = useRates();
  const wallets = useWallets();
  const accounts = usePayoutAccounts();
  const [touched, setTouched] = useState(false);
  const value = Number(amount || 0);
  const suggested = useDefaultPaySource(
    SELL_SOURCES,
    undefined,
    value || undefined,
  );
  const available = SELL_SOURCES.filter((n) =>
    wallets.data?.some((w) => w.type === n),
  );
  // Before an amount is entered, show the network the customer picked or the first one they hold.
  const shownNetwork = (network ??
    suggested ??
    available[0] ??
    null) as Network | null;
  const chosen = (network ?? suggested) as Network | null;
  const account = defaultAccount(accounts.data);
  const walletFor = (n: Network | null) =>
    wallets.data?.find((w) => w.type === n);
  const balance = walletFor(shownNetwork)
    ? walletSpendableUsd(walletFor(shownNetwork)!)
    : 0;
  const quote = rates && value > 0 ? sellQuote(value, rates) : null;

  const error = useMemo(() => {
    if (!amount || value <= 0) return "Enter an amount.";
    if (rates?.maxOrderUsdc && value > rates.maxOrderUsdc) {
      return `The most you can sell at once is ${formatUsdcAmount(rates.maxOrderUsdc)} USDC.`;
    }
    if (rates) {
      const q = sellQuote(value, rates);
      if (rates.minBankSendNgn && q.payout < rates.minBankSendNgn) {
        return `That pays out less than the ${formatNgnWhole(rates.minBankSendNgn)} minimum.`;
      }
    }
    if (
      network &&
      walletFor(network) &&
      walletSpendableUsd(walletFor(network)!) + 1e-9 < value
    ) {
      return `You have ${formatUsdcAmount(walletSpendableUsd(walletFor(network)!))} USDC on ${networkLabel(network)}.`;
    }
    if (!chosen) return "You don't have enough USDC for this sale.";
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, value, rates, chosen, network, wallets.data]);

  if (ratesError) {
    return (
      <Notice
        tone="error"
        title="Rates aren't available right now"
        action={
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      >
        You can&apos;t sell until we can show you the current rate.
      </Notice>
    );
  }

  const loading = ratesPending || wallets.isPending || accounts.isPending;
  const setShare = (share: number) => {
    if (!balance) return;
    const cap = rates?.maxOrderUsdc
      ? Math.min(balance, rates.maxOrderUsdc)
      : balance;
    onAmount(parseAmountDraft(String(Math.floor(cap * share * 100) / 100), 2));
    if (shownNetwork) onNetwork(shownNetwork);
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (loading) return;
        setTouched(true);
        if (!error && chosen && account) {
          onNetwork(chosen);
          onNext();
        }
      }}
    >
      {/* ── Swap panel ─────────────────────────────────────────────── */}
      <div className="relative">
        <div
          className={cn(
            "rounded-sheet bg-surface p-4 ring-1 ring-transparent transition-shadow focus-within:ring-2 focus-within:ring-primary/40 sm:p-5",
            touched && error && "ring-2 ring-danger/50",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="sell-amount"
              className="text-small font-medium text-fg-muted"
            >
              You sell
            </label>
            {available.length > 1 ? (
              <div
                role="radiogroup"
                aria-label="Sell from"
                className="flex gap-1 rounded-full bg-surface-2 p-0.5"
              >
                {available.map((n) => {
                  const active = shownNetwork === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onNetwork(n)}
                      className={cn(
                        "flex h-7 items-center gap-1.5 rounded-full px-2.5 text-micro font-medium transition-all",
                        active
                          ? "bg-surface text-fg shadow-sm"
                          : "text-fg-muted hover:text-fg",
                      )}
                    >
                      <NetworkLogo network={n} size={14} />
                      {networkLabel(n)}
                    </button>
                  );
                })}
              </div>
            ) : shownNetwork ? (
              <span className="flex items-center gap-1.5 text-micro font-medium text-fg-muted">
                <NetworkLogo network={shownNetwork} size={14} />
                {networkLabel(shownNetwork)}
              </span>
            ) : null}
          </div>

          <div className="mt-2 flex items-center gap-3">
            <input
              id="sell-amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={
                amount
                  ? Number(amount.split(".")[0] || 0).toLocaleString("en-US") +
                    (amount.includes(".") ? `.${amount.split(".")[1]}` : "")
                  : ""
              }
              onChange={(e) => onAmount(parseAmountDraft(e.target.value, 2))}
              aria-invalid={touched && error ? true : undefined}
              aria-describedby="sell-note"
              className="min-w-0 flex-1 bg-transparent text-display font-semibold leading-none tracking-tight tabular-nums text-fg placeholder:text-fg-muted/40 focus:outline-none"
            />
            <span className="flex shrink-0 items-center gap-2 rounded-full bg-surface-2 py-1.5 pl-1.5 pr-3 text-body font-semibold text-fg">
              {shownNetwork ? (
                <UsdcOnNetwork network={shownNetwork} size={28} />
              ) : (
                <CurrencyLogo currency="usdc" size={28} />
              )}
              USDC
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-small text-fg-muted tabular-nums">
              {wallets.isPending
                ? "Loading balance…"
                : `Balance ${formatUsdcAmount(balance)} USDC`}
            </p>
            <div className="flex gap-1.5">
              {QUICK_SHARES.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={!balance}
                  onClick={() => setShare(q.share)}
                  className="h-7 rounded-full bg-surface-2 px-2.5 text-micro font-medium text-fg hover:bg-surface-3 disabled:opacity-40"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Swap arrow bridging the two halves */}
        <div className="relative z-10 -my-3 flex justify-center" aria-hidden>
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-full border-4 border-bg bg-surface-2 text-fg-muted",
            )}
          >
            <ArrowDown className="size-4" />
          </span>
        </div>

        <WaveCard
          tone="brand"
          pattern={false}
          className="rounded-sheet p-4 pt-5 sm:p-5 sm:pt-6"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-small font-medium text-fg-muted">You receive</p>
            {rates && (
              <p className="text-micro text-fg-muted tabular-nums">
                1 USDC = {formatNgnWhole(rates.sellRateNgn)}
              </p>
            )}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <p
              className="min-w-0 flex-1 truncate text-display font-semibold leading-none tracking-tight tabular-nums text-fg"
              aria-live="polite"
            >
              {quote ? (
                formatNgnWhole(quote.payout)
              ) : (
                <span className="text-fg-muted/60">₦0</span>
              )}
            </p>
            <span className="flex shrink-0 items-center gap-2 rounded-full bg-white/15 py-1.5 pl-1.5 pr-3 text-body font-semibold text-fg">
              <CurrencyLogo currency="ngn" size={28} />
              NGN
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-micro text-fg-muted tabular-nums">
            <p>Value {quote ? formatNgnWhole(quote.gross) : "—"}</p>
            <p className="text-right">
              Fee {rates ? formatNgnWhole(rates.sellFeeNgn ?? 0) : "—"}
            </p>
          </div>
        </WaveCard>
      </div>

      <p
        id="sell-note"
        className={cn(
          "mt-3 min-h-5 px-1 text-small",
          touched && error ? "text-danger" : "text-fg-muted",
        )}
      >
        {touched && error
          ? error
          : rates?.maxOrderUsdc
            ? `Sell up to ${formatUsdcAmount(rates.maxOrderUsdc)} USDC at a time.`
            : " "}
      </p>

      {/* ── Payout destination ─────────────────────────────────────── */}
      <div className="mt-4">
        <p className="mb-2 px-1 text-small font-medium text-fg">Paid to</p>
        {accounts.isPending ? (
          <Skeleton className="h-16 w-full rounded-panel" />
        ) : account ? (
          <BankCard account={account} />
        ) : (
          <Notice tone="info" title="Add a bank account first">
            Send Naira to your own bank account once from USDC and it&apos;s
            saved for sales.{" "}
            <Link
              href="/send?asset=ngn"
              className="font-medium text-fg underline underline-offset-4"
            >
              Send to a bank
            </Link>
          </Notice>
        )}
      </div>

      <FlowFooter>
        <Button
          type="submit"
          size="lg"
          disabled={!amount || !account}
          loading={loading && Boolean(amount)}
        >
          Review
        </Button>
      </FlowFooter>
    </form>
  );
}

/** The saved payout account. */
function BankCard({ account }: { account: PayoutAccount }) {
  return (
    <div className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-fg-muted">
        <Landmark className="size-[18px]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-medium text-fg">
          {account.accountName}
        </p>
        <p className="truncate text-small text-fg-muted">
          {account.bankName} · {formatAccountNumber(account.accountNumber)}
        </p>
      </div>
      {account.isDefault && (
        <span className="shrink-0 rounded-md bg-surface-2 px-1.5 py-0.5 text-micro font-medium text-fg-muted">
          Default
        </span>
      )}
    </div>
  );
}

function SellReview({
  amount,
  network,
  onBack,
  onDone,
}: {
  amount: string;
  network: Network;
  onBack: () => void;
  onDone: (r: SellResult) => void;
}) {
  const token = useToken();
  const queryClient = useQueryClient();
  const requestPin = useUiStore((s) => s.requestPin);
  const { data: rates, refetch: refetchRates } = useRates();
  const { data: accounts } = usePayoutAccounts();
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ambiguous, setAmbiguous] = useState(false);
  const account = defaultAccount(accounts);
  const value = Number(amount);

  if (!rates || !account)
    return <Skeleton className="h-64 w-full rounded-panel" />;
  const quote = sellQuote(value, rates);

  const hydrate = (res: SellResult): SellResult => ({
    ...res,
    amountUsdc: res.amountUsdc > 0 ? res.amountUsdc : value,
    payoutNgn: res.payoutNgn > 0 ? res.payoutNgn : quote.payout,
    rateNgn: res.rateNgn > 0 ? res.rateNgn : rates.sellRateNgn,
    feeNgn: res.feeNgn || quote.fee,
    accountName: res.accountName || account.accountName,
    bankName: res.bankName || account.bankName,
    accountNumber: res.accountNumber || account.accountNumber,
    network: res.network || network,
  });

  const confirm = async () => {
    if (!token) return;
    setError(null);
    setAmbiguous(false);
    let pin: string;
    try {
      pin = await requestPin();
    } catch {
      return;
    }
    setSubmitting(true);
    const body = {
      amountUsdc: amount,
      network,
      pin,
      quotedRateNgn: rates.sellRateNgn,
      payoutAccountId: account.id,
    };
    try {
      const res = await api.sellUsdc(token, body, idempotencyKey);
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
      onDone(hydrate(res));
    } catch (err) {
      // Lost/timed-out response after money moved: same key returns the stored result.
      if (isAmbiguousMoneyOutcome(err)) {
        try {
          const res = await api.sellUsdc(token, body, idempotencyKey);
          void queryClient.invalidateQueries({ queryKey: ["wallets"] });
          void queryClient.invalidateQueries({ queryKey: ["transactions"] });
          void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
          onDone(hydrate(res));
          return;
        } catch {
          // Show the green "on its way" ticket instead of a false failure.
          let ref = "";
          try {
            ref =
              (await api.findRecentBankSendRef(token, {
                amountNgn: quote.payout,
                accountHint: account.accountNumber,
              })) ?? "";
          } catch {
            /* Activity may lag */
          }
          void queryClient.invalidateQueries({ queryKey: ["wallets"] });
          void queryClient.invalidateQueries({ queryKey: ["transactions"] });
          void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
          onDone(
            hydrate({
              ref,
              status: "processing",
              amountUsdc: value,
              rateNgn: rates.sellRateNgn,
              feeNgn: quote.fee,
              payoutNgn: quote.payout,
              network,
              accountName: account.accountName,
              bankName: account.bankName,
              accountNumber: account.accountNumber,
            }),
          );
          return;
        }
      }
      setAmbiguous(isAmbiguousMoneyOutcome(err));
      setError(friendlyError(err, "sell"));
      if (/rate has changed/i.test(err instanceof Error ? err.message : "")) {
        void refetchRates();
        setIdempotencyKey(newIdempotencyKey());
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Back"
        back={submitting ? undefined : onBack}
        className="-mt-2"
      />
      <Ticket
        icon={<UsdcOnNetwork network={network} size={40} />}
        label={`You sell ${formatUsdcAmount(value)} USDC`}
        amount={formatNgnWhole(quote.payout)}
        note="Paid to your bank account"
        items={[
          {
            label: "Rate",
            value: `${formatNgnWhole(rates.sellRateNgn)} per USDC`,
          },
          { label: "Value", value: formatNgnWhole(quote.gross) },
          { label: "Fee", value: formatNgnWhole(quote.fee) },
          { label: "Sold from", value: `USDC on ${networkLabel(network)}` },
          {
            label: "Paid to",
            value: `${account.accountName} · ${account.bankName}`,
          },
          {
            label: "You get",
            value: formatNgnWhole(quote.payout),
            emphasis: true,
          },
        ]}
      />
      <p className="mx-auto mt-4 max-w-md px-1 text-center text-small text-fg-muted">
        If the rate changes before you confirm, we&apos;ll show you the new
        quote first.
      </p>
      {error && (
        <Notice
          tone="warning"
          title={ambiguous ? "Check Activity" : "Couldn't confirm"}
          className="mx-auto mt-4 max-w-md"
        >
          <p>{error}</p>
          <p className="mt-2">
            <Link
              href="/activity"
              className="font-medium text-fg underline underline-offset-2"
            >
              Open Activity
            </Link>{" "}
            before you try again — selling twice can charge you twice.
          </p>
        </Notice>
      )}
      <FlowFooter>
        {ambiguous ? (
          <>
            <Link
              href="/activity"
              className={buttonVariants({ size: "lg" })}
            >
              View in Activity
            </Link>
            <Button
              variant="secondary"
              size="lg"
              loading={submitting}
              onClick={() => void confirm()}
            >
              Try again
            </Button>
          </>
        ) : (
          <Button size="lg" loading={submitting} onClick={() => void confirm()}>
            {error ? "Try again" : "Confirm"}
          </Button>
        )}
      </FlowFooter>
    </div>
  );
}

const POLL_MS = 4_000;
const POLL_LIMIT_MS = 2 * 60_000;

function SellOutcome({ initial }: { initial: SellResult }) {
  const token = useToken();
  const [startedAt] = useState(() => Date.now());

  const { data: recoveredRef } = useQuery({
    queryKey: [
      "recover-sell-ref",
      initial.payoutNgn,
      initial.accountNumber,
    ],
    queryFn: () =>
      api.findRecentBankSendRef(token!, {
        amountNgn: initial.payoutNgn,
        accountHint: initial.accountNumber,
      }),
    enabled: Boolean(token) && !initial.ref && initial.payoutNgn > 0,
    refetchInterval: (q) =>
      !q.state.data && Date.now() - startedAt < 90_000 ? 3_000 : false,
  });

  const pollRef = initial.ref || recoveredRef || "";

  const { data: live } = useQuery({
    queryKey: ["sell-status", pollRef],
    queryFn: () => api.getRampBankSend(token!, pollRef),
    enabled: Boolean(token) && Boolean(pollRef),
    refetchInterval: (q) =>
      (q.state.data?.status ?? initial.status) === "processing" &&
      Date.now() - startedAt < POLL_LIMIT_MS
        ? POLL_MS
        : false,
  });

  const status = live?.status ?? initial.status;
  const amountUsdc =
    live?.amountUsdc && live.amountUsdc > 0
      ? live.amountUsdc
      : initial.amountUsdc;
  const payoutNgn =
    live?.amountNgn && live.amountNgn > 0 ? live.amountNgn : initial.payoutNgn;
  const accountName = live?.accountName || initial.accountName;
  const bankName = live?.bankName || initial.bankName;
  const reference = live?.ref || pollRef;
  const amount = formatNgnWhole(payoutNgn);

  const badge =
    status === "completed"
      ? { label: "Paid", tone: "success" as const }
      : status === "failed"
        ? { label: "Failed", tone: "danger" as const }
        : { label: "Sent", tone: "success" as const };
  const title =
    status === "completed"
      ? "Sale complete"
      : status === "failed"
        ? "Payout didn't go through"
        : "Payout on its way";
  const note =
    status === "completed"
      ? accountName
        ? `Paid to ${accountName}`
        : "Paid to your bank account"
      : status === "failed"
        ? "Contact support with the reference if your USDC balance changed"
        : "Most payouts arrive within a few minutes";

  return (
    <div className="mx-auto max-w-lg">
      <Ticket
        icon={<Landmark className="size-7" aria-hidden />}
        label={title}
        amount={amount}
        note={note}
        badge={badge}
        items={[
          { label: "Sold", value: `${formatUsdcAmount(amountUsdc)} USDC` },
          {
            label: "Paid to",
            value:
              [accountName, bankName].filter(Boolean).join(" · ") ||
              "Your bank account",
          },
          { label: "Reference", value: reference || "—", mono: true },
          {
            label: "You get",
            value: amount,
            emphasis: true,
          },
        ]}
      />
      <FlowFooter>
        <Link
          href="/activity"
          className={buttonVariants({ variant: "secondary", size: "lg" })}
        >
          View in Activity
        </Link>
        <DoneLink />
      </FlowFooter>
    </div>
  );
}
