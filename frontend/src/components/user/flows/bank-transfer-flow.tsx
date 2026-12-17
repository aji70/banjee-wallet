"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Landmark, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { AmountInput } from "@/components/ui/amount-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { ListGroup, ListRow, IconTile } from "@/components/ui/list";
import { Notice } from "@/components/ui/notice";
import { SummaryList } from "@/components/ui/summary-list";
import { Spinner } from "@/components/ui/spinner";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { BankPicker, type BankOption } from "@/components/user/bank-picker";
import { DoneLink, FlowFooter, ReviewAmount } from "@/components/user/flow";
import { Ticket } from "@/components/user/commerce-ui";
import {
  PayFrom,
  useDefaultPaySource,
  type PaySource,
} from "@/components/user/pay-from";
import {
  useBanks,
  useNgnBalance,
  usePayoutAccounts,
  useRates,
  useToken,
  useWallets,
} from "@/hooks/use-api";
import { api, ApiError } from "@/lib/api-client";
import { friendlyError, isAmbiguousMoneyOutcome } from "@/lib/errors";
import {
  formatAccountNumber,
  formatNgn,
  formatNgnWhole,
  formatUsdcAmount,
} from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { SUPPORT_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppLogo } from "@/components/ui/brand-image";
import { useUiStore } from "@/store/auth";
import type { PayoutAccount, PayoutRecord, RampBankSendResult } from "@/types";

type Step = "recipient" | "amount" | "review" | "result";

type Recipient = {
  bank: BankOption;
  accountNumber: string;
  accountName: string;
};

/** Naira-balance transfers go through /payouts; USDC-funded ones through the ramp. */
type TransferOutcome =
  | { kind: "naira"; payout: PayoutRecord }
  | { kind: "usdc"; send: RampBankSendResult };

const POLL_MS = 4_000;
const POLL_LIMIT_MS = 2 * 60_000;

export function BankTransferFlow({ onExit }: { onExit: () => void }) {
  const [step, setStep] = useState<Step>("recipient");
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [source, setSource] = useState<PaySource | null>(null);
  const [outcome, setOutcome] = useState<TransferOutcome | null>(null);

  if (step === "result" && outcome && recipient) {
    return <TransferResult outcome={outcome} recipient={recipient} />;
  }

  if (step === "review" && recipient && source) {
    return (
      <ReviewStep
        recipient={recipient}
        amount={amount}
        note={note}
        source={source}
        onBack={() => setStep("amount")}
        onDone={(o) => {
          setOutcome(o);
          setStep("result");
        }}
      />
    );
  }

  if (step === "amount" && recipient) {
    return (
      <AmountStep
        recipient={recipient}
        amount={amount}
        note={note}
        source={source}
        onAmount={setAmount}
        onNote={setNote}
        onSource={setSource}
        onBack={() => setStep("recipient")}
        onNext={() => setStep("review")}
      />
    );
  }

  return (
    <RecipientStep
      initial={recipient}
      onBack={onExit}
      onNext={(r) => {
        setRecipient(r);
        setStep("amount");
      }}
    />
  );
}

/* ─── Step 1: who ─────────────────────────────────────────────────────────── */

