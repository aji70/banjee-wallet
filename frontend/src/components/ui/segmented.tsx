"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string> = { value: T; label: string; icon?: React.ReactNode };

/** Native radio group styled as a segmented control — arrow keys work for free. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  size = "md",
}: {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex rounded-control bg-surface-2 p-1", className)}
    >
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-3px)] px-3 font-medium text-fg-muted transition-colors",
            "has-[:checked]:bg-surface has-[:checked]:text-fg has-[:checked]:shadow-[0_1px_2px_rgb(0_0_0/0.06)]",
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
            size === "sm" ? "h-8 text-small" : "h-10 text-body",
          )}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.icon}
          {o.label}
        </label>
      ))}
    </div>
  );
}
