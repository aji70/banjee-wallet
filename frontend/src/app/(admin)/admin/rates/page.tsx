"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminRates, useToken } from "@/hooks/use-api";
import { api, ApiError } from "@/lib/api-client";
import { formatNgn, formatRelative } from "@/lib/format";

export default function AdminRatesPage() {
  const token = useToken();
  const { data: rates, refetch, isLoading, isError, error } = useAdminRates();
  const [sell, setSell] = useState("");
  const [buy, setBuy] = useState("");
  const [maxOrder, setMaxOrder] = useState("");
  const [minBank, setMinBank] = useState("");
  const [maxBank, setMaxBank] = useState("");
  const [sellFee, setSellFee] = useState("");
  const [savingRates, setSavingRates] = useState(false);
  const [savingLimits, setSavingLimits] = useState(false);

  useEffect(() => {
    if (!rates) return;
    setSell(String(rates.sellRateNgn));
    setBuy(String(rates.buyRateNgn));
    setMaxOrder(String(rates.maxOrderUsdc ?? 1));
    setMinBank(String(rates.minBankSendNgn ?? 100));
    setMaxBank(String(rates.maxBankSendNgn ?? 500_000));
    setSellFee(String(rates.sellFeeNgn ?? 0));
  }, [rates]);

  const saveRates = async () => {
    if (!token) return;
    const sellRateNgn = Math.round(Number(sell));
    const buyRateNgn = Math.round(Number(buy));
    if (!Number.isFinite(sellRateNgn) || !Number.isFinite(buyRateNgn)) {
      toast.error("Enter valid buy and sell rates");
      return;
    }
    setSavingRates(true);
    try {
      await api.updateAdminRates(token, { sellRateNgn, buyRateNgn });
      toast.success("Rates saved — live on WhatsApp now");
      await refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save rates");
    } finally {
      setSavingRates(false);
    }
  };

  const saveLimits = async () => {
    if (!token) return;
    const maxOrderUsdc = Number(maxOrder);
    const minBankSendNgn = Math.round(Number(minBank));
    const maxBankSendNgn = Math.round(Number(maxBank));
    const sellFeeNgn = Math.round(Number(sellFee));
    if (
      !Number.isFinite(maxOrderUsdc) ||
      !Number.isFinite(minBankSendNgn) ||
      !Number.isFinite(maxBankSendNgn) ||
      !Number.isFinite(sellFeeNgn)
    ) {
      toast.error("Enter valid limits");
      return;
    }
    setSavingLimits(true);
    try {
      await api.updateAdminRates(token, {
        maxOrderUsdc,
        minBankSendNgn,
        maxBankSendNgn,
        sellFeeNgn,
      });
      toast.success("Limits saved");
      await refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save limits");
    } finally {
      setSavingLimits(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Rate management</h1>
        <p className="text-sm text-white/50">
          {isLoading
            ? "Loading…"
            : isError
              ? error instanceof Error
                ? error.message
                : "Failed to load rates"
              : `Live · ${rates ? formatRelative(rates.timestamp) : "—"} · source ${rates?.source ?? "—"}`}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
          <p className="text-xs text-white/50">Current sell (user gets ₦)</p>
          <p className="text-3xl font-bold text-[#25D366]">
            {formatNgn(rates?.sellRateNgn ?? 0)}
          </p>
          <p className="mt-1 text-xs text-white/40">per 1 USDC</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
          <p className="text-xs text-white/50">Current buy (user pays ₦)</p>
          <p className="text-3xl font-bold text-white">
            {formatNgn(rates?.buyRateNgn ?? 0)}
          </p>
          <p className="mt-1 text-xs text-white/40">per 1 USDC</p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-white/10 bg-[#111B21] p-4">
        <Input
          label="New sell rate (NGN/USDC)"
          type="number"
          inputMode="numeric"
          className="border-white/10 bg-[#0B141A] text-white"
          value={sell}
          onChange={(e) => setSell(e.target.value)}
        />
        <Input
          label="New buy rate (NGN/USDC)"
          type="number"
          inputMode="numeric"
          className="border-white/10 bg-[#0B141A] text-white"
          value={buy}
          onChange={(e) => setBuy(e.target.value)}
          hint="Buy must be ≥ sell (your spread)"
        />
        <Button onClick={saveRates} disabled={savingRates || !token}>
          {savingRates ? "Saving…" : "Save rates"}
        </Button>
      </div>

      <div className="space-y-4 rounded-xl border border-white/10 bg-[#111B21] p-4">
        <h2 className="font-semibold text-white">Order limits</h2>
        <Input
          label="Max order USDC"
          type="number"
          className="border-white/10 bg-[#0B141A] text-white"
          value={maxOrder}
          onChange={(e) => setMaxOrder(e.target.value)}
        />
        <Input
          label="Min bank send NGN"
          type="number"
          className="border-white/10 bg-[#0B141A] text-white"
          value={minBank}
          onChange={(e) => setMinBank(e.target.value)}
        />
        <Input
          label="Max bank send NGN"
          type="number"
          className="border-white/10 bg-[#0B141A] text-white"
          value={maxBank}
          onChange={(e) => setMaxBank(e.target.value)}
        />
        <Input
          label="Sell fee (NGN flat)"
          type="number"
          className="border-white/10 bg-[#0B141A] text-white"
          value={sellFee}
          onChange={(e) => setSellFee(e.target.value)}
        />
        <Button
          variant="secondary"
          onClick={saveLimits}
          disabled={savingLimits || !token}
        >
          {savingLimits ? "Saving…" : "Save limits"}
        </Button>
        <p className="text-xs text-white/40">Applied to new WhatsApp orders only</p>
      </div>
    </div>
  );
}
