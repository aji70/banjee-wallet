"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Loader2, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { AmountInput } from "@/components/ui/amount-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { SummaryList, type SummaryItem } from "@/components/ui/summary-list";
import { DoneLink, FlowFooter, FlowResult } from "@/components/user/flow";
import { PayFrom, useDefaultPaySource } from "@/components/user/pay-from";
import {
  BrandMonogram,
  BrandTile,
  Field,
  MobileTotal,
  ProviderGrid,
  TV_MARKS,
  Ticket,
  markFor,
} from "@/components/user/commerce-ui";
import { useRates, useToken, useWallets } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { CABLE_PROVIDERS, QUICK_BETTING, QUICK_ELECTRICITY } from "@/lib/bill-services";
import { friendlyError, type ErrorContext } from "@/lib/errors";
import { formatNgn, formatNgnWhole, formatUsdcAmount } from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { networkLabel } from "@/lib/recipient";
import { useUiStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type {
  CableProviderId,
  MeterType,
  Network,
  UtilityResult,
} from "@/types";

const PAY_SOURCES: Network[] = ["stellar", "celo"];

type FlowStep = "details" | "review" | "result";

// ── Shared building blocks ───────────────────────────────────────────────────

function useDebounced<T>(value: T, ms = 600): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/**
 * Looks up the name the provider holds for a meter, smartcard or betting ID as
 * soon as the number looks complete, so the customer sees who they're paying
 * before they review.
 */
function useCustomerLookup(
  key: readonly unknown[],
  ready: boolean,
  lookup: (token: string) => Promise<{ name: string }>,
) {
  const token = useToken();
  const debouncedKey = useDebounced(JSON.stringify(key));
  const settled = debouncedKey === JSON.stringify(key);
  return useQuery({
    queryKey: ["bill-customer", debouncedKey],
    queryFn: () => lookup(token!),
    enabled: Boolean(token) && ready && settled,
    retry: false,
    staleTime: 10 * 60_000,
  });
}

function VerifiedName({
  query,
  ready,
  idle,
}: {
  query: ReturnType<typeof useCustomerLookup>;
  ready: boolean;
  idle: string;
}) {
  if (!ready) return <p className="mt-1.5 text-small text-fg-muted">{idle}</p>;
  if (query.isFetching || query.isPending) {
    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-small text-fg-muted" aria-live="polite">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        Checking…
      </p>
    );
  }
  if (query.isError) {
    return (
      <p className="mt-1.5 text-small text-danger" role="alert">
        {friendlyError(query.error, "bill-lookup")}
      </p>
    );
  }
  return (
    <p
      className="mt-1.5 flex items-center gap-1.5 rounded-control bg-success-soft px-3 py-2 text-small font-medium text-success"
      aria-live="polite"
    >
      <BadgeCheck className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{query.data?.name}</span>
    </p>
  );
}

function usePayment(needNgn: number) {
  const { data: rates } = useRates();
  const wallets = useWallets();
  const [payFrom, setPayFrom] = useState<Network | null>(null);
  const usdcEstimate = rates?.sellRateNgn && needNgn > 0 ? needNgn / rates.sellRateNgn : undefined;
  const suggested = useDefaultPaySource(PAY_SOURCES, undefined, usdcEstimate);
  const chosen = (payFrom ?? suggested) as Network | null;
  return { chosen, setPayFrom, usdcEstimate, loading: wallets.isPending };
}

function PaySection({
  amountNgn,
  payment,
  error,
}: {
  amountNgn: number;
  payment: ReturnType<typeof usePayment>;
  error?: string;
}) {
  if (amountNgn <= 0) return null;
  return (
    <Field label="Pay from">
      <PayFrom
        value={payment.chosen}
        label=""
        onChange={(v) => payment.setPayFrom(v as Network)}
        sources={PAY_SOURCES}
        needUsdc={payment.usdcEstimate}
      />
      {error && <p className="mt-1.5 text-small text-danger">{error}</p>}
    </Field>
  );
}

function CatalogueError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <Notice
      tone="error"
      title={`We couldn't load ${what}`}
      action={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      }
    >
      Check your connection and try again.
    </Notice>
  );
}

