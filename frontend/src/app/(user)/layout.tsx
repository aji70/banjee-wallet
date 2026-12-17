"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UserShell } from "@/components/user/user-shell";
import { AppProviders } from "@/components/shared/app-providers";
import { BrandMark } from "@/components/shared/brand-mark";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/store/auth";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const [ready, setReady] = useState(false);
  /** Token already checked (or being checked) with the server; avoids repeat checks on store updates. */
  const verifiedToken = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const toLogin = () => router.replace("/login");

    const finish = async () => {
      const s = useAuthStore.getState();
      if (!s.accessToken || !s.user) {
        toLogin();
        return;
      }
      if (verifiedToken.current === s.accessToken) {
        if (!cancelled) setReady(true);
        return;
      }
      // Admins may use the customer portal (same WhatsApp identity). The ops
      // console is only at /admin/* — do not bounce them away from here.
      if (!navigator.onLine) {
        // Let an installed app open offline; queries resume on reconnect.
        if (!cancelled) setReady(true);
        return;
      }
      verifiedToken.current = s.accessToken;
      try {
        const { api } = await import("@/lib/api-client");
        await api.me(s.accessToken);
      } catch {
        // apiFetch attempts a refresh; if that cleared the session, go to login.
        const after = useAuthStore.getState();
        if (!after.accessToken || !after.user) {
          verifiedToken.current = null;
          toLogin();
          return;
        }
        verifiedToken.current = after.accessToken;
      }
      if (!cancelled) setReady(true);
    };

    const persist = useAuthStore.persist;
    let unsub: (() => void) | undefined;
    if (persist?.hasHydrated?.()) {
      void finish();
    } else if (persist?.onFinishHydration) {
      unsub = persist.onFinishHydration(() => void finish());
    } else {
      void finish();
    }
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [router, token, user]);

  return (
    <AppProviders>
      {ready ? (
        <UserShell>{children}</UserShell>
      ) : (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-bg">
          <BrandMark className="size-11 rounded-xl text-title" />
          <Spinner className="text-fg-muted" label="Opening your wallet" />
        </div>
      )}
    </AppProviders>
  );
}
