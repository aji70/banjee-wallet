"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth";

export function useToken() {
  return useAuthStore((s) => s.accessToken);
}

export function useWallets() {
  const token = useToken();
  return useQuery({
    queryKey: ["wallets", token],
    queryFn: () => api.getCryptoWallets(token!),
    enabled: Boolean(token),
  });
}

export function useNgnBalance() {
  const token = useToken();
  return useQuery({
    queryKey: ["ngn-balance", token],
    queryFn: () => api.getNgnBalance(token!),
    enabled: Boolean(token),
  });
}

export function useTransactions(limit = 50) {
  const token = useToken();
  return useQuery({
    queryKey: ["transactions", token, limit],
    queryFn: () => api.getTransactions(token!, { limit }),
    enabled: Boolean(token),
  });
}

export function useRates() {
  const token = useToken();
  return useQuery({
    queryKey: ["rates"],
    queryFn: () => api.getRates(token ?? undefined),
    refetchInterval: 60_000,
    retry: false,
  });
}

export function useAdminRates() {
  const token = useToken();
  return useQuery({
    queryKey: ["admin-rates", token],
    queryFn: () => api.getAdminRates(token!),
    enabled: Boolean(token),
    refetchInterval: 30_000,
  });
}

export function useContacts() {
  const token = useToken();
  return useQuery({
    queryKey: ["contacts", token],
    queryFn: () => api.getContacts(token!),
    enabled: Boolean(token),
  });
}

export function useAdminMetrics() {
  const token = useToken();
  return useQuery({
    queryKey: ["admin-metrics", token],
    queryFn: () => api.getAdminMetrics(token!),
    enabled: Boolean(token),
    refetchInterval: 15_000,
  });
}

export function useAdminTransactions(limit = 50) {
  const token = useToken();
  return useQuery({
    queryKey: ["admin-transactions", token, limit],
    queryFn: async () => {
      const items = await api.getAdminTransactions(token!);
      return { items: items.slice(0, limit), total: items.length };
    },
    enabled: Boolean(token),
    refetchInterval: 15_000,
  });
}

export function usePayoutAccounts() {
  const token = useToken();
  return useQuery({
    queryKey: ["payout-accounts", token],
    queryFn: () => api.getPayoutAccounts(token!),
    enabled: Boolean(token),
  });
}

export function useFundingAccount() {
  const token = useToken();
  return useQuery({
    queryKey: ["funding-account", token],
    queryFn: () => api.getFundingAccount(token!),
    enabled: Boolean(token),
    staleTime: 5 * 60_000,
  });
}

export function useBanks() {
  const token = useToken();
  return useQuery({
    queryKey: ["banks", token],
    queryFn: () => api.getBanks(token!),
    enabled: Boolean(token),
    staleTime: 60 * 60_000,
  });
}

/** Full profile (photo, KYC tier). Keeps the signed-in user in the auth store current. */
export function useProfile() {
  const token = useToken();
  const updateUser = useAuthStore((s) => s.updateUser);
  const query = useQuery({
    queryKey: ["profile", token],
    queryFn: () => api.getProfile(token!),
    enabled: Boolean(token),
    staleTime: 60_000,
  });

  const profile = query.data;
  useEffect(() => {
    if (!profile) return;
    updateUser({
      fullName: profile.fullName,
      username: profile.username,
      email: profile.email,
      avatarUrl: profile.avatarUrl,
      kycTier: profile.kycTier,
    });
  }, [profile, updateUser]);

  return query;
}

export function useKyc() {
  const token = useToken();
  return useQuery({
    queryKey: ["kyc", token],
    queryFn: () => api.getKyc(token!),
    enabled: Boolean(token),
  });
}

export function useRewards() {
  const token = useToken();
  return useQuery({
    queryKey: ["rewards", token],
    queryFn: () => api.getRewards(token!),
    enabled: Boolean(token),
    staleTime: 30_000,
  });
}

export function useRewardHistory(limit = 50) {
  const token = useToken();
  return useQuery({
    queryKey: ["reward-history", token, limit],
    queryFn: () => api.getRewardHistory(token!, limit),
    enabled: Boolean(token),
  });
}

export function useReferrals() {
  const token = useToken();
  return useQuery({
    queryKey: ["referrals", token],
    queryFn: () => api.getReferrals(token!),
    enabled: Boolean(token),
  });
}
