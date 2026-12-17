import { CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/card";
import type { TxStatus } from "@/types";

const statusMeta: Record<
  TxStatus,
  { label: string; tone: BadgeTone; Icon: typeof Clock }
> = {
  success: { label: "Completed", tone: "success", Icon: CheckCircle2 },
  pending: { label: "Pending", tone: "warning", Icon: Clock },
  processing: { label: "Processing", tone: "warning", Icon: Clock },
  failed: { label: "Failed", tone: "error", Icon: XCircle },
  reversed: { label: "Reversed", tone: "neutral", Icon: RotateCcw },
};

/** Status with an icon, so it never relies on colour alone. */
export function StatusBadge({
  status,
  slow,
  className,
}: {
  status: TxStatus;
  /** Pending longer than expected. */
  slow?: boolean;
  className?: string;
}) {
  const meta = statusMeta[status] ?? statusMeta.pending;
  return (
    <Badge tone={meta.tone} className={className}>
      <meta.Icon className="size-3" aria-hidden />
      {slow ? "Delayed" : meta.label}
    </Badge>
  );
}

/** Compact inline status for list rows — only shown when not completed. */
export function StatusText({ status, slow }: { status: TxStatus; slow?: boolean }) {
  if (status === "success") return null;
  const meta = statusMeta[status] ?? statusMeta.pending;
  const color =
    meta.tone === "error"
      ? "text-danger"
      : meta.tone === "warning"
        ? "text-warning"
        : "text-fg-muted";
  return (
    <span className={`inline-flex items-center gap-1 text-micro font-medium ${color}`}>
      <meta.Icon className="size-3" aria-hidden />
      {slow ? "Delayed" : meta.label}
    </span>
  );
}
