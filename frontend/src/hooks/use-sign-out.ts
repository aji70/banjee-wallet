"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth";

/** Revokes the server session (best effort), then clears local state and cached data. */
export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(
    // Always /login: the app layout also redirects there once the session clears,
    // so any other target races with it.
    async (redirectTo = "/login") => {
      const { accessToken, clearSession } = useAuthStore.getState();
      if (accessToken) {
        await api.logout(accessToken).catch(() => undefined);
      }
      clearSession();
      queryClient.clear();
      router.replace(redirectTo);
    },
    [queryClient, router],
  );
}
