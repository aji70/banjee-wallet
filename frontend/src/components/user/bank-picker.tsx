"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { fieldLabelClass } from "@/components/ui/field-styles";
import { useBanks } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

export type BankOption = { code: string; name: string };

/** Field that opens a searchable bank list — faster than a native select with 300+ banks. */
export function BankPicker({
  value,
  onChange,
  error,
}: {
  value: BankOption | null;
  onChange: (bank: BankOption) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <span className={fieldLabelClass} id="bank-label">
        Bank
      </span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-labelledby="bank-label bank-value"
        aria-haspopup="dialog"
        aria-describedby={error ? "bank-error" : undefined}
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2 rounded-control border border-border-strong bg-surface px-3.5 text-left text-body transition-colors hover:border-fg-muted/60",
          error && "border-danger",
        )}
      >
        <span id="bank-value" className={cn("truncate", value ? "text-fg" : "text-fg-muted")}>
          {value?.name ?? "Choose a bank"}
        </span>
        <ChevronDown className="size-4 shrink-0 text-fg-muted" aria-hidden />
      </button>
      {error && (
        <p id="bank-error" className="mt-1.5 text-small text-danger">
          {error}
        </p>
      )}
      {open && (
        <BankSheet
          selected={value?.code}
          onClose={() => setOpen(false)}
          onSelect={(bank) => {
            onChange(bank);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

function BankSheet({
  selected,
  onClose,
  onSelect,
}: {
  selected?: string;
  onClose: () => void;
  onSelect: (bank: BankOption) => void;
}) {
  const { data: banks, isPending, isError, refetch } = useBanks();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...(banks ?? [])].sort((a, b) => a.name.localeCompare(b.name));
    return q ? list.filter((b) => b.name.toLowerCase().includes(q)) : list;
  }, [banks, query]);

  return (
    <Modal open onClose={onClose} title="Choose a bank" className="sm:h-[36rem]">
      <div className="sticky top-0 -mx-5 -mt-3 bg-surface px-5 pb-2 pt-3">
        <label className="relative block">
          <span className="sr-only">Search banks</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input
            data-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search banks"
            autoComplete="off"
            className="field h-11 w-full rounded-control bg-surface-2 pl-10 pr-3 text-body text-fg placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </label>
      </div>

      {isPending ? (
        <div className="space-y-3 py-2" role="status" aria-label="Loading banks">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-3/5" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="We couldn't load the bank list"
          description="Check your connection and try again."
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState title="No bank matches that search" description="Check the spelling, or try a shorter name." />
      ) : (
        <ul className="-mx-5" aria-label="Banks">
          {results.map((bank) => {
            const active = bank.code === selected;
            return (
              <li key={bank.code}>
                <button
                  type="button"
                  onClick={() => onSelect(bank)}
                  aria-current={active || undefined}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-body text-fg hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-offset-[-2px]"
                >
                  <span className="min-w-0">{bank.name}</span>
                  {active && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
