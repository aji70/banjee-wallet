import { DEFAULT_AVATAR_SRC } from "@/components/ui/brand-image";
import { cn } from "@/lib/utils";

export function initialsFor(name: string | null | undefined): string {
  return (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Round profile photo, falling back to the default BANJEE avatar. */
export function Avatar({
  src,
  name,
  className,
}: {
  src?: string | null;
  name?: string | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src || DEFAULT_AVATAR_SRC}
        alt=""
        title={src ? undefined : initialsFor(name) || undefined}
        className={src ? "size-full object-cover" : "size-[78%] translate-y-[6%] object-contain"}
      />
    </span>
  );
}
