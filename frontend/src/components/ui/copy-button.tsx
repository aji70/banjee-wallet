"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older WebViews: fall back to a temporary selection.
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyButton({
  value,
  label = "Copy",
  copiedMessage = "Copied",
  iconOnly,
  className,
  variant = "secondary",
  size = "sm",
}: {
  value: string;
  /** Visible label, and the accessible name when `iconOnly`. */
  label?: string;
  copiedMessage?: string;
  iconOnly?: boolean;
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const onCopy = async () => {
    const ok = await writeClipboard(value);
    if (ok) {
      setCopied(true);
      toast.success(copiedMessage);
    } else {
      toast.error("Couldn't copy. Press and hold to copy it manually.");
    }
  };

  const Icon = copied ? Check : Copy;

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? copiedMessage : label}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg",
          copied && "text-success hover:text-success",
          className,
        )}
      >
        <Icon className="size-[18px]" aria-hidden />
      </button>
    );
  }

  return (
    <Button variant={variant} size={size} onClick={onCopy} className={className}>
      <Icon aria-hidden />
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </Button>
  );
}
