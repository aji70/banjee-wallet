import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** A tonal surface holding rows separated by hairlines. */
export function ListGroup({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  /** Accessible name when the group is a list of choices. */
  label?: string;
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        "divide-y divide-border overflow-hidden rounded-panel bg-surface",
        className,
      )}
    >
      {children}
    </ul>
  );
}

type RowBase = {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  className?: string;
  disabled?: boolean;
};

type RowProps =
  | (RowBase & { href: string; onClick?: never; external?: boolean })
  | (RowBase & { onClick: () => void; href?: never; external?: never })
  | (RowBase & { href?: never; onClick?: never; external?: never });

export function ListRow({
  leading,
  title,
  subtitle,
  trailing,
  chevron,
  className,
  disabled,
  ...action
}: RowProps) {
  const interactive = Boolean(action.href || action.onClick);
  const content = (
    <>
      {leading && <span className="flex shrink-0 items-center">{leading}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body font-medium text-fg">{title}</span>
        {subtitle && (
          <span className="mt-0.5 block truncate text-small text-fg-muted">{subtitle}</span>
        )}
      </span>
      {trailing && <span className="shrink-0 text-right">{trailing}</span>}
      {chevron && (
        <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
      )}
    </>
  );

  const rowClass = cn(
    "flex min-h-[3.5rem] w-full items-center gap-3 px-4 py-3 text-left",
    interactive &&
      "transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2 focus-visible:outline-offset-[-2px] active:bg-surface-2",
    disabled && "pointer-events-none opacity-50",
    className,
  );

  if (action.href) {
    return (
      <li>
        {action.external ? (
          <a href={action.href} target="_blank" rel="noopener noreferrer" className={rowClass}>
            {content}
          </a>
        ) : (
          <Link href={action.href} className={rowClass}>
            {content}
          </Link>
        )}
      </li>
    );
  }
  if (action.onClick) {
    return (
      <li>
        <button type="button" onClick={action.onClick} disabled={disabled} className={rowClass}>
          {content}
        </button>
      </li>
    );
  }
  return (
    <li>
      <div className={rowClass}>{content}</div>
    </li>
  );
}

/** Round tonal container for a row's leading icon. */
export function IconTile({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-2 text-fg",
    primary: "bg-primary-soft text-primary-soft-fg",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
  } as const;
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 items-center justify-center rounded-full [&_svg]:size-[18px]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
