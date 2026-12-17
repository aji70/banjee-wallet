import { cn } from "@/lib/utils";

export type SummaryItem = {
  label: string;
  value: React.ReactNode;
  /** Visually separates and emphasises the row (e.g. a total). */
  emphasis?: boolean;
  mono?: boolean;
};

/** Label/value pairs for review screens and transaction details. */
export function SummaryList({
  items,
  className,
}: {
  items: SummaryItem[];
  className?: string;
}) {
  return (
    <dl className={cn("rounded-panel bg-surface px-4", className)}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className={cn(
            "flex items-start justify-between gap-4 py-3",
            i > 0 && "border-t border-border",
            item.emphasis && "border-border-strong",
          )}
        >
          <dt className={cn("shrink-0 text-small text-fg-muted", item.emphasis && "pt-px font-medium text-fg")}>
            {item.label}
          </dt>
          <dd
            className={cn(
              "min-w-0 break-words text-right text-body text-fg",
              item.emphasis && "font-semibold tabular-nums",
              item.mono && "font-mono text-small",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
