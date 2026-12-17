"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/shared/theme-provider";
import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  className?: string;
  /** `header` = light icon on a dark header (admin console); `surface` = follows page colours. */
  tone?: "header" | "surface";
};

export function ThemeToggle({ className, tone = "surface" }: ThemeToggleProps) {
  const { theme, toggle, ready } = useTheme();
  const isDark = ready && theme === "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
        tone === "header"
          ? "text-white/80 hover:bg-white/10 hover:text-white"
          : "text-fg-muted hover:bg-surface-2 hover:text-fg",
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
    </button>
  );
}
