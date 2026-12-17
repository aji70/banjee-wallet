"use client";

import { Landmark } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Notice } from "@/components/ui/notice";
import { Button } from "@/components/ui/button";
import { WaveCard } from "@/components/ui/wave-card";
import { useFundingAccount } from "@/hooks/use-api";
import { formatAccountNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The customer's dedicated bank account for adding Naira. */
export function FundingAccountPanel({ compact }: { compact?: boolean }) {
  const { data: account, isPending, isError, refetch } = useFundingAccount();

  if (isPending) {
    return (
      <div className="space-y-3 rounded-panel bg-surface p-4" role="status" aria-label="Loading account details">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-32" />
      </div>
    );
  }

  if (isError) {
    return compact ? null : (
      <Notice
        tone="error"
        title="We couldn't load your account details"
        action={
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      >
        Check your connection and try again.
      </Notice>
    );
  }

  if (!account) {
    return compact ? null : (
      <Notice tone="info" title="Your Naira account is being set up">
        Your bank details for adding Naira will appear here shortly. You can still receive USDC.
      </Notice>
    );
  }

  return (
    <WaveCard
      as="section"
      aria-label="Your account for adding Naira"
      className={compact ? "p-4" : "p-5"}
    >
      <div className="flex items-center gap-2 text-small text-fg-muted">
        <Landmark className="size-4" aria-hidden />
        {compact ? "Add Naira by bank transfer" : "Transfer to this account from any Nigerian bank"}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-micro text-fg-muted">Account number</p>
          <p
            className={cn(
              "font-semibold tracking-wide text-fg tabular-nums",
              compact ? "text-title" : "text-amount",
            )}
          >
            {formatAccountNumber(account.accountNumber)}
          </p>
        </div>
        <CopyButton
          value={account.accountNumber}
          label="Copy"
          copiedMessage="Account number copied"
        />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 text-small">
        <div className="min-w-0">
          <dt className="text-micro text-fg-muted">Bank</dt>
          <dd className={cn("font-medium text-fg", compact ? "truncate" : "break-words")}>{account.bankName}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-micro text-fg-muted">Account name</dt>
          <dd className={cn("font-medium text-fg", compact ? "truncate" : "break-words")}>{account.accountName}</dd>
        </div>
      </dl>

      {!account.isActive && (
        <p className="mt-3 text-small text-warning">
          This account isn&apos;t active yet. Don&apos;t send money to it until it is.
        </p>
      )}
    </WaveCard>
  );
}
