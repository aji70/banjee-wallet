import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  info: { box: "bg-info-soft", icon: "text-info", Icon: Info },
  warning: { box: "bg-warning-soft", icon: "text-warning", Icon: TriangleAlert },
  error: { box: "bg-danger-soft", icon: "text-danger", Icon: AlertCircle },
  success: { box: "bg-success-soft", icon: "text-success", Icon: CheckCircle2 },
  neutral: { box: "bg-surface-2", icon: "text-fg-muted", Icon: Info },
} as const;

/** Inline message. Errors are announced immediately; others politely. */
export function Notice({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: keyof typeof tones;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-panel px-4 py-3", t.box, className)}
    >
      <t.Icon className={cn("mt-0.5 size-[18px] shrink-0", t.icon)} aria-hidden />
      <div className="min-w-0 flex-1 text-small text-fg">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "text-fg-muted")}>{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