type ReviewProps = {
  icon: React.ReactNode;
  title: string;
  amountLabel: string;
  amountNgn: number;
  usdcEstimate?: number;
  payFrom: Network;
  items: SummaryItem[];
  confirmLabel: string;
  failTitle: string;
  context: ErrorContext;
  submit: (pin: string, idempotencyKey: string) => Promise<UtilityResult>;
  onBack: () => void;
  onDone: (r: UtilityResult) => void;
};

function UtilityReview({
  icon,
  title,
  amountLabel,
  amountNgn,
  usdcEstimate,
  payFrom,
  items,
  confirmLabel,
  failTitle,
  context,
  submit,
  onBack,
  onDone,
}: ReviewProps) {
  const queryClient = useQueryClient();
  const requestPin = useUiStore((s) => s.requestPin);
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setError(null);
    let pin: string;
    try {
      pin = await requestPin();
    } catch {
      return;
    }
    setSubmitting(true);
    try {
      const res = await submit(pin, idempotencyKey);
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["rewards"] });
      onDone(res);
    } catch (err) {
      setError(friendlyError(err, context));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title={title} back={submitting ? undefined : onBack} />
      <Ticket
        icon={icon}
        label={amountLabel}
        amount={formatNgn(amountNgn)}
        note={usdcEstimate ? `≈ ${formatUsdcAmount(usdcEstimate)} USDC` : undefined}
        items={[
          ...items,
          { label: "Paid from", value: `USDC on ${networkLabel(payFrom)}` },
          { label: "Total", value: formatNgn(amountNgn), emphasis: true },
        ]}
      />
      <p className="mx-auto mt-4 max-w-md px-1 text-center text-small text-fg-muted">
        The USDC amount uses the rate at the moment you confirm. Bill payments can&apos;t be reversed,
        so check the name above. If the provider can&apos;t deliver, your USDC is refunded.
      </p>
      {error && (
        <Notice tone="error" title={failTitle} className="mx-auto mt-4 max-w-md">
          {error}
        </Notice>
      )}
      <FlowFooter>
        <Button size="lg" loading={submitting} onClick={() => void confirm()}>
          {error ? "Try again" : confirmLabel}
        </Button>
      </FlowFooter>
    </div>
  );
}

const OUTCOME_COPY: Record<
  UtilityResult["vertical"],
  { done: string; pending: string; failed: string; pendingNote: string }
> = {
  electricity: {
    done: "Electricity paid",
    pending: "Electricity payment processing",
    failed: "Electricity payment didn't go through",
    pendingNote: "Your token usually arrives within a few minutes. We'll also send it by SMS.",
  },
  cable: {
    done: "TV subscription renewed",
    pending: "TV subscription processing",
    failed: "TV subscription didn't go through",
    pendingNote: "Your decoder usually updates within a few minutes. Keep it on.",
  },
  betting: {
    done: "Betting wallet funded",
    pending: "Betting top-up processing",
    failed: "Betting top-up didn't go through",
    pendingNote: "Your betting wallet usually updates within a few minutes.",
  },
};

