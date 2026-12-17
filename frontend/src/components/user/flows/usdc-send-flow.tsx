"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { AmountInput } from "@/components/ui/amount-input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { SummaryList } from "@/components/ui/summary-list";
import { Notice } from "@/components/ui/notice";
import { ListGroup, ListRow, IconTile } from "@/components/ui/list";
import { DoneLink, FlowFooter, FlowResult, ReviewAmount } from "@/components/user/flow";
import { useRates, useToken, useWallets } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { friendlyError } from "@/lib/errors";
import { formatUsdcAmount, truncateAddress } from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { networkLabel, parseUsdcRecipient } from "@/lib/recipient";
import { NetworkLogo, NetworkName } from "@/components/ui/brand-image";
import { walletSpendableUsd } from "@/lib/wallet-balance";
import { useUiStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { Network, PortalRecipient, UsdcTransferResult } from "@/types";

type Step = "recipient" | "pick" | "amount" | "review" | "result";

export function UsdcSendFlow({ initialTo, onExit }: { initialTo?: string; onExit: () => void }) {
  const { data: wallets, isPending: walletsPending } = useWallets();
  const [step, setStep] = useState<Step>("recipient");
  const [input, setInput] = useState(initialTo ?? "");
  const [chosenNetwork, setChosenNetwork] = useState<Network>("stellar");
  const [matches, setMatches] = useState<PortalRecipient[]>([]);
  const [recipient, setRecipient] = useState<PortalRecipient | null>(null);
  const [amount, setAmount] = useState("");
  const [result, setResult] = useState<UsdcTransferResult | null>(null);

  const walletNetworks = useMemo<Network[]>(
    () => (wallets?.length ? wallets.map((w) => w.type) : ["stellar"]),
    [wallets],
  );
  const detected = parseUsdcRecipient(input);
  const network: Network =
    detected?.network ??
    (walletNetworks.includes(chosenNetwork) ? chosenNetwork : walletNetworks[0]!);

  if (step === "result" && result) {
    return <SendResult result={result} />;
  }

  if (step === "review" && recipient) {
    return (
      <ReviewStep
        recipient={recipient}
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

  if (step === "amount" && recipient) {
    return (
      <AmountStep
        recipient={recipient}
        network={network}
        amount={amount}
        onAmount={setAmount}
        onBack={() => setStep(matches.length > 1 ? "pick" : "recipient")}
        onNext={() => setStep("review")}
        walletsPending={walletsPending}
      />
    );
  }

  if (step === "pick") {
    return (
      <div className="mx-auto max-w-lg">
        <PageHeader
          title="Who do you mean?"
          description={`More than one match for “${input.trim()}”`}
          back={() => setStep("recipient")}
        />
        <ListGroup label="Matching recipients">
          {matches.map((m) => (
            <ListRow
              key={m.address}
              onClick={() => {
                setRecipient(m);
                setStep("amount");
              }}
              leading={
                <IconTile>
                  <UserRound />
                </IconTile>
              }
              title={m.displayName ? `${m.label} · ${m.displayName}` : m.label}
              subtitle={truncateAddress(m.address, 6, 6)}
              chevron
            />
          ))}
        </ListGroup>
      </div>
    );
  }

  return (
    <RecipientStep
      input={input}
      onInput={setInput}
      network={network}
      walletNetworks={walletNetworks}
      networkLocked={Boolean(detected?.network)}
      onNetwork={setChosenNetwork}
      onExit={onExit}
      onResolved={(found) => {
        setMatches(found);
        if (found.length === 1) {
          setRecipient(found[0]!);
          setStep("amount");
        } else {
          setStep("pick");
        }
      }}
    />
  );
}

/* ─── Recipient ───────────────────────────────────────────────────────────── */

function RecipientStep({
  input,
  onInput,
  network,
  walletNetworks,
  networkLocked,
  onNetwork,
  onExit,
  onResolved,
}: {
  input: string;
  onInput: (v: string) => void;
  network: Network;
  walletNetworks: Network[];
  networkLocked: boolean;
  onNetwork: (n: Network) => void;
  onExit: () => void;
  onResolved: (matches: PortalRecipient[]) => void;
}) {
  const token = useToken();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const detected = parseUsdcRecipient(input);

  const submit = async () => {
    if (!token) return;
    if (!detected) {
      setError("Enter a BANJEE username, a saved contact, or a Stellar or Celo address.");
      return;
    }
    if (detected.network && !walletNetworks.includes(detected.network)) {
      setError(
        `You don't have a ${networkLabel(detected.network)} wallet yet, so you can't send to this address.`,
      );
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      const found = await api.resolveRecipients(token, input.trim(), network);
      if (!found.length) setError(friendlyError(null, "recipient"));
      else onResolved(found);
    } catch (err) {
      setError(friendlyError(err, "recipient"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Send USDC" back={onExit} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-5"
      >
        <Input
          label="Recipient"
          placeholder="@username, contact or wallet address"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          value={input}
          onChange={(e) => {
            onInput(e.target.value);
            setError(undefined);
          }}
          error={error}
          hint={
            detected?.kind === "stellar-address"
              ? "Stellar address"
              : detected?.kind === "celo-address"
                ? "Celo address"
                : "A BANJEE username or saved contact, or any Stellar or Celo wallet address."
          }
        />

        {!networkLocked && walletNetworks.length > 1 && (
          <div>
            <p className="mb-1.5 text-small font-medium text-fg">Send from</p>
            <Segmented
              label="Send from network"
              value={network}
              onChange={onNetwork}
              options={walletNetworks.map((n) => ({
                value: n,
                label: networkLabel(n),
                icon: <NetworkLogo network={n} size={16} />,
              }))}
            />
          </div>
        )}

        <FlowFooter>
          <Button type="submit" size="lg" loading={loading} disabled={!input.trim()}>
            Continue
          </Button>
        </FlowFooter>
      </form>
    </div>
  );
}

function recipientTitle(r: PortalRecipient): string {
  return r.displayName && r.displayName !== r.label ? `${r.label} (${r.displayName})` : r.label;
}

/* ─── Amount ──────────────────────────────────────────────────────────────── */

function AmountStep({
  recipient,
  network,
  amount,
  onAmount,
  onBack,
  onNext,
  walletsPending,
}: {
  recipient: PortalRecipient;
  network: Network;
  amount: string;
  onAmount: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  walletsPending: boolean;
}) {
  const { data: wallets } = useWallets();
  const { data: rates } = useRates();
  const [touched, setTouched] = useState(false);
  const wallet = wallets?.find((w) => w.type === network);
  const available = wallet ? walletSpendableUsd(wallet) : null;
  const value = Number(amount || 0);

  const error = useMemo(() => {
    if (!amount || value <= 0) return "Enter an amount.";
    if (available != null && value > available) {
      return `That's more than the ${formatUsdcAmount(available)} USDC you have on ${networkLabel(network)}.`;
    }
    if (rates?.maxOrderUsdc && value > rates.maxOrderUsdc) {
      return `The most you can send at once is ${formatUsdcAmount(rates.maxOrderUsdc)} USDC.`;
    }
    return undefined;
  }, [amount, value, available, network, rates]);

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="How much?"
        description={`To ${recipientTitle(recipient)} on ${networkLabel(network)}`}
        back={onBack}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (walletsPending) return;
          setTouched(true);
          if (!error) onNext();
        }}
      >
        <AmountInput
          label="Amount"
          currency="USDC"
          autoFocus
          value={amount}
          onChange={onAmount}
          error={touched ? error : undefined}
          hint={
            available != null
              ? `Available on ${networkLabel(network)}: ${formatUsdcAmount(available)} USDC`
              : undefined
          }
        />
        <FlowFooter>
          <Button
            type="submit"
            size="lg"
            disabled={!amount}
            loading={walletsPending && Boolean(amount)}
          >
            Review
          </Button>
        </FlowFooter>
      </form>
    </div>
  );
}

/* ─── Review and confirm ──────────────────────────────────────────────────── */

function ReviewStep({
  recipient,
  amount,
  network,
  onBack,
  onDone,
}: {
  recipient: PortalRecipient;
  amount: string;
  network: Network;
  onBack: () => void;
  onDone: (r: UsdcTransferResult) => void;
}) {
  const token = useToken();
  const queryClient = useQueryClient();
  const requestPin = useUiStore((s) => s.requestPin);
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amountText = `${formatUsdcAmount(amount)} USDC`;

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
      // Send to the exact address that was reviewed, not the text that was typed.
      const res = await api.sendUsdc(
        token,
        { recipient: recipient.address, amount, network, pin },
        idempotencyKey,
      );
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
      onDone(res);
    } catch (err) {
      setError(friendlyError(err, "send-usdc"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Review transfer" back={submitting ? undefined : onBack} />
      <ReviewAmount label="You're sending" amount={amountText} />
      <SummaryList
        items={[
          { label: "To", value: recipientTitle(recipient) },
          { label: "Address", value: truncateAddress(recipient.address, 8, 8), mono: true },
          { label: "Network", value: <NetworkName network={network} /> },
          { label: "Total", value: amountText, emphasis: true },
        ]}
      />
      <p className="mt-3 px-1 text-small text-fg-muted">
        {recipient.knownUser
          ? "This goes straight to their BANJEE wallet."
          : "Transfers to a wallet address can't be reversed. Check it's the right address."}
      </p>
      {error && (
        <Notice tone="error" title="USDC not sent" className="mt-4">
          {error}
        </Notice>
      )}
      <FlowFooter>
        <Button size="lg" loading={submitting} onClick={() => void confirm()}>
          {error ? "Try again" : "Confirm and send"}
        </Button>
      </FlowFooter>
    </div>
  );
}

/* ─── Result ──────────────────────────────────────────────────────────────── */

function SendResult({ result }: { result: UsdcTransferResult }) {
  return (
    <FlowResult
      kind="success"
      title="USDC sent"
      amount={`${formatUsdcAmount(result.amountUsdc)} USDC`}
      description={`Sent to ${result.recipient.label} on ${networkLabel(result.network)}.`}
      secondaryAction={
        <Link href="/activity" className={buttonVariants({ variant: "secondary", size: "lg" })}>
          View in Activity
        </Link>
      }
      primaryAction={<DoneLink />}
    >
      <div className="mx-auto max-w-lg space-y-3">
        <SummaryList
          items={[
            { label: "To", value: result.recipient.label },
            { label: "Network", value: <NetworkName network={result.network} /> },
            { label: "Transaction", value: truncateAddress(result.txHash, 8, 8), mono: true },
          ]}
        />
        <a
          href={result.txUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "ghost", size: "md" }), "w-full")}
        >
          View on blockchain explorer
          <ExternalLink aria-hidden />
        </a>
      </div>
    </FlowResult>
  );
}
