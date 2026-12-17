import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  illustration,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  /** Colour illustration shown as-is, in place of `icon`. */
  illustration?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      {illustration && (
        <span aria-hidden className="mb-3 flex">
          {illustration}
        </span>
      )}
      {!illustration && icon && (
        <span
          aria-hidden
          className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface-2 text-fg-muted [&_svg]:size-5"
        >
          {icon}
        </span>
      )}
      <p className="text-heading font-semibold text-fg">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-small text-fg-muted">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