function UtilityOutcome({ result }: { result: UtilityResult }) {
  const copy = OUTCOME_COPY[result.vertical];
  const idLabel =
    result.vertical === "electricity"
      ? "Meter"
      : result.vertical === "cable"
        ? "Smartcard"
        : "Account ID";

  const details = (
    <div className="mx-auto max-w-lg space-y-3">
      {result.meterToken && (
        <div className="rounded-panel bg-surface p-4 text-center">
          <p className="text-small text-fg-muted">Your electricity token</p>
          <p className="mt-1 break-all font-mono text-title font-semibold tracking-wider text-fg">
            {result.meterToken}
          </p>
          <CopyButton
            value={result.meterToken.replace(/\s/g, "")}
            label="Copy token"
            copiedMessage="Token copied"
            className="mt-3"
          />
        </div>
      )}
      <SummaryList
        items={[
          { label: "For", value: result.productLabel },
          { label: idLabel, value: result.customerId, mono: true },
          { label: "Name", value: result.customerName },
          { label: "Paid", value: `${formatUsdcAmount(result.amountUsdc)} USDC` },
          { label: "Reference", value: result.ref, mono: true },
        ]}
      />
    </div>
  );
  const activity = (
    <Link href="/activity" className={buttonVariants({ variant: "secondary", size: "lg" })}>
      View in Activity
    </Link>
  );

  if (result.status === "completed") {
    return (
      <FlowResult
        kind="success"
        title={copy.done}
        amount={formatNgn(result.amountNgn)}
        secondaryAction={activity}
        primaryAction={<DoneLink />}
      >
        {details}
      </FlowResult>
    );
  }
  if (result.status === "failed") {
    return (
      <FlowResult
        kind="failed"
        title={copy.failed}
        amount={formatNgn(result.amountNgn)}
        description="The provider couldn't complete it. If USDC was taken, it's refunded automatically."
        secondaryAction={activity}
        primaryAction={<DoneLink />}
      >
        {details}
      </FlowResult>
    );
  }
  return (
    <FlowResult
      kind="pending"
      title={copy.pending}
      amount={formatNgn(result.amountNgn)}
      description={copy.pendingNote}
      secondaryAction={activity}
      primaryAction={<DoneLink />}
    >
      {details}
    </FlowResult>
  );
}

const digits = (v: string, max = 20) => v.replace(/\D/g, "").slice(0, max);

// ── Electricity ──────────────────────────────────────────────────────────────

