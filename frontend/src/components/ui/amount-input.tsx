"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { formatAmountDraft } from "@/lib/format";

/**
 * Large amount field. Holds a raw decimal string (e.g. "25000.5") and shows it
 * with thousands separators while typing.
 */
export function AmountInput({
  label,
  value,
  onChange,
  currency,
  error,
  hint,
  quickAmounts,
  formatQuick,
  autoFocus,
  decimals = 2,
}: {
  label: string;
  value: string;
  onChange: (raw: string) => void;
  currency: "NGN" | "USDC";
  error?: string;
  hint?: React.ReactNode;
  quickAmounts?: readonly number[];
  formatQuick?: (n: number) => string;
  autoFocus?: boolean;
  /** Allowed decimal places — 0 for whole-naira transfers. */
  decimals?: number;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const isNgn = currency === "NGN";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-small font-medium text-fg">
        {label}
      </label>
      <div
        className={cn(
          "flex h-16 items-center gap-2 rounded-control border border-border-strong bg-surface px-4 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
          error && "border-danger focus-within:border-danger focus-within:ring-danger/20",
        )}
      >
        {isNgn && (
          <span className="text-title font-medium text-fg-muted" aria-hidden>
            ₦
          </span>
        )}
        <input
          id={id}
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="0"
          value={formatAmountDraft(value)}
          onChange={(e) => onChange(parseAmountDraft(e.target.value, decimals))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? noteId : undefined}
          className="field min-w-0 flex-1 bg-transparent text-amount font-semibold tabular-nums text-fg placeholder:text-fg-muted/60 focus:outline-none"
        />
        {!isNgn && (
          <span className="text-body font-medium text-fg-muted" aria-hidden>
            USDC
          </span>
        )}
      </div>
      {error ? (
        <p id={noteId} className="mt-1.5 text-small text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="mt-1.5 text-small text-fg-muted">
          {hint}
        </p>
      ) : null}
      {quickAmounts && quickAmounts.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {quickAmounts.map((n) => {
            const active = Number(value) === n;
            return (
              <button
                key={n}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(String(n))}
                className={cn(
                  "h-9 rounded-full px-3.5 text-small font-medium tabular-nums transition-colors",
                  active
                    ? "bg-primary-soft text-primary-soft-fg"
                    : "bg-surface-2 text-fg hover:bg-surface-3",
                )}
              >
                {formatQuick ? formatQuick(n) : n.toLocaleString("en-NG")}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Keep digits and one decimal point, limited to `decimals` places. */
export function parseAmountDraft(input: string, decimals = 2): string {
  const cleaned = input.replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = cleaned.split(".");
  const wholeTrimmed = whole.replace(/^0+(?=\d)/, "").slice(0, 12);
  if (!rest.length || decimals === 0) return wholeTrimmed;
  return `${wholeTrimmed || "0"}.${rest.join("").slice(0, decimals)}`;
}