function RecipientStep({
  initial,
  onBack,
  onNext,
}: {
  initial: Recipient | null;
  onBack: () => void;
  onNext: (r: Recipient) => void;
}) {
  const token = useToken();
  const saved = usePayoutAccounts();
  const banks = useBanks();
  // Warm the balance so the amount step can validate immediately.
  useNgnBalance();
  const [mode, setMode] = useState<"saved" | "new">("saved");
  const [bank, setBank] = useState<BankOption | null>(initial?.bank ?? null);
  const [accountNumber, setAccountNumber] = useState(
    initial?.accountNumber ?? "",
  );
  const [bankError, setBankError] = useState<string>();

  const complete = accountNumber.length === 10 && Boolean(bank);
  const resolve = useQuery({
    queryKey: ["resolve-account", accountNumber, bank?.code],
    queryFn: () => api.resolveAccount(token!, accountNumber, bank!.code),
    enabled: Boolean(token) && complete,
    staleTime: 10 * 60_000,
    retry: false,
  });

  const showNewForm =
    mode === "new" ||
    (saved.isSuccess && saved.data.length === 0) ||
    saved.isError;

  const pickSaved = (acc: PayoutAccount) => {
    const match =
      banks.data?.find((b) => b.code === acc.bankCode) ??
      banks.data?.find(
        (b) =>
          b.name.toLowerCase() === acc.bankName.toLowerCase() ||
          b.name.toLowerCase().includes(acc.bankName.toLowerCase()),
      );
    const code = acc.bankCode || match?.code;
    if (!code) {
      // Saved without a bank code — let the user confirm the bank.
      setMode("new");
      setAccountNumber(acc.accountNumber);
      setBank(null);
      setBankError(`Choose ${acc.bankName} from the list to continue.`);
      return;
    }
    onNext({
      bank: { code, name: match?.name ?? acc.bankName },
      accountNumber: acc.accountNumber,
      accountName: acc.accountName,
    });
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Send to a bank account" back={onBack} />

      {!showNewForm ? (
        <>
          <p className="mb-2 px-1 text-small font-medium text-fg">
            Saved accounts
          </p>
          {saved.isPending ? (
            <RowsSkeleton rows={2} />
          ) : (
            <ListGroup label="Saved accounts">
              {saved.data?.map((acc) => (
                <ListRow
                  key={`${acc.id}-${acc.accountNumber}`}
                  onClick={() => pickSaved(acc)}
                  leading={
                    <IconTile>
                      <Landmark />
                    </IconTile>
                  }
                  title={acc.accountName}
                  subtitle={`${acc.bankName} · ${formatAccountNumber(acc.accountNumber)}`}
                  chevron
                />
              ))}
              <ListRow
                onClick={() => setMode("new")}
                leading={
                  <IconTile tone="primary">
                    <Plus />
                  </IconTile>
                }
                title="New account"
                chevron
              />
            </ListGroup>
          )}
          <p className="mt-2 px-1 text-small text-fg-muted">
            Accounts you&apos;ve saved in WhatsApp appear here.
          </p>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!bank) {
              setBankError("Choose the recipient's bank.");
              return;
            }
            if (resolve.data?.accountName) {
              onNext({
                bank,
                accountNumber,
                accountName: resolve.data.accountName,
              });
            }
          }}
          className="space-y-4"
        >
          <Input
            label="Account number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="10-digit account number"
            maxLength={10}
            value={accountNumber}
            onChange={(e) =>
              setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            error={
              accountNumber.length > 0 && accountNumber.length < 10 && bank
                ? "Account numbers have 10 digits."
                : undefined
            }
          />
          <BankPicker
            value={bank}
            error={bankError}
            onChange={(b) => {
              setBank(b);
              setBankError(undefined);
            }}
          />

          <div aria-live="polite" className="min-h-12">
            {complete && resolve.isFetching && (
              <p className="flex h-12 items-center gap-2 px-1 text-small text-fg-muted">
                <Spinner /> Checking account…
              </p>
            )}
            {complete && !resolve.isFetching && resolve.data?.accountName && (
              <div className="flex items-center gap-3 rounded-panel bg-success-soft px-4 py-3">
                <CheckCircle2
                  className="size-[18px] shrink-0 text-success"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="text-micro text-fg-muted">Account name</p>
                  <p className="truncate text-body font-medium text-fg">
                    {resolve.data.accountName}
                  </p>
                </div>
              </div>
            )}
            {complete && !resolve.isFetching && resolve.isError && (
              <Notice
                tone="error"
                title={
                  resolve.error instanceof ApiError &&
                  (resolve.error.status === 0 || resolve.error.status >= 500)
                    ? "We can't check account names right now"
                    : "We couldn't find this account"
                }
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void resolve.refetch()}
                  >
                    Try again
                  </Button>
                }
              >
                {friendlyError(resolve.error, "resolve-account")}
              </Notice>
            )}
          </div>

          <FlowFooter>
            {saved.data && saved.data.length > 0 && (
              <Button
                variant="ghost"
                size="lg"
                onClick={() => setMode("saved")}
              >
                Use a saved account
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={!resolve.data?.accountName || resolve.isFetching}
            >
              Continue
            </Button>
          </FlowFooter>
        </form>
      )}
    </div>
  );
}

