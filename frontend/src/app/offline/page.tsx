import type { Metadata } from "next";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "You're offline" };

/**
 * Served by the service worker when a page isn't cached and there's no
 * connection. Works without JavaScript: "Try again" is a plain link.
 */
export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-2 text-fg-muted">
        <WifiOff className="size-5" aria-hidden />
      </span>
      <h1 className="mt-4 text-title font-semibold text-fg">You&apos;re offline</h1>
      <p className="mt-1 max-w-xs text-body text-fg-muted">
        Check your internet connection. Your balances and activity will load when you&apos;re
        back online.
      </p>
      <a
        href="/dashboard"
        className="mt-6 inline-flex h-11 items-center rounded-control bg-primary px-5 text-body font-medium text-primary-fg hover:bg-primary-hover"
      >
        Try again
      </a>
    </main>
  );
}
