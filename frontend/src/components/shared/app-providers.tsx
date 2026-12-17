"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { PinModal } from "@/components/shared/pin-modal";
import { useTheme } from "@/components/shared/theme-provider";
import { ApiError } from "@/lib/api-client";

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="top-center"
      offset={{ top: "max(12px, env(safe-area-inset-top))" }}
      mobileOffset={{ top: "max(12px, env(safe-area-inset-top))" }}
      toastOptions={{
        classNames: {
          toast: "!rounded-panel !border-0 !bg-fg !text-bg !shadow-lg !font-sans !text-small",
          description: "!text-bg/75",
          actionButton: "!bg-bg !text-fg !font-medium",
        },
      }}
    />
  );
}

/** Data fetching, PIN confirmation and toasts — for the signed-in app and admin console. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Don't hammer the API for errors that won't fix themselves.
            retry: (count, err) =>
              count < 2 && !(err instanceof ApiError && err.status >= 400 && err.status < 500),
            refetchOnWindowFocus: true,
            refetchOnReconnect: true,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      <PinModal />
      <ThemedToaster />
    </QueryClientProvider>
  );
}