/* ─── Step 2: how much, and from where ────────────────────────────────────── */

const PAY_SOURCES: PaySource[] = ["ngn", "stellar", "celo"];

function AmountStep({
  recipient,
  amount,
  note,
  source,
  onAmount,
  onNote,
  onSource,
  onBack,
  onNext,
}: {
  recipient: Recipient;
  amount: string;
  note: string;
  source: PaySource | null;
  onAmount: (v: string) => void;
  onNote: (v: string) => void;
  onSource: (v: PaySource) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const token = useToken();
  const balance = useNgnBalance();
  const wallets = useWallets();
  const { data: rates } = useRates();
  const [touched, setTouched] = useState(false);
  const value = Number(amount || 0);
  const withinLimits =
    value > 0 &&
    (!rates?.minBankSendNgn || value >= rates.minBankSendNgn) &&
    (!rates?.maxBankSendNgn || value <= rates.maxBankSendNgn);

  // USDC needed at today's rate, from the server (same quote WhatsApp uses).
  const quote = useQuery({
    queryKey: ["bank-send-quote", value],
    queryFn: () => api.quoteBankSendFromUsdc(token!, value),
    enabled: Boolean(token) && withinLimits,
    staleTime: 30_000,
  });

  const suggested = useDefaultPaySource(
    PAY_SOURCES,
    value || undefined,
    quote.data?.amountUsdc,
  );
  const chosen = source ?? suggested;

  const error = useMemo(() => {
    if (!amount || value <= 0) return "Enter an amount.";
    if (rates?.minBankSendNgn && value < rates.minBankSendNgn) {
      return `The minimum transfer is ${formatNgn(rates.minBankSendNgn)}.`;
    }
    if (rates?.maxBankSendNgn && value > rates.maxBankSendNgn) {
      return `The maximum transfer is ${formatNgn(rates.maxBankSendNgn)}.`;
    }
    if (!chosen) return "None of your balances can cover this amount.";
    return undefined;
  }, [amount, value, rates, chosen]);

  const loading =
    balance.isPending || wallets.isPending || (withinLimits && quote.isPending);

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="How much?"
        description={`To ${recipient.accountName} · ${recipient.bank.name}`}
        back={onBack}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Never let an unchecked amount through while balances are still loading.
          if (loading) return;
          setTouched(true);
          if (!error && chosen) {
            onSource(chosen);
            onNext();
          }
        }}
        className="space-y-5"
      >
        <AmountInput
          label="Amount"
          currency="NGN"
          decimals={0}
          autoFocus
          value={amount}
          onChange={onAmount}
          error={touched ? error : undefined}
          hint={
            quote.data && chosen && chosen !== "ngn"
              ? `About ${formatUsdcAmount(quote.data.amountUsdc)} USDC at ${formatNgnWhole(quote.data.rateNgn)} per USDC`
              : rates?.minBankSendNgn && rates?.maxBankSendNgn
                ? `${formatNgnWhole(rates.minBankSendNgn)} to ${formatNgnWhole(rates.maxBankSendNgn)}`
                : undefined
          }
        />

        {withinLimits && (
          <PayFrom
            value={chosen}
            onChange={onSource}
            sources={PAY_SOURCES}
            needNgn={value}
            needUsdc={quote.data?.amountUsdc}
          />
        )}

        {chosen === "ngn" && (
          <Input
            label="Note (optional)"
            placeholder="What's it for?"
            maxLength={100}
            value={note}
            onChange={(e) => onNote(e.target.value)}
            hint="Shown on the recipient's bank statement."
          />
        )}

        <FlowFooter>
          <Button
            type="submit"
            size="lg"
            disabled={!amount}
            loading={loading && Boolean(amount)}
          >
            Review
          </Button>
        </FlowFooter>
      </form>
    </div>
  );
}

/* ─── Step 3: review and confirm ──────────────────────────────────────────── */

function sourceLabel(source: PaySource): string {
  return source === "ngn"
    ? "Naira balance"
    : source === "celo"
      ? "USDC on Celo"
      : "USDC on Stellar";
}

