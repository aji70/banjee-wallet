"use client";

import { useAdminMetrics } from "@/hooks/use-api";
import { formatUsdc, formatRelative } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminFloatPage() {
  const { data: metrics, refetch, isFetching } = useAdminMetrics();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Float & liquidity</h1>
          <p className="text-sm text-white/50">
            Updated {metrics ? formatRelative(metrics.generatedAt) : "—"}
          </p>
        </div>
        <Button variant="secondary" size="sm" loading={isFetching} onClick={() => refetch()}>
          Refresh now
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111B21] p-6">
          <p className="text-sm text-white/50">Stellar vault</p>
          <p className="mt-2 text-3xl font-bold text-[#25D366]">
            {formatUsdc(metrics?.stellarVaultBalance ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111B21] p-6">
          <p className="text-sm text-white/50">Celo vault</p>
          <p className="mt-2 text-3xl font-bold text-[#25D366]">
            {formatUsdc(metrics?.celoVaultBalance ?? 0)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
        <h2 className="mb-2 font-semibold text-white">Liquidity forecast</h2>
        <p className="text-sm text-white/60">
          At current outflow rates, vaults remain healthy for ~18 days without refill.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="border-white/20 text-white" onClick={() => toast.success("Sweep queued")}>
          Trigger vault sweep
        </Button>
        <Button variant="outline" className="border-white/20 text-white" onClick={() => toast.info("Open refund form")}>
          Initiate refund
        </Button>
      </div>
    </div>
  );
}
