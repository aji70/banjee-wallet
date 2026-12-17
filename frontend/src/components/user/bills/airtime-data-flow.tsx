"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { AmountInput } from "@/components/ui/amount-input";
import { SummaryList } from "@/components/ui/summary-list";
import { Notice } from "@/components/ui/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DoneLink, FlowFooter, FlowResult } from "@/components/user/flow";
import { PayFrom, useDefaultPaySource } from "@/components/user/pay-from";
import {
  BrandMonogram,
  BrandTile,
  MOBILE_NETWORK_MARKS,
  Field,
  MobileTotal,
  Ticket,
} from "@/components/user/commerce-ui";
import { useRates, useToken, useWallets } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import {
  AIRTIME_MAX_NGN,
  AIRTIME_MIN_NGN,
  NETWORKS,
  QUICK_AIRTIME,
  type MobileNetworkId,
} from "@/lib/constants";
import { friendlyError } from "@/lib/errors";
import { formatNgn, formatNgnWhole, formatUsdcAmount } from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { sanitizePhoneInput } from "@/lib/phone";
import { networkLabel } from "@/lib/recipient";
import { useAuthStore, useUiStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { BillResult, DataPlan, Network } from "@/types";

export type Category = "airtime" | "data";
type FlowStep = "details" | "review" | "result";

const PAY_SOURCES: Network[] = ["stellar", "celo"];

/** "+2348031234567" / "2348031234567" / "08031234567" → "08031234567". */
function localNigerianPhone(phone: string): string {
  return sanitizePhoneInput(phone).replace(/^\+?234(?=\d{10}$)/, "0");
}

function isNigerianMobile(phone: string): boolean {
  return /^0[789][01]\d{8}$/.test(localNigerianPhone(phone));
}

/** Airtime and data: network, phone number, then an amount or a plan. */
export function AirtimeDataFlow({
  category,
  header,
}: {
  category: Category;
  /** Page title and service switcher, shown on the details step only. */
  header: React.ReactNode;
}) {
  const myPhone = useAuthStore((s) => s.user?.phone ?? null);
  const token = useToken();
  const { data: rates } = useRates();
  const wallets = useWallets();
  const [step, setStep] = useState<FlowStep>("details");
  const [mobileNetwork, setMobileNetwork] = useState<MobileNetworkId | null>(null);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [planCode, setPlanCode] = useState<string | null>(null);
  const [payFrom, setPayFrom] = useState<Network | null>(null);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<(BillResult & { planName?: string }) | null>(null);

  const localPhone = localNigerianPhone(phone);
  const myLocalPhone = myPhone ? localNigerianPhone(myPhone) : null;
  const networkName = NETWORKS.find((n) => n.id === mobileNetwork)?.label ?? "";

  const plans = useQuery({
    queryKey: ["data-plans", mobileNetwork],
    queryFn: () => api.getDataPlans(token!, mobileNetwork!),
    enabled: Boolean(token) && category === "data" && Boolean(mobileNetwork),
    staleTime: 10 * 60_000,
  });
  const plan: DataPlan | undefined = plans.data?.find((p) => p.code === planCode);

  const priceNgn = category === "airtime" ? Number(amount || 0) : (plan?.amountNgn ?? 0);
  const usdcEstimate =
    rates?.sellRateNgn && priceNgn > 0 ? priceNgn / rates.sellRateNgn : undefined;
  const suggested = useDefaultPaySource(PAY_SOURCES, undefined, usdcEstimate);
  const chosen = (payFrom ?? suggested) as Network | null;

  const errors = useMemo(() => {
    const e: {
      network?: string;
      phone?: string;
      amount?: string;
      plan?: string;
      payFrom?: string;
    } = {};
    if (!mobileNetwork) e.network = "Choose a network.";
    if (!phone) e.phone = "Enter a phone number.";
    else if (!isNigerianMobile(phone))
      e.phone = "Enter an 11-digit Nigerian number, e.g. 0803 123 4567.";
    if (category === "airtime") {
      const value = Number(amount || 0);
      if (!amount || value <= 0) e.amount = "Enter an amount.";
      else if (value < AIRTIME_MIN_NGN) e.amount = `The minimum is ${formatNgn(AIRTIME_MIN_NGN)}.`;
      else if (value > AIRTIME_MAX_NGN) e.amount = `The maximum is ${formatNgn(AIRTIME_MAX_NGN)}.`;
    } else if (!plan) {
      e.plan = "Choose a data plan.";
    }
    if (priceNgn > 0 && !chosen) e.payFrom = "You don't have enough USDC for this.";
    return e;
  }, [mobileNetwork, phone, category, amount, plan, priceNgn, chosen]);

  if (step === "result" && result) {
    return <BillOutcome result={result} category={category} networkName={networkName} />;
  }

  if (step === "review" && chosen && mobileNetwork) {
    return (
      <BillReview
        category={category}
        mobileNetwork={mobileNetwork}
        networkName={networkName}
        phone={localPhone}
        amountNgn={priceNgn}
        plan={plan}
        payFrom={chosen}
        usdcEstimate={usdcEstimate}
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
          if (wallets.isPending) return;
          setTouched(true);
          if (Object.keys(errors).length === 0 && chosen) {
            setPayFrom(chosen);
            setStep("review");
          }
        }}
        className="space-y-5"
      >
        <Field label="Network">
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Network">
            {NETWORKS.map((n) => (
              <BrandTile
                key={n.id}
                name="network"
                value={n.id}
                label={n.label}
                mark={MOBILE_NETWORK_MARKS[n.id]!}
                checked={mobileNetwork === n.id}
                onChange={() => {
                  setMobileNetwork(n.id);
                  setPlanCode(null);
                }}
              />
            ))}
          </div>
          {touched && errors.network && (
            <p className="mt-2 text-small text-danger">{errors.network}</p>
          )}
        </Field>

        <Field
          label="Phone number"
          action={
            myLocalPhone && localPhone !== myLocalPhone ? (
              <button
                type="button"
                onClick={() => setPhone(myLocalPhone)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-micro font-medium text-primary-soft-fg transition-transform hover:scale-[1.03]"
              >
                <UserRound className="size-3.5" aria-hidden />
                Use my number
              </button>
            ) : undefined
          }
        >
          <Input
            aria-label="Phone number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="0803 123 4567"
            value={phone}
            onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
            error={touched ? errors.phone : undefined}
            className="h-14 text-title tabular-nums tracking-wide"
          />
        </Field>

        <Field
          label={category === "airtime" ? undefined : "Plan"}
        >
          {category === "airtime" ? (
            <AmountInput
              label="Amount"
              currency="NGN"
              decimals={0}
              value={amount}
              onChange={setAmount}
              error={touched ? errors.amount : undefined}
              quickAmounts={QUICK_AIRTIME}
              formatQuick={formatNgnWhole}
              hint={
                usdcEstimate
                  ? `About ${formatUsdcAmount(usdcEstimate)} USDC`
                  : `${formatNgnWhole(AIRTIME_MIN_NGN)} to ${formatNgnWhole(AIRTIME_MAX_NGN)}, paid from your USDC`
              }
            />
          ) : (
            <DataPlanPicker
              enabled={Boolean(mobileNetwork)}
              plans={plans.data}
              loading={plans.isPending && plans.fetchStatus !== "idle"}
              failed={plans.isError}
              onRetry={() => void plans.refetch()}
              value={planCode}
              onChange={setPlanCode}
              error={touched ? errors.plan : undefined}
            />
          )}
        </Field>

        {priceNgn > 0 && (
          <Field label="Pay from">
            <PayFrom
              label=""
              value={chosen}
              onChange={(v) => setPayFrom(v as Network)}
              sources={PAY_SOURCES}
              needUsdc={usdcEstimate}
            />
            {touched && errors.payFrom && (
              <p className="mt-1.5 text-small text-danger">{errors.payFrom}</p>
            )}
          </Field>
        )}

        <FlowFooter>
          <Button type="submit" size="lg" loading={wallets.isPending && touched}>
            Review payment
          </Button>
          <MobileTotal
            label={category === "airtime" ? `${networkName || "Airtime"} top-up` : plan?.name ?? "Data bundle"}
            total={priceNgn > 0 ? formatNgnWhole(priceNgn) : "₦0"}
            note={usdcEstimate ? `≈ ${formatUsdcAmount(usdcEstimate)} USDC` : undefined}
          />
        </FlowFooter>
      </form>
    </div>
  );
}

/** "MTN 1.5GB 30 Days" → { size: "1.5GB", validity: "30 days" }. */
function describePlan(name: string): { size: string | null; validity: string | null } {
  const size = name.match(/(\d+(?:\.\d+)?)\s?(GB|MB|TB)/i);
  const validity = name.match(/(\d+)\s?-?\s?(day|days|week|weeks|month|months|hrs?|hours?)/i);
  return {
    size: size ? `${size[1]}${size[2]!.toUpperCase()}` : null,
    validity: validity ? `${validity[1]} ${validity[2]!.toLowerCase()}` : null,
  };
}

function DataPlanPicker({
  enabled,
  plans,
  loading,
  failed,
  onRetry,
  value,
  onChange,
  error,
}: {
  enabled: boolean;
  plans: DataPlan[] | undefined;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  value: string | null;
  onChange: (code: string) => void;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-small font-medium text-fg">Plan</legend>
      {!enabled ? (
        <p className="rounded-panel bg-surface px-4 py-3 text-small text-fg-muted">
          Choose a network to see its plans.
        </p>
      ) : loading ? (
        <Skeleton className="h-40 w-full rounded-panel" />
      ) : failed ? (
        <Notice
          tone="error"
          title="We couldn't load data plans"
          action={
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </Notice>
      ) : !plans?.length ? (
        <p className="rounded-panel bg-surface px-4 py-3 text-small text-fg-muted">
          No plans are available for this network right now.
        </p>
      ) : (
        <div className="grid max-h-[26rem] grid-cols-2 gap-2 overflow-y-auto p-0.5 sm:grid-cols-3">
          {plans.map((p) => {
            const { size, validity } = describePlan(p.name);
            const checked = value === p.code;
            return (
              <label
                key={p.code}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-panel border bg-surface p-3 transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
                  checked
                    ? "border-primary"
                    : "border-transparent hover:border-border-strong",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.code}
                  checked={checked}
                  onChange={() => onChange(p.code)}
                  className="sr-only"
                />
                <span className="text-title font-semibold tabular-nums text-fg">
                  {size ?? p.name.split(" ").slice(0, 2).join(" ")}
                </span>
                <span className="mt-0.5 line-clamp-2 min-h-8 text-micro text-fg-muted">
                  {validity ? `Valid ${validity}` : p.name}
                </span>
                <span
                  className={cn(
                    "mt-2 text-small font-semibold tabular-nums",
                    checked ? "text-primary-soft-fg dark:text-primary" : "text-fg",
                  )}
                >
                  {formatNgnWhole(p.amountNgn)}
                </span>
                <span className="sr-only">{p.name}</span>
              </label>
            );
          })}
        </div>
      )}
      {error && <p className="mt-1.5 text-small text-danger">{error}</p>}
    </fieldset>
  );
}

function BillReview({
  category,
  mobileNetwork,
  networkName,
  phone,
  amountNgn,
  plan,
  payFrom,
  usdcEstimate,
  onBack,
  onDone,
}: {
  category: Category;
  mobileNetwork: MobileNetworkId;
  networkName: string;
  phone: string;
  amountNgn: number;
  plan?: DataPlan;
  payFrom: Network;
  usdcEstimate?: number;
  onBack: () => void;
  onDone: (r: BillResult & { planName?: string }) => void;
}) {
  const token = useToken();
  const queryClient = useQueryClient();
  const requestPin = useUiStore((s) => s.requestPin);
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    if (!token) return;
    setError(null);
    let pin: string;
    try {
      pin = await requestPin();
    } catch {
      return;
    }
    setSubmitting(true);
    try {
      const res =
        category === "airtime"
          ? await api.buyAirtime(
              token,
              { mobileNetwork, phone, amountNgn: String(amountNgn), network: payFrom, pin },
              idempotencyKey,
            )
          : await api.buyData(
              token,
              { mobileNetwork, phone, planCode: plan!.code, network: payFrom, pin },
              idempotencyKey,
            );
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      onDone(res);
    } catch (err) {
      setError(friendlyError(err, category));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title={category === "airtime" ? "Review top-up" : "Review data purchase"}
        back={submitting ? undefined : onBack}
      />
      <Ticket
        icon={<BrandMonogram mark={MOBILE_NETWORK_MARKS[mobileNetwork]!} size={44} />}
        label={category === "airtime" ? `${networkName} airtime` : `${networkName} data`}
        amount={formatNgn(amountNgn)}
        note={usdcEstimate ? `≈ ${formatUsdcAmount(usdcEstimate)} USDC` : undefined}
        items={[
          ...(plan ? [{ label: "Plan", value: plan.name }] : []),
          { label: "Phone number", value: phone, mono: true },
          { label: "Network", value: networkName },
          { label: "Paid from", value: `USDC on ${networkLabel(payFrom)}` },
          { label: "Total", value: formatNgn(amountNgn), emphasis: true },
        ]}
      />
      <p className="mx-auto mt-4 max-w-md px-1 text-center text-small text-fg-muted">
        The USDC amount uses the rate at the moment you confirm. If the provider can&apos;t deliver,
        your USDC is refunded.
      </p>
      {error && (
        <Notice
          tone="error"
          title={category === "airtime" ? "Airtime not sent" : "Data not sent"}
          className="mx-auto mt-4 max-w-md"
        >
          {error}
        </Notice>
      )}
      <FlowFooter>
        <Button size="lg" loading={submitting} onClick={() => void confirm()}>
          {error ? "Try again" : category === "airtime" ? "Buy airtime" : "Buy data"}
        </Button>
      </FlowFooter>
    </div>
  );
}

function BillOutcome({
  result,
  category,
  networkName,
}: {
  result: BillResult & { planName?: string };
  category: Category;
  networkName: string;
}) {
  const what = category === "airtime" ? "Airtime" : "Data";
  const details = (
    <SummaryList
      className="mx-auto max-w-lg"
      items={[
        ...(result.planName ? [{ label: "Plan", value: result.planName }] : []),
        { label: "To", value: `${result.phone} · ${networkName}` },
        { label: "Paid", value: `${formatUsdcAmount(result.amountUsdc)} USDC` },
        { label: "Reference", value: result.ref, mono: true },
      ]}
    />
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
        title={`${what} sent`}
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
        title={`${what} didn't go through`}
        amount={formatNgn(result.amountNgn)}
        description="The provider couldn't deliver it. If USDC was taken, it's refunded automatically."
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
      title={`${what} on its way`}
      amount={formatNgn(result.amountNgn)}
      description="The network is processing it. It usually arrives within a couple of minutes."
      secondaryAction={activity}
      primaryAction={<DoneLink />}
    >
      {details}
    </FlowResult>
  );
}
