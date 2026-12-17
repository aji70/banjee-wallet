"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Illustration, WhatsAppLogo } from "@/components/ui/brand-image";
import { cn } from "@/lib/utils";

/**
 * Action area pinned above the keyboard/home indicator on phones and inline on
 * larger screens, so the primary action is always within thumb reach.
 */
export function FlowFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 -mx-4 mt-6 bg-bg/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:static md:mx-0 md:bg-transparent md:px-0 md:pb-0 md:backdrop-blur-none",
        className,
      )}
    >
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end [&>*]:w-full sm:[&>*]:w-auto sm:[&>*]:min-w-36">
        {children}
      </div>
    </div>
  );
}

/** Large review amount shown at the top of confirmation screens. */
export function ReviewAmount({ label, amount, note }: { label: string; amount: string; note?: string }) {
  return (
    <div className="py-4 text-center">
      <p className="text-small text-fg-muted">{label}</p>
      <p className="mt-1 text-display font-semibold tabular-nums text-fg">{amount}</p>
      {note && <p className="mt-1 text-small text-fg-muted">{note}</p>}
    </div>
  );
}

export type ResultKind = "success" | "pending" | "failed" | "review" | "handoff";

const resultMeta: Record<ResultKind, { Icon: typeof Clock; tile: string }> = {
  success: { Icon: CheckCircle2, tile: "bg-success-soft text-success" },
  pending: { Icon: Clock, tile: "bg-warning-soft text-warning" },
  review: { Icon: ShieldAlert, tile: "bg-warning-soft text-warning" },
  failed: { Icon: XCircle, tile: "bg-danger-soft text-danger" },
  handoff: { Icon: MessageCircle, tile: "bg-primary-soft text-primary-soft-fg" },
};

/** Outcome screen for any money movement: concise, factual, with a clear next step. */
export function FlowResult({
  kind,
  title,
  amount,
  description,
  children,
  primaryAction,
  secondaryAction,
}: {
  kind: ResultKind;
  title: string;
  amount?: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}) {
  const { Icon, tile } = resultMeta[kind];
  return (
    <div className="mx-auto max-w-lg">
      <div
        className="flex flex-col items-center px-2 pb-6 pt-8 text-center animate-pop-in"
        role={kind === "failed" ? "alert" : "status"}
        aria-live={kind === "failed" ? "assertive" : "polite"}
      >
        {kind === "success" ? (
          <Illustration name="success-check" size={64} />
        ) : kind === "handoff" ? (
          <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft">
            <WhatsAppLogo size={40} />
          </span>
        ) : (
          <span className={cn("flex size-14 items-center justify-center rounded-full", tile)}>
            <Icon className="size-7" aria-hidden />
          </span>
        )}
        <h1 className="mt-4 text-title font-semibold text-fg">{title}</h1>
        {amount && (
          <p className="mt-1 text-display font-semibold tabular-nums text-fg">{amount}</p>
        )}
        {description && (
          <p className="mt-2 max-w-sm text-body text-fg-muted">{description}</p>
        )}
      </div>
      {children}
      <FlowFooter>
        {secondaryAction}
        {primaryAction}
      </FlowFooter>
    </div>
  );
}

export function DoneLink({ href = "/dashboard", label = "Done" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className={buttonVariants({ size: "lg" })}>
      {label}
    </Link>
  );
}
