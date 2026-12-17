"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { AppProviders } from "@/components/shared/app-providers";
import { useAuthStore } from "@/store/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const finish = () => {
      const s = useAuthStore.getState();
      if (!s.accessToken || !s.user) {
        router.replace("/admin/login");
        return;
      }
      if (s.user.type !== "ADMIN") {
        router.replace("/dashboard");
        return;
      }
      setReady(true);
    };

    const persist = useAuthStore.persist;
    if (persist?.hasHydrated?.()) {
      finish();
      return;
    }
    const unsub = persist?.onFinishHydration?.(finish);
    if (!persist?.onFinishHydration) finish();
    return () => {
      unsub?.();
    };
  }, [router]);

  return (
    <AppProviders>
      {ready ? (
        <AdminShell>{children}</AdminShell>
      ) : (
        <div className="flex min-h-screen items-center justify-center bg-[#0B141A] text-sm text-white/50">
          Loading…
        </div>
      )}
    </AppProviders>
  );
}
