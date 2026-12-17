import { cn } from "@/lib/utils";

/** BANJEE monogram — matches the installed app icon. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-[#0a7a4e] text-heading font-semibold leading-none text-white",
        className,
      )}
    >
      B
    </span>
  );
}

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="text-heading font-semibold tracking-tight text-fg">BANJEE</span>
    </span>
  );
}
