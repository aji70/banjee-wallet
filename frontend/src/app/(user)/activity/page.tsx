"use client";

import Link from "next/link";
import { Download, RefreshCw } from "lucide-react";
import { TransactionFeed } from "@/components/user/transaction-feed";
import { PageHeader } from "@/components/ui/page-header";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { Notice } from "@/components/ui/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTransactions } from "@/hooks/use-api";
import { friendlyError } from "@/lib/errors";
import { cn } from "@/lib/utils";

export default function ActivityPage() {
  const { data, isPending, isError, error, refetch, isFetching, dataUpdatedAt, fetchStatus } =
    useTransactions();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Activity"
        description="Everything from the portal and WhatsApp"
        actions={
          <>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Refresh activity"
              className="flex size-10 items-center justify-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg disabled:opacity-50"
            >
              <RefreshCw className={cn("size-[18px]", isFetching && "animate-spin")} aria-hidden />
            </button>
            <Link
              href="/profile#statements"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
            >
              <Download aria-hidden />
              Statement
            </Link>
          </>
        }
      />

      {isPending && fetchStatus === "paused" ? (
        <Notice tone="neutral" title="You're offline">
          Your activity will load when you reconnect.
        </Notice>
      ) : isPending ? (
        <RowsSkeleton rows={8} />
      ) : isError ? (
        <Notice
          tone="error"
          title="We couldn't load your activity"
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(error, "load")}
        </Notice>
      ) : (
        <TransactionFeed items={data?.items ?? []} lastUpdatedAt={dataUpdatedAt || null} />
      )}
    </div>
  );
}
