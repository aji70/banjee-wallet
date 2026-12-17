"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types";
import { AUTH_STORAGE_KEY, PREFS_STORAGE_KEY } from "@/lib/constants";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (payload: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }) => void;
  setAccessToken: (token: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  updateUser: (patch: Partial<AuthUser>) => void;
  clearSession: () => void;
  isAdmin: () => boolean;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: ({ user, accessToken, refreshToken }) =>
        set({ user, accessToken, refreshToken }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      updateUser: (patch) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...patch } });
      },
      clearSession: () =>
        set({ user: null, accessToken: null, refreshToken: null }),
      isAdmin: () => get().user?.type === "ADMIN",
      isAuthenticated: () => Boolean(get().accessToken && get().user),
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: (s) => ({
        user: s.user,
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
      }),
    },
  ),
);

interface UiState {
  pinModalOpen: boolean;
  pinResolve: ((pin: string) => void) | null;
  pinReject: (() => void) | null;
  requestPin: () => Promise<string>;
  submitPin: (pin: string) => void;
  cancelPin: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  pinModalOpen: false,
  pinResolve: null,
  pinReject: null,
  requestPin: () =>
    new Promise<string>((resolve, reject) => {
      set({
        pinModalOpen: true,
        pinResolve: resolve,
        pinReject: () => reject(new Error("cancelled")),
      });
    }),
  submitPin: (pin) => {
    const { pinResolve } = get();
    pinResolve?.(pin);
    set({ pinModalOpen: false, pinResolve: null, pinReject: null });
  },
  cancelPin: () => {
    const { pinReject } = get();
    pinReject?.();
    set({ pinModalOpen: false, pinResolve: null, pinReject: null });
  },
}));

interface PrefsState {
  hideBalances: boolean;
  toggleHideBalances: () => void;
}

/** Per-device display preferences. */
export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      hideBalances: false,
      toggleHideBalances: () => set((s) => ({ hideBalances: !s.hideBalances })),
    }),
    { name: PREFS_STORAGE_KEY },
  ),
);
