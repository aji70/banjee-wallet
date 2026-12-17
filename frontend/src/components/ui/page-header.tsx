"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Page title row. `back` renders a back control: a string navigates to that
 * route, `true` goes back in history, a function runs custom logic (e.g. previous step).
 */
export function PageHeader({
  title,
  description,
  back,
  actions,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  back?: string | true | (() => void);
  actions?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const backClass =
    "-ml-2 flex size-10 shrink-0 items-center justify-center rounded-full text-fg hover:bg-surface-2";
  const backIcon = <ArrowLeft className="size-5" aria-hidden />;

  return (
    <header className={cn("mb-5 flex items-start gap-2 lg:mb-6", className)}>
      {typeof back === "string" ? (
        <Link href={back} aria-label="Back" className={backClass}>
          {backIcon}
        </Link>
      ) : back ? (
        <button
          type="button"
          aria-label="Back"
          className={backClass}
          onClick={back === true ? () => router.back() : back}
        >
          {backIcon}
        </button>
      ) : null}
      <div className={cn("min-w-0 flex-1", back && "pt-1.5")}>
        <h1 className="text-title font-semibold text-fg">{title}</h1>
        {description && <p className="mt-0.5 text-small text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
  );
}

/** Section heading with an optional trailing link/action. */
export function SectionHeader({
  title,
  action,
  className,
  id,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn("mb-2 flex min-h-8 items-center justify-between gap-3 px-1", className)}>
      <h2 id={id} className="text-heading font-semibold text-fg">
        {title}
      </h2>
      {action}
    </div>
  );
}
