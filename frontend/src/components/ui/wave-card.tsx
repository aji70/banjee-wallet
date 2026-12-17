"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "surface";

/**
 * A card with a soft wavy pattern that shifts with the pointer.
 *
 * `brand` fills the card with the primary green and re-themes everything inside
 * it (see `.on-brand`); `surface` keeps the normal card colour with faint green
 * waves. Layers move at different depths and in opposite directions, and a glow
 * follows the cursor. On touch screens and with reduced motion the pattern
 * stays still.
 */
export function WaveCard({
  tone = "surface",
  as: Tag = "div",
  interactive = true,
  pattern = true,
  className,
  children,
  ...rest
}: {
  tone?: Tone;
  as?: "div" | "section" | "article";
  interactive?: boolean;
  /** False for a flat card in the same colours, with no waves or pointer motion. */
  pattern?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">) {
  const ref = useRef<HTMLElement | null>(null);
  const frame = useRef(0);
  const brand = tone === "brand";

  const setVars = (vars: Record<string, string>) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setVars({
      "--wx": (x * 2 - 1).toFixed(3),
      "--wy": (y * 2 - 1).toFixed(3),
      "--gx": `${(x * 100).toFixed(1)}%`,
      "--gy": `${(y * 100).toFixed(1)}%`,
    });
    if (e.currentTarget.dataset.active !== "true") e.currentTarget.dataset.active = "true";
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.dataset.active = "false";
    setVars({ "--wx": "0", "--wy": "0" });
  };

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(
        "wave-card relative isolate overflow-hidden rounded-panel",
        brand ? "on-brand" : "bg-surface text-fg",
        className,
      )}
      onPointerMove={interactive && pattern ? onPointerMove : undefined}
      onPointerLeave={interactive && pattern ? onPointerLeave : undefined}
      {...rest}
    >
      {pattern && (
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Far: fine drifting lines, following the pointer. */}
        <span
          className="wave-layer wave-lines"
          style={{ "--depth": "12px", "--tilt": "1.2deg", opacity: brand ? 0.9 : 1 } as React.CSSProperties}
        />
        {/* Near: broad swells, moving against the pointer for depth. */}
        <span
          className="wave-layer wave-swell"
          style={{ "--depth": "-20px", "--tilt": "-1.5deg", opacity: brand ? 0.55 : 0.7 } as React.CSSProperties}
        />
        <span className="wave-glow" />
      </span>
      )}

      {children}
    </Tag>
  );
}
