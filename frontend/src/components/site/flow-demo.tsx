"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type FlowStep = {
  label: string;
  /** One line shown under the active step; it also describes the screen to screen readers. */
  note: string;
  screen: React.ReactNode;
};

/**
 * A flow from the app, one screen at a time. Step through with the list or the
 * arrows; nothing plays on its own.
 */
export function FlowDemo({ steps, label }: { steps: FlowStep[]; label: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const step = steps[active]!;
  const listRef = useRef<HTMLOListElement>(null);

  // On narrow screens the steps scroll sideways: keep the active one in view.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-12">
      <ol
        ref={listRef}
        aria-label={`${label}, step by step`}
        className="relative flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-col md:gap-0 md:overflow-visible md:border-l md:border-border md:pb-0"
      >
        {steps.map((s, i) => {
          const current = i === active;
          return (
            <li key={s.label} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-current={current ? "step" : undefined}
                aria-controls={id}
                className={cn(
                  "group flex w-full items-baseline gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-left text-small font-medium transition-colors md:-ml-px md:whitespace-normal md:rounded-none md:border-l-2 md:px-4 md:py-2.5",
                  current
                    ? "bg-fg text-bg md:border-fg md:bg-transparent md:text-fg"
                    : "text-fg-muted ring-1 ring-inset ring-border hover:text-fg md:border-transparent md:ring-0",
                )}
              >
                <span className="tabular-nums opacity-70">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  {s.label}
                  {current && (
                    <span className="mt-1 hidden text-body font-normal text-fg-muted md:block">
                      {s.note}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div>
        <div id={id} role="region" aria-live="polite" aria-label={`${label}: ${step.label}`}>
          <p className="sr-only">{step.note}</p>
          <div key={active} className="animate-fade-in">
            {step.screen}
          </div>
        </div>
        <p className="mt-3 text-center text-small text-fg-muted md:hidden">{step.note}</p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActive((i) => Math.max(0, i - 1))}
            disabled={active === 0}
            aria-label="Previous step"
            className="flex size-9 items-center justify-center rounded-full bg-surface-2 text-fg transition-colors hover:bg-surface-3 disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <p className="w-16 text-center text-small tabular-nums text-fg-muted">
            {active + 1} of {steps.length}
          </p>
          <button
            type="button"
            onClick={() => setActive((i) => Math.min(steps.length - 1, i + 1))}
            disabled={active === steps.length - 1}
            aria-label="Next step"
            className="flex size-9 items-center justify-center rounded-full bg-surface-2 text-fg transition-colors hover:bg-surface-3 disabled:opacity-40"
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
