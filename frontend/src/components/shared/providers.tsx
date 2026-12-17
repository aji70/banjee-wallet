"use client";

import { ServiceWorkerRegistrar } from "@/components/shared/service-worker";
import { ThemeProvider } from "@/components/shared/theme-provider";
// Side effect: starts listening for the browser's install prompt as early as possible.
import "@/lib/install";

/**
 * Root providers for every page: theme and offline support only. Public pages
 * (homepage, legal, sign-in) stay light — the app runtime in `app-providers.tsx`
 * is mounted by the signed-in and admin layouts. Keep it in its own file: a
 * client module is bundled whole, so sharing a file would ship it everywhere.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <ServiceWorkerRegistrar />
    </ThemeProvider>
  );
}
