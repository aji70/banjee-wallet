"use client";

import { useEffect, useRef, useState } from "react";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

/** Every new PIN is exactly this long. */
export const PIN_LENGTH = 4;
/** Shortest PIN accepted when entering an existing one. */
export const PIN_MIN = PIN_LENGTH;
/** Older accounts may still have a 5–6 digit PIN, so entry accepts up to this many. */
export const PIN_MAX = 6;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/**
 * PIN entry: dots plus a 0–9 keypad with delete.
 *
 * Controlled. Works with taps, a hardware keyboard (digits, Backspace, Enter) and
 * screen readers. `length` fixes the PIN size — pass `PIN_LENGTH` when choosing
 * a new PIN — and fires `onComplete` as soon as it is reached. Without it the pad
 * is for entering an existing PIN: it shows four dots, still takes the 5–6
 * digits of an older PIN, and completes at 6 or on Enter.
 */
export function PinPad({
  value,
  onChange,
  onComplete,
  length,
  error,
  disabled,
  captureKeyboard = true,
  label = "PIN",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  /** Called with the full PIN when the fixed length (or 6 digits) is reached, or on Enter. */
  onComplete?: (value: string) => void;
  length?: number;
  /** Shakes the dots and shows the message. Change the string to re-trigger. */
  error?: string | null;
  disabled?: boolean;
  /** Listen for digits on the whole window. Turn off when another field has focus. */
  captureKeyboard?: boolean;
  label?: string;
  className?: string;
}) {
  const max = length ?? PIN_MAX;
  const min = length ?? PIN_MIN;
  // Re-mounting the dots with a new key replays the shake for each new error.
  const [shake, setShake] = useState({ error, key: 0 });
  if (shake.error !== error) setShake({ error, key: error ? shake.key + 1 : shake.key });
  const shakeKey = shake.key;
  const latest = useRef({ value, onChange, onComplete, disabled, max, min });

  useEffect(() => {
    latest.current = { value, onChange, onComplete, disabled, max, min };
  });

  const press = (key: string) => {
    const s = latest.current;
    if (s.disabled) return;
    if (key === "del") {
      s.onChange(s.value.slice(0, -1));
      return;
    }
    if (key === "enter") {
      if (s.value.length >= s.min) s.onComplete?.(s.value);
      return;
    }
    if (!/^\d$/.test(key) || s.value.length >= s.max) return;
    const next = s.value + key;
    s.onChange(next);
    if (next.length === s.max) s.onComplete?.(next);
  };

  // `press` reads through a ref, so the listener never goes stale.
  useEffect(() => {
    if (!captureKeyboard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        press(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        press("del");
      } else if (e.key === "Enter" && target?.tagName !== "BUTTON") {
        e.preventDefault();
        press("enter");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [captureKeyboard]);

  return (
    <div className={cn("select-none", className)}>
      <div
        key={shakeKey}
        role="img"
        aria-label={`${label}: ${value.length} of ${length ?? PIN_LENGTH} digits entered`}
        className={cn("flex justify-center gap-3.5 py-2", shakeKey > 0 && error && "animate-shake")}
      >
        {/* Four dots; an older, longer PIN adds dots as it's typed. */}
        {Array.from({ length: length ?? Math.max(PIN_LENGTH, value.length) }).map((_, i) => {
          const filled = i < value.length;
          return (
            <span
              key={i}
              className={cn(
                "size-3.5 rounded-full border-2 transition-all duration-150",
                filled
                  ? error
                    ? "scale-110 border-danger bg-danger"
                    : "scale-110 border-fg bg-fg"
                  : error
                    ? "border-danger/60 bg-transparent"
                    : "border-border-strong bg-transparent",
              )}
            />
          );
        })}
      </div>

      <p
        role={error ? "alert" : undefined}
        aria-live="polite"
        className={cn("mt-1 min-h-5 text-center text-small", error ? "text-danger" : "text-transparent")}
      >
        {error || " "}
      </p>

      <div className="mx-auto mt-3 grid max-w-[17.5rem] grid-cols-3 gap-x-5 gap-y-2.5">
        {KEYS.map((key, i) =>
          key === "" ? (
            <span key={i} aria-hidden />
          ) : (
            <button
              key={key}
              type="button"
              disabled={disabled || (key === "del" && !value)}
              onClick={() => press(key)}
              aria-label={key === "del" ? "Delete last digit" : key}
              className={cn(
                "mx-auto flex size-[4.25rem] items-center justify-center rounded-full text-[1.625rem] font-medium tabular-nums text-fg transition-[background-color,transform] duration-100",
                "active:scale-95 disabled:pointer-events-none disabled:opacity-40",
                key === "del"
                  ? "text-fg-muted hover:bg-surface-2 active:bg-surface-3"
                  : "bg-surface-2 hover:bg-surface-3 active:bg-surface-3",
              )}
            >
              {key === "del" ? <Delete className="size-6" aria-hidden /> : key}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