function ReviewStep({
  recipient,
  amount,
  note,
  source,
  onBack,
  onDone,
}: {
  recipient: Recipient;
  amount: string;
  note: string;
  source: PaySource;
  onBack: () => void;
  onDone: (o: TransferOutcome) => void;
}) {
  const token = useToken();
  const queryClient = useQueryClient();
  const requestPin = useUiStore((s) => s.requestPin);
  // One key per reviewed transfer — retrying after an error can never send twice.
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ambiguous, setAmbiguous] = useState(false);
  const formatted = formatNgn(amount);
  const quote = useQuery({
    queryKey: ["bank-send-quote", Number(amount)],
    queryFn: () => api.quoteBankSendFromUsdc(token!, Number(amount)),
    enabled: Boolean(token) && source !== "ngn",
  });

  const confirm = async () => {
    if (!token) return;
    setError(null);
    setAmbiguous(false);
    let pin: string;
    try {
      pin = await requestPin();
    } catch {
      return; // PIN sheet dismissed.
    }
    setSubmitting(true);
    const submittedNgn = Number(amount);
    try {
      let outcome: TransferOutcome;
      if (source === "ngn") {
        const run = () =>
          api.bankSend(
            token,
            {
              accountNumber: recipient.accountNumber,
              bankCode: recipient.bank.code,
              amountNgn: amount,
              narration: note.trim() || undefined,
              pin,
            },
            idempotencyKey,
          );
        try {
          outcome = { kind: "naira", payout: await run() };
        } catch (err) {
          if (!isAmbiguousMoneyOutcome(err)) throw err;
          try {
            outcome = { kind: "naira", payout: await run() };
          } catch {
            let ref = "";
            try {
              ref =
                (await api.findRecentBankSendRef(token, {
                  amountNgn: submittedNgn,
                  accountHint: recipient.accountNumber,
                })) ?? "";
            } catch {
              /* Activity may lag a second */
            }
            outcome = {
              kind: "naira",
              payout: {
                reference: ref,
                status: "PROCESSING",
                amount: {
                  amount: String(submittedNgn),
                  currency: "NGN",
                  formatted: formatNgn(submittedNgn),
                },
                bankName: recipient.bank.name,
                bankCode: recipient.bank.code,
                accountNumber: recipient.accountNumber,
                accountName: recipient.accountName,
                narration: note.trim() || null,
                providerReference: null,
                failureReason: null,
                requestedAt: new Date().toISOString(),
                completedAt: null,
              },
            };
          }
        }
      } else {
        const body = {
          accountNumber: recipient.accountNumber,
          bankCode: recipient.bank.code,
          amountNgn: amount,
          network: source,
          pin,
        };
        const run = () => api.bankSendFromUsdc(token, body, idempotencyKey);
        let send;
        try {
          send = await run();
        } catch (err) {
          if (!isAmbiguousMoneyOutcome(err)) throw err;
          try {
            send = await run();
          } catch {
            let ref = "";
            try {
              ref =
                (await api.findRecentBankSendRef(token, {
                  amountNgn: submittedNgn,
                  accountHint: recipient.accountNumber,
                })) ?? "";
            } catch {
              /* Activity may lag a second */
            }
            outcome = {
              kind: "usdc",
              send: {
                ref,
                status: "processing",
                amountNgn: submittedNgn,
                amountUsdc: quote.data?.amountUsdc ?? 0,
                network: source,
                accountName: recipient.accountName,
                bankName: recipient.bank.name,
                accountNumber: recipient.accountNumber,
              },
            };
            void queryClient.invalidateQueries({ queryKey: ["ngn-balance"] });
            void queryClient.invalidateQueries({ queryKey: ["wallets"] });
            void queryClient.invalidateQueries({ queryKey: ["transactions"] });
            void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
            onDone(outcome);
            return;
          }
        }
        outcome = {
          kind: "usdc",
          send: {
            ...send,
            amountNgn: send.amountNgn > 0 ? send.amountNgn : submittedNgn,
            amountUsdc:
              send.amountUsdc > 0
                ? send.amountUsdc
                : (quote.data?.amountUsdc ?? 0),
            accountName: send.accountName || recipient.accountName,
            bankName: send.bankName || recipient.bank.name,
            accountNumber: send.accountNumber || recipient.accountNumber,
            network: send.network || source,
          },
        };
      }
      void queryClient.invalidateQueries({ queryKey: ["ngn-balance"] });
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
      onDone(outcome);
    } catch (err) {
      setAmbiguous(isAmbiguousMoneyOutcome(err));
      setError(friendlyError(err, "transfer"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="Review transfer"
        back={submitting ? undefined : onBack}
      />
      <ReviewAmount label="You're sending" amount={formatted} />

      <SummaryList
        items={[
          { label: "To", value: recipient.accountName },
          { label: "Bank", value: recipient.bank.name },
          {
            label: "Account number",
            value: formatAccountNumber(recipient.accountNumber),
          },
          ...(note.trim() && source === "ngn"
            ? [{ label: "Note", value: note.trim() }]
            : []),
          { label: "Paid from", value: sourceLabel(source) },
          ...(source !== "ngn"
            ? [
                {
                  label: "Rate",
                  value: quote.data
                    ? `${formatNgnWhole(quote.data.rateNgn)} per USDC`
                    : "…",
                },
                {
                  label: "USDC used",
                  value: quote.data
                    ? `${formatUsdcAmount(quote.data.amountUsdc)} USDC`
                    : "…",
                  emphasis: true,
                },
              ]
            : [{ label: "Total", value: formatted, emphasis: true }]),
        ]}
      />

      <p className="mt-3 px-1 text-small text-fg-muted">
        Bank transfers can&apos;t be reversed. Check the account name before you
        confirm.
      </p>

      {error && (
        <Notice
          tone="warning"
          title={ambiguous ? "Check Activity" : "Couldn't confirm"}
          className="mt-4"
        >
          <p>{error}</p>
          <p className="mt-2">
            <Link
              href="/activity"
              className="font-medium text-fg underline underline-offset-2"
            >
              Open Activity
            </Link>{" "}
            before you try again — sending twice can charge you twice.
          </p>
        </Notice>
      )}

      <FlowFooter>
        {ambiguous ? (
          <>
            <Link href="/activity" className={buttonVariants({ size: "lg" })}>
              View in Activity
            </Link>
            <Button
              variant="secondary"
              size="lg"
              loading={submitting}
              disabled={source !== "ngn" && !quote.data}
              onClick={() => void confirm()}
            >
              Try again
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            loading={submitting}
            disabled={source !== "ngn" && !quote.data}
            onClick={() => void confirm()}
          >
            {error ? "Try again" : "Confirm and send"}
          </Button>
        )}
      </FlowFooter>
    </div>
  );
}

/* ─── Step 4: outcome ─────────────────────────────────────────────────────── */

type ResultState = "completed" | "failed" | "review" | "processing";

const PAYOUT_STATE: Record<PayoutRecord["status"], ResultState> = {
  PENDING: "processing",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  REQUIRES_REVIEW: "review",
};

function TransferResult({
  outcome,
  recipient,
}: {
  outcome: TransferOutcome;
  recipient: Recipient;
}) {
  const token = useToken();
  const queryClient = useQueryClient();
  const [startedAt] = useState(() => Date.now());
  const seedRef =
    outcome.kind === "naira" ? outcome.payout.reference : outcome.send.ref;
  const amountForMatch =
    outcome.kind === "naira"
      ? Number(outcome.payout.amount?.amount ?? 0)
      : outcome.send.amountNgn;
  const initialState: ResultState =
    outcome.kind === "naira"
      ? PAYOUT_STATE[outcome.payout.status]
      : outcome.send.status;

  // Optimistic / lost-response screens start with no ref — Activity still has it.
  const { data: recoveredRef } = useQuery({
    queryKey: [
      "recover-transfer-ref",
      amountForMatch,
      recipient.accountNumber,
    ],
    queryFn: () =>
      api.findRecentBankSendRef(token!, {
        amountNgn: amountForMatch,
        accountHint: recipient.accountNumber,
      }),
    enabled: Boolean(token) && !seedRef && amountForMatch > 0,
    refetchInterval: (q) =>
      !q.state.data && Date.now() - startedAt < 90_000 ? 3_000 : false,
  });

  const reference = seedRef || recoveredRef || "";

  // Poll until the bank confirms; both sources settle asynchronously.
  const { data: live } = useQuery({
    queryKey: ["transfer-status", outcome.kind, reference],
    queryFn: async () => {
      if (outcome.kind === "naira") {
        const p = await api.getPayout(token!, reference);
        return {
          state: p ? PAYOUT_STATE[p.status] : initialState,
          amountNgn:
            p?.amount?.amount != null ? Number(p.amount.amount) : undefined,
          amountUsdc: undefined as number | undefined,
          ref: p?.reference,
        };
      }
      const s = await api.getRampBankSend(token!, reference);
      return {
        state: s.status as ResultState,
        amountNgn: s.amountNgn,
        amountUsdc: s.amountUsdc,
        ref: s.ref,
      };
    },
    enabled:
      Boolean(token) && Boolean(reference) && initialState === "processing",
    initialData: {
      state: initialState,
      amountNgn:
        outcome.kind === "naira"
          ? Number(outcome.payout.amount?.amount ?? 0)
          : outcome.send.amountNgn,
      amountUsdc: outcome.kind === "usdc" ? outcome.send.amountUsdc : undefined,
      ref: reference || undefined,
    },
    refetchInterval: (q) =>
      q.state.data?.state === "processing" &&
      Date.now() - startedAt < POLL_LIMIT_MS
        ? POLL_MS
        : false,
    refetchOnWindowFocus: true,
  });

  const state = live?.state ?? initialState;

  useEffect(() => {
    if (state !== "processing") {
      void queryClient.invalidateQueries({ queryKey: ["ngn-balance"] });
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
    }
  }, [state, queryClient]);

  const amountNgn =
    live?.amountNgn && live.amountNgn > 0
      ? live.amountNgn
      : outcome.kind === "naira"
        ? Number(outcome.payout.amount?.amount ?? 0)
        : outcome.send.amountNgn;
  const amountUsdc =
    live?.amountUsdc && live.amountUsdc > 0
      ? live.amountUsdc
      : outcome.kind === "usdc"
        ? outcome.send.amountUsdc
        : 0;
  const displayRef =
    (live?.ref && live.ref.length > 0 ? live.ref : reference) || "—";

  const amount = formatNgn(amountNgn);
  const badge =
    state === "completed"
      ? { label: "Paid", tone: "success" as const }
      : state === "failed"
        ? { label: "Failed", tone: "danger" as const }
        : state === "review"
          ? { label: "Review", tone: "warning" as const }
          : { label: "Sent", tone: "success" as const };
  const title =
    state === "completed"
      ? "Transfer complete"
      : state === "failed"
        ? "Transfer didn't go through"
        : state === "review"
          ? "We're confirming this transfer"
          : "Transfer on its way";
  const note =
    state === "completed"
      ? `Sent to ${recipient.accountName}`
      : state === "failed"
        ? outcome.kind === "naira"
          ? "The money is back in your Naira balance"
          : "Contact support with the reference if your USDC balance changed"
        : state === "review"
          ? "Don't send it again while we check"
          : "Most transfers arrive within a few minutes";

  return (
    <div className="mx-auto max-w-lg">
      <Ticket
        icon={<Landmark className="size-7" aria-hidden />}
        label={title}
        amount={amount}
        note={note}
        badge={badge}
        items={[
          {
            label: "To",
            value: `${recipient.accountName} · ${recipient.bank.name}`,
          },
          ...(outcome.kind === "usdc"
            ? [
                {
                  label: "USDC used",
                  value: `${formatUsdcAmount(amountUsdc)} USDC`,
                },
              ]
            : []),
          { label: "Reference", value: displayRef, mono: true },
          { label: "You sent", value: amount, emphasis: true },
        ]}
      />
      <FlowFooter>
        {state === "failed" ? (
          <>
            <DoneLink label="Close" />
            <Link
              href="/send?asset=ngn"
              className={buttonVariants({ size: "lg" })}
            >
              Try again
            </Link>
          </>
        ) : state === "review" ? (
          <>
            <a
              href={whatsappLink(
                `${SUPPORT_MESSAGE}\nReference: ${displayRef}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <WhatsAppLogo size={20} />
              Contact support
            </a>
            <DoneLink />
          </>
        ) : (
          <>
            <Link
              href="/activity"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              View in Activity
            </Link>
            <DoneLink />
          </>
        )}
      </FlowFooter>
    </div>
  );
}
