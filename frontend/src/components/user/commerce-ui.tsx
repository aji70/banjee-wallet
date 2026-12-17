"use client";

import { useState } from "react";
import { Check, Search } from "lucide-react";
import { WaveCard } from "@/components/ui/wave-card";
import { cn } from "@/lib/utils";

/**
 * Building blocks shared by the Pay bills and Buy & sell screens: a hero
 * banner, form fields, brand-coloured choice tiles, a running total and a
 * ticket-style review.
 */

// ── Hero ─────────────────────────────────────────────────────────────────────

export function HeroBanner({
  eyebrow,
  title,
  description,
  art,
  stats,
  children,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Decorative illustration, top right. */
  art?: React.ReactNode;
  stats?: { label: string; value: React.ReactNode; icon?: React.ReactNode }[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <WaveCard tone="brand" className={cn("rounded-sheet p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="flex items-center gap-2 text-small font-medium text-fg-muted">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-0.5 text-title font-semibold text-fg">{title}</h1>
          {description && (
            <p className="mt-1 max-w-md text-small text-fg-muted">
              {description}
            </p>
          )}
        </div>
        {art && (
          <div aria-hidden className="shrink-0">
            {art}
          </div>
        )}
      </div>
      {stats && stats.length > 0 && (
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              {s.icon}
              <div className="leading-tight">
                <dt className="text-[0.6875rem] text-fg-muted">{s.label}</dt>
                <dd className="text-small font-semibold tabular-nums text-fg">
                  {s.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      )}
      {children}
    </WaveCard>
  );
}

/** Small pulsing dot for "live" data. */
export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex size-2", className)} aria-hidden>
      <span className="relative inline-flex size-2 rounded-full bg-current" />
    </span>
  );
}

// ── Fields ─────────────────────────────────────────────────────────────────────

/** A form field block: a plain label (optional), an optional action on the right, then the control. */
export function Field({
  label,
  action,
  children,
}: {
  label?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      {(label || action) && (
        <div className="mb-1.5 flex min-h-6 items-center justify-between gap-2">
          {label && <p className="text-small font-medium text-fg">{label}</p>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// ── Brand tiles ──────────────────────────────────────────────────────────────

export type BrandMark = { bg: string; fg: string; mono: string };

/** Round monogram in a brand's own colours. */
export function BrandMonogram({
  mark,
  size = 40,
  className,
}: {
  mark: BrandMark;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: mark.bg,
        color: mark.fg,
        fontSize: Math.round(size * (mark.mono.length > 2 ? 0.28 : 0.36)),
      }}
    >
      {mark.mono}
    </span>
  );
}

/** A radio tile with a brand monogram, lifted and ticked when selected. */
export function BrandTile({
  name,
  value,
  label,
  sublabel,
  mark,
  checked,
  onChange,
}: {
  name: string;
  value: string;
  label: string;
  sublabel?: string;
  mark: BrandMark;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer flex-col items-center gap-1.5 rounded-panel border bg-surface px-2 py-3 text-center transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
        checked
          ? "border-primary"
          : "border-transparent hover:border-border-strong",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <BrandMonogram mark={mark} size={32} />
      <span className="text-small font-medium text-fg">{label}</span>
      {sublabel && (
        <span className="-mt-1.5 text-micro text-fg-muted">{sublabel}</span>
      )}
      <span
        aria-hidden
        className={cn(
          "absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-fg",
          !checked && "hidden",
        )}
      >
        <Check className="size-2.5" strokeWidth={3} />
      </span>
    </label>
  );
}

export const MOBILE_NETWORK_MARKS: Record<string, BrandMark> = {
  mtn: { bg: "#FFCB05", fg: "#1a1a1a", mono: "MTN" },
  airtel: { bg: "#E40000", fg: "#ffffff", mono: "A" },
  glo: { bg: "#3FAE2A", fg: "#ffffff", mono: "G" },
  "9mobile": { bg: "#006B53", fg: "#C6D82E", mono: "9" },
};

export const TV_MARKS: Record<string, BrandMark> = {
  dstv: { bg: "#0A5DB6", fg: "#ffffff", mono: "DS" },
  gotv: { bg: "#6CC04A", fg: "#ffffff", mono: "GO" },
  startimes: { bg: "#F28C00", fg: "#ffffff", mono: "ST" },
  showmax: { bg: "#E1004B", fg: "#ffffff", mono: "SM" },
};

/** Monogram for a free-text provider name (discos, betting platforms). */
export function markFor(name: string): BrandMark {
  const palette = [
    "#0A7A4E",
    "#1F5EAD",
    "#7A3FD1",
    "#C2410C",
    "#0E7490",
    "#B42318",
    "#4D7C0F",
    "#9D174D",
  ];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const words = name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const mono = (
    words.length > 1
      ? words[0]![0]! + words[1]![0]!
      : (words[0] ?? "?").slice(0, 2)
  ).toUpperCase();
  return { bg: palette[h % palette.length]!, fg: "#ffffff", mono };
}

/**
 * Searchable grid of providers (discos, betting platforms) as monogram tiles.
 * The search box appears once the list is long enough to need it.
 */
export function ProviderGrid({
  name,
  label,
  items,
  value,
  onChange,
  error,
}: {
  name: string;
  label: string;
  items: { code: string; name: string; sublabel?: string }[];
  value: string;
  onChange: (code: string) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q
    ? items.filter((i) => i.name.toLowerCase().includes(q))
    : items;
  return (
    <div>
      {items.length > 8 && (
        <div className="relative mb-3">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}`}
            aria-label={`Search ${label.toLowerCase()}`}
            className="h-11 w-full rounded-full border border-border-strong bg-surface pl-10 pr-4 text-body text-fg placeholder:text-fg-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      )}
      <div
        role="radiogroup"
        aria-label={label}
        className="grid max-h-[22rem] grid-cols-2 gap-2 overflow-y-auto p-0.5 sm:grid-cols-3"
      >
        {shown.map((item) => {
          const checked = value === item.code;
          return (
            <label
              key={item.code}
              className={cn(
                "relative flex cursor-pointer items-center gap-2.5 rounded-panel border bg-surface p-2.5 transition-colors",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
                checked
                  ? "border-primary"
                  : "border-transparent hover:border-border-strong",
              )}
            >
              <input
                type="radio"
                name={name}
                value={item.code}
                checked={checked}
                onChange={() => onChange(item.code)}
                className="sr-only"
              />
              <BrandMonogram mark={markFor(item.name)} size={30} />
              <span className="min-w-0">
                <span className="line-clamp-2 text-small font-medium leading-tight text-fg">
                  {item.name}
                </span>
                {item.sublabel && (
                  <span className="mt-0.5 block truncate text-micro text-fg-muted">
                    {item.sublabel}
                  </span>
                )}
              </span>
            </label>
          );
        })}
        {!shown.length && (
          <p className="col-span-full rounded-panel bg-surface px-4 py-3 text-small text-fg-muted">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}
      </div>
      {error && <p className="mt-2 text-small text-danger">{error}</p>}
    </div>
  );
}

// ── Totals and review ─────────────────────────────────────────────────────────

/** Running total shown with the primary button. */
export function MobileTotal({
  label,
  total,
  note,
}: {
  label: string;
  total: React.ReactNode;
  note?: React.ReactNode;
}) {
  return (
    // Listed after the button: the footer stacks in reverse on phones (total above the
    // button) and in a row from `sm`, where `order-first` keeps the total on the left.
    <div className="flex items-center justify-between gap-3 rounded-control bg-surface px-4 py-2.5 sm:order-first sm:mr-auto">
      <div className="min-w-0">
        <p className="truncate text-micro text-fg-muted">{label}</p>
        {note && (
          <p className="truncate text-micro text-fg-muted tabular-nums">
            {note}
          </p>
        )}
      </div>
      <p className="text-heading font-semibold tabular-nums text-fg">{total}</p>
    </div>
  );
}

// ── Ticket review ────────────────────────────────────────────────────────────

/** Receipt-style review / outcome: brand header with the amount, then the details. */
export function Ticket({
  icon,
  label,
  amount,
  note,
  badge,
  items,
}: {
  icon: React.ReactNode;
  label: string;
  amount: string;
  note?: React.ReactNode;
  /** Optional status chip in the brand header (e.g. PAID / SENT). */
  badge?: { label: string; tone?: "success" | "warning" | "danger" };
  items: {
    label: string;
    value: React.ReactNode;
    mono?: boolean;
    emphasis?: boolean;
  }[];
}) {
  const badgeTone =
    badge?.tone === "danger"
      ? "bg-danger text-white"
      : badge?.tone === "warning"
        ? "bg-warning text-white"
        : "bg-white/20 text-white";
  return (
    <div className="mx-auto w-full max-w-md animate-pop-in">
      <WaveCard
        tone="brand"
        pattern={false}
        className="relative rounded-b-none rounded-t-sheet px-5 pb-5 pt-5 text-center"
      >
        {badge ? (
          <span
            className={cn(
              "absolute right-4 top-4 rounded-full px-2.5 py-0.5 text-micro font-semibold uppercase tracking-wide",
              badgeTone,
            )}
          >
            {badge.label}
          </span>
        ) : null}
        <div className="mx-auto flex size-12 items-center justify-center">
          {icon}
        </div>
        <p className="mt-3 text-small text-fg-muted">{label}</p>
        <p className="mt-0.5 text-display font-semibold tabular-nums text-fg">
          {amount}
        </p>
        {note && <p className="mt-0.5 text-small text-fg-muted">{note}</p>}
      </WaveCard>
      <div className="rounded-b-sheet bg-surface px-5 py-2">
        <dl>
          {items.map((item, i) => (
            <div
              key={item.label}
              className={cn(
                "flex items-start justify-between gap-4 py-2.5 text-small",
                i > 0 && "border-t border-border",
                item.emphasis && "border-border-strong",
              )}
            >
              <dt
                className={cn(
                  "shrink-0 text-fg-muted",
                  item.emphasis && "font-medium text-fg",
                )}
              >
                {item.label}
              </dt>
              <dd
                className={cn(
                  "min-w-0 text-right font-medium text-fg",
                  item.mono && "font-mono text-micro",
                  item.emphasis && "text-heading font-semibold tabular-nums",
                )}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
