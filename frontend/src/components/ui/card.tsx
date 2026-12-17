import { cn } from "@/lib/utils";

/** A surface for a meaningful, self-contained object. Don't wrap every section in one. */
export function Card({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: React.ReactNode;
  as?: "div" | "section" | "article";
}) {
  return (
    <Tag className={cn("rounded-panel bg-surface p-4 text-fg", className)}>{children}</Tag>
  );
}

export type BadgeTone = "success" | "warning" | "error" | "info" | "neutral" | "primary";

const badgeTones: Record<BadgeTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  error: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-surface-2 text-fg-muted",
  primary: "bg-primary-soft text-primary-soft-fg",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-micro font-medium",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