export function ElectricityFlow({ header }: { header: React.ReactNode }) {
  const token = useToken();
  const [step, setStep] = useState<FlowStep>("details");
  const [discoCode, setDiscoCode] = useState("");
  const [meterType, setMeterType] = useState<MeterType>("prepaid");
  const [meterNumber, setMeterNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<UtilityResult | null>(null);

  const discos = useQuery({
    queryKey: ["discos"],
    queryFn: () => api.getDiscos(token!),
    enabled: Boolean(token),
    staleTime: 30 * 60_000,
  });
  const disco = discos.data?.find((d) => d.code === discoCode);
  const meterTypes = disco?.meterTypes.length ? disco.meterTypes : (["prepaid", "postpaid"] as MeterType[]);
  const effectiveMeterType = meterTypes.includes(meterType) ? meterType : meterTypes[0]!;

  const meterReady = Boolean(disco) && /^\d{6,20}$/.test(meterNumber) && meterNumber.length >= 10;
  const lookup = useCustomerLookup(
    ["meter", discoCode, effectiveMeterType, meterNumber],
    meterReady,
    (t) => api.verifyMeter(t, { discoCode, meterType: effectiveMeterType, meterNumber }),
  );

  const amountNgn = Number(amount || 0);
  const payment = usePayment(amountNgn);

  const errors: Record<string, string> = {};
  if (!disco) errors.disco = "Choose your electricity company.";
  if (!meterNumber) errors.meter = "Enter your meter number.";
  else if (!meterReady) errors.meter = "Meter numbers are usually 11 or 13 digits.";
  else if (!lookup.data) errors.meter = lookup.isError ? friendlyError(lookup.error, "bill-lookup") : "Wait for the meter to be checked.";
  if (!amount || amountNgn <= 0) errors.amount = "Enter an amount.";
  else if (disco && amountNgn < disco.minNgn) errors.amount = `The minimum is ${formatNgnWhole(disco.minNgn)}.`;
  else if (disco && amountNgn > disco.maxNgn) errors.amount = `The maximum is ${formatNgnWhole(disco.maxNgn)}.`;
  if (amountNgn > 0 && !payment.chosen) errors.payFrom = "You don't have enough USDC for this.";

  if (step === "result" && result) return <UtilityOutcome result={result} />;

  if (step === "review" && payment.chosen && disco && lookup.data) {
    return (
      <UtilityReview
        icon={<BrandMonogram mark={markFor(disco.name)} size={44} />}
        title="Review electricity payment"
        amountLabel={`${disco.name} · ${effectiveMeterType === "prepaid" ? "Prepaid token" : "Postpaid bill"}`}
        amountNgn={amountNgn}
        usdcEstimate={payment.usdcEstimate}
        payFrom={payment.chosen}
        items={[
          { label: "Company", value: disco.name },
          { label: "Meter type", value: effectiveMeterType === "prepaid" ? "Prepaid" : "Postpaid" },
          { label: "Meter number", value: meterNumber, mono: true },
          { label: "Name on meter", value: lookup.data.name },
        ]}
        confirmLabel={effectiveMeterType === "prepaid" ? "Buy token" : "Pay bill"}
        failTitle="Electricity not paid"
        context="electricity"
        submit={(pin, key) =>
          api.payElectricity(
            token!,
            {
              discoCode,
              meterType: effectiveMeterType,
              meterNumber,
              amountNgn: String(amountNgn),
              network: payment.chosen!,
              pin,
            },
            key,
          )
        }
        onBack={() => setStep("details")}
        onDone={(r) => {
          setResult(r);
          setStep("result");
        }}
      />
    );
  }

  return (
    <div>
      {header}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (payment.loading) return;
          setTouched(true);
          if (Object.keys(errors).length === 0 && payment.chosen) {
            payment.setPayFrom(payment.chosen);
            setStep("review");
          }
        }}
        className="space-y-5"
      >
        <Field label="Electricity company">
          {discos.isPending ? (
            <Skeleton className="h-40 w-full rounded-panel" />
          ) : discos.isError ? (
            <CatalogueError what="electricity companies" onRetry={() => void discos.refetch()} />
          ) : (
            <ProviderGrid
              name="disco"
              label="Electricity companies"
              items={discos.data.map((d) => ({
                code: d.code,
                name: d.name,
                sublabel: `${formatNgnWhole(d.minNgn)} – ${formatNgnWhole(d.maxNgn)}`,
              }))}
              value={discoCode}
              onChange={setDiscoCode}
              error={touched ? errors.disco : undefined}
            />
          )}
        </Field>

        <Field
          label="Meter"
        >
          {meterTypes.length > 1 ? (
            <Segmented
              label="Meter type"
              value={effectiveMeterType}
              onChange={setMeterType}
              options={[
                { value: "prepaid", label: "Prepaid" },
                { value: "postpaid", label: "Postpaid" },
              ]}
              className="mb-3"
            />
          ) : (
            <p className="mb-3 text-small text-fg-muted">
              {effectiveMeterType === "prepaid" ? "Prepaid meters only" : "Postpaid meters only"}
            </p>
          )}
          <Input
            aria-label="Meter number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Meter number, e.g. 45012345678"
            value={meterNumber}
            onChange={(e) => setMeterNumber(digits(e.target.value))}
            error={touched && !meterReady ? errors.meter : undefined}
            trailing={<Search className="size-4" aria-hidden />}
            className="h-14 text-title tabular-nums tracking-wide"
          />
          <VerifiedName
            query={lookup}
            ready={meterReady}
            idle="We'll show the name on the meter before you pay."
          />
        </Field>

        <Field >
          <AmountInput
            label="Amount"
            currency="NGN"
            decimals={0}
            value={amount}
            onChange={setAmount}
            error={touched ? errors.amount : undefined}
            quickAmounts={QUICK_ELECTRICITY}
            formatQuick={formatNgnWhole}
            hint={
              payment.usdcEstimate
                ? `About ${formatUsdcAmount(payment.usdcEstimate)} USDC`
                : disco
                  ? `${formatNgnWhole(disco.minNgn)} to ${formatNgnWhole(disco.maxNgn)}, paid from your USDC`
                  : "Paid from your USDC"
            }
          />
        </Field>

        <PaySection amountNgn={amountNgn} payment={payment} error={touched ? errors.payFrom : undefined} />

        <FlowFooter>
          <Button type="submit" size="lg" loading={payment.loading && touched}>
            Review payment
          </Button>
          <MobileTotal
            label={disco ? `${disco.name} · ${effectiveMeterType}` : "Electricity"}
            total={amountNgn > 0 ? formatNgnWhole(amountNgn) : "₦0"}
            note={payment.usdcEstimate ? `≈ ${formatUsdcAmount(payment.usdcEstimate)} USDC` : undefined}
          />
        </FlowFooter>
      </form>
    </div>
  );
}

// ── TV subscription ──────────────────────────────────────────────────────────

export function TvFlow({ header }: { header: React.ReactNode }) {
  const token = useToken();
  const [step, setStep] = useState<FlowStep>("details");
  const [provider, setProvider] = useState<CableProviderId | null>(null);
  const [packageCode, setPackageCode] = useState<string | null>(null);
  const [smartCard, setSmartCard] = useState("");
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<UtilityResult | null>(null);

  const packages = useQuery({
    queryKey: ["cable-packages", provider],
    queryFn: () => api.getCablePackages(token!, provider!),
    enabled: Boolean(token && provider),
    staleTime: 30 * 60_000,
  });
  const pkg = packages.data?.find((p) => p.code === packageCode);
  const providerName = CABLE_PROVIDERS.find((p) => p.id === provider)?.label ?? "";

  const cardReady = Boolean(provider) && /^\d{10,20}$/.test(smartCard);
  const lookup = useCustomerLookup(["smartcard", provider, smartCard], cardReady, (t) =>
    api.verifySmartCard(t, { provider: provider!, smartCardNumber: smartCard }),
  );

  const amountNgn = pkg?.amountNgn ?? 0;
  const payment = usePayment(amountNgn);

  const errors: Record<string, string> = {};
  if (!provider) errors.provider = "Choose your TV provider.";
  if (!pkg) errors.package = "Choose a package.";
  if (!smartCard) errors.card = "Enter your smartcard or IUC number.";
  else if (!cardReady) errors.card = "Smartcard / IUC numbers are usually 10 or 11 digits.";
  else if (!lookup.data) errors.card = "Wait for the smartcard to be checked.";
  if (amountNgn > 0 && !payment.chosen) errors.payFrom = "You don't have enough USDC for this.";

  if (step === "result" && result) return <UtilityOutcome result={result} />;

  if (step === "review" && payment.chosen && provider && pkg && lookup.data) {
    return (
      <UtilityReview
        icon={<BrandMonogram mark={TV_MARKS[provider]!} size={44} />}
        title="Review TV subscription"
        amountLabel={`${providerName} · ${pkg.name}`}
        amountNgn={amountNgn}
        usdcEstimate={payment.usdcEstimate}
        payFrom={payment.chosen}
        items={[
          { label: "Provider", value: providerName },
          { label: "Package", value: pkg.name },
          { label: "Smartcard / IUC", value: smartCard, mono: true },
          { label: "Name on account", value: lookup.data.name },
        ]}
        confirmLabel="Renew subscription"
        failTitle="Subscription not renewed"
        context="cable"
        submit={(pin, key) =>
          api.payCable(
            token!,
            {
              provider,
              packageCode: pkg.code,
              smartCardNumber: smartCard,
              network: payment.chosen!,
              pin,
            },
            key,
          )
        }
        onBack={() => setStep("details")}
        onDone={(r) => {
          setResult(r);
          setStep("result");
        }}
      />
    );
  }

  return (
    <div>
      {header}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (payment.loading) return;
          setTouched(true);
          if (Object.keys(errors).length === 0 && payment.chosen) {
            payment.setPayFrom(payment.chosen);
            setStep("review");
          }
        }}
        className="space-y-5"
      >
        <Field label="TV provider">
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="TV provider">
            {CABLE_PROVIDERS.map((p) => (
              <BrandTile
                key={p.id}
                name="tv-provider"
                value={p.id}
                label={p.label}
                mark={TV_MARKS[p.id]!}
                checked={provider === p.id}
                onChange={() => {
                  setProvider(p.id);
                  setPackageCode(null);
                }}
              />
            ))}
          </div>
          {touched && errors.provider && <p className="mt-2 text-small text-danger">{errors.provider}</p>}
        </Field>

        <Field label="Smartcard / IUC number">
          <Input
            aria-label="Smartcard or IUC number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 7023456789"
            value={smartCard}
            onChange={(e) => setSmartCard(digits(e.target.value))}
            error={touched && !cardReady ? errors.card : undefined}
            trailing={<Search className="size-4" aria-hidden />}
            className="h-14 text-title tabular-nums tracking-wide"
          />
          <VerifiedName
            query={lookup}
            ready={cardReady}
            idle={
              provider
                ? "It's on your decoder, or press the Info button on your remote."
                : "Choose your provider first."
            }
          />
        </Field>

        <Field label="Package">
          {!provider ? (
            <p className="rounded-panel border border-dashed border-border-strong px-4 py-3 text-small text-fg-muted">
              Choose a provider to see its packages.
            </p>
          ) : packages.isPending ? (
            <Skeleton className="h-40 w-full rounded-panel" />
          ) : packages.isError ? (
            <CatalogueError what="packages" onRetry={() => void packages.refetch()} />
          ) : !packages.data.length ? (
            <p className="rounded-panel bg-surface px-4 py-3 text-small text-fg-muted">
              No packages are available for {providerName} right now.
            </p>
          ) : (
            <div className="grid max-h-[26rem] grid-cols-2 gap-2 overflow-y-auto p-0.5 sm:grid-cols-3">
              {packages.data.map((p) => {
                const checked = packageCode === p.code;
                return (
                  <label
                    key={p.code}
                        className={cn(
                      "relative flex cursor-pointer flex-col justify-between gap-2 rounded-panel border bg-surface p-3 transition-colors",
                      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
                      checked
                        ? "border-primary"
                        : "border-transparent hover:border-border-strong",
                    )}
                  >
                    <input
                      type="radio"
                      name="tv-package"
                      value={p.code}
                      checked={checked}
                      onChange={() => setPackageCode(p.code)}
                      className="sr-only"
                    />
                    <span className="line-clamp-2 text-small font-semibold text-fg">{p.name}</span>
                    <span
                      className={cn(
                        "text-small font-semibold tabular-nums",
                        checked ? "text-primary-soft-fg dark:text-primary" : "text-fg",
                      )}
                    >
                      {formatNgnWhole(p.amountNgn)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
          {touched && errors.package && provider && (
            <p className="mt-2 text-small text-danger">{errors.package}</p>
          )}
        </Field>

        <PaySection amountNgn={amountNgn} payment={payment} error={touched ? errors.payFrom : undefined} />

        <FlowFooter>
          <Button type="submit" size="lg" loading={payment.loading && touched}>
            Review payment
          </Button>
          <MobileTotal
            label={pkg ? `${providerName} · ${pkg.name}` : "TV subscription"}
            total={amountNgn > 0 ? formatNgnWhole(amountNgn) : "₦0"}
            note={payment.usdcEstimate ? `≈ ${formatUsdcAmount(payment.usdcEstimate)} USDC` : undefined}
          />
        </FlowFooter>
      </form>
    </div>
  );
}

// ── Betting ──────────────────────────────────────────────────────────────────

export function BettingFlow({ header }: { header: React.ReactNode }) {
  const token = useToken();
  const [step, setStep] = useState<FlowStep>("details");
  const [companyCode, setCompanyCode] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<UtilityResult | null>(null);

  const companies = useQuery({
    queryKey: ["betting-companies"],
    queryFn: () => api.getBettingCompanies(token!),
    enabled: Boolean(token),
    staleTime: 30 * 60_000,
  });
  const company = companies.data?.find((c) => c.code === companyCode);

  const idReady = Boolean(company) && /^[A-Za-z0-9_-]{3,40}$/.test(customerId);
  const lookup = useCustomerLookup(["betting", companyCode, customerId], idReady, (t) =>
    api.verifyBettingCustomer(t, { companyCode, customerId }),
  );

  const amountNgn = Number(amount || 0);
  const payment = usePayment(amountNgn);

  const errors: Record<string, string> = {};
  if (!company) errors.company = "Choose a betting platform.";
  if (!customerId) errors.id = "Enter your betting account ID.";
  else if (!idReady) errors.id = "Enter the user ID from your betting profile.";
  else if (!lookup.data) errors.id = "Wait for the account to be checked.";
  if (!amount || amountNgn <= 0) errors.amount = "Enter an amount.";
  else if (company && amountNgn < company.minNgn) errors.amount = `The minimum is ${formatNgnWhole(company.minNgn)}.`;
  else if (company && amountNgn > company.maxNgn) errors.amount = `The maximum is ${formatNgnWhole(company.maxNgn)}.`;
  if (amountNgn > 0 && !payment.chosen) errors.payFrom = "You don't have enough USDC for this.";

  if (step === "result" && result) return <UtilityOutcome result={result} />;

  if (step === "review" && payment.chosen && company && lookup.data) {
    return (
      <UtilityReview
        icon={<BrandMonogram mark={markFor(company.name)} size={44} />}
        title="Review betting top-up"
        amountLabel={`${company.name} top-up`}
        amountNgn={amountNgn}
        usdcEstimate={payment.usdcEstimate}
        payFrom={payment.chosen}
        items={[
          { label: "Platform", value: company.name },
          { label: "Account ID", value: customerId, mono: true },
          { label: "Name on account", value: lookup.data.name },
        ]}
        confirmLabel="Fund wallet"
        failTitle="Wallet not funded"
        context="betting"
        submit={(pin, key) =>
          api.fundBetting(
            token!,
            {
              companyCode,
              customerId,
              amountNgn: String(amountNgn),
              network: payment.chosen!,
              pin,
            },
            key,
          )
        }
        onBack={() => setStep("details")}
        onDone={(r) => {
          setResult(r);
          setStep("result");
        }}
      />
    );
  }

  return (
    <div>
      {header}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (payment.loading) return;
          setTouched(true);
          if (Object.keys(errors).length === 0 && payment.chosen) {
            payment.setPayFrom(payment.chosen);
            setStep("review");
          }
        }}
        className="space-y-5"
      >
        <Field label="Betting platform">
          {companies.isPending ? (
            <Skeleton className="h-40 w-full rounded-panel" />
          ) : companies.isError ? (
            <CatalogueError what="betting platforms" onRetry={() => void companies.refetch()} />
          ) : (
            <ProviderGrid
              name="betting-company"
              label="Betting platforms"
              items={companies.data.map((c) => ({
                code: c.code,
                name: c.name,
                sublabel: `From ${formatNgnWhole(c.minNgn)}`,
              }))}
              value={companyCode}
              onChange={setCompanyCode}
              error={touched ? errors.company : undefined}
            />
          )}
        </Field>

        <Field label="Betting account ID">
          <Input
            aria-label="Betting account ID"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Your user ID on the platform"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40))}
            error={touched && !idReady ? errors.id : undefined}
            trailing={<Search className="size-4" aria-hidden />}
            className="h-14 text-title tracking-wide"
          />
          <VerifiedName
            query={lookup}
            ready={idReady}
            idle={company ? "Find it in your profile on the betting app." : "Choose a platform first."}
          />
        </Field>

        <Field >
          <AmountInput
            label="Amount"
            currency="NGN"
            decimals={0}
            value={amount}
            onChange={setAmount}
            error={touched ? errors.amount : undefined}
            quickAmounts={QUICK_BETTING}
            formatQuick={formatNgnWhole}
            hint={
              payment.usdcEstimate
                ? `About ${formatUsdcAmount(payment.usdcEstimate)} USDC`
                : company
                  ? `${formatNgnWhole(company.minNgn)} to ${formatNgnWhole(company.maxNgn)}, paid from your USDC`
                  : "Paid from your USDC"
            }
          />
        </Field>

        <PaySection amountNgn={amountNgn} payment={payment} error={touched ? errors.payFrom : undefined} />
        <p className="px-1 text-small text-fg-muted">
          Gamble responsibly. Only fund accounts you own, and never bet money you can&apos;t afford to
          lose.
        </p>

        <FlowFooter>
          <Button type="submit" size="lg" loading={payment.loading && touched}>
            Review payment
          </Button>
          <MobileTotal
            label={company ? `${company.name} top-up` : "Betting top-up"}
            total={amountNgn > 0 ? formatNgnWhole(amountNgn) : "₦0"}
            note={payment.usdcEstimate ? `≈ ${formatUsdcAmount(payment.usdcEstimate)} USDC` : undefined}
          />
        </FlowFooter>
      </form>
    </div>
  );
}
