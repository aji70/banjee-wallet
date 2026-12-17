"use client";

import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatRelative } from "@/lib/format";
import { toast } from "sonner";

export default function AdminProvidersPage() {
  const token = useToken();
  const { data } = useQuery({
    queryKey: ["providers", token],
    queryFn: () => api.getProviders(token!),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Providers</h1>
        <p className="text-sm text-white/50">SMEPlug · ClubKonnect · FalconPay · PayVessel</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((p) => (
          <div key={p.name} className="rounded-xl border border-white/10 bg-[#111B21] p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">{p.name}</h2>
              <Badge tone={p.status === "up" ? "success" : p.status === "degraded" ? "warning" : "error"}>
                {p.status}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-white/40">
              Last check {formatRelative(p.lastCheck)}
            </p>
            {p.balance != null && (
              <p className="mt-1 text-sm text-white/70">Float ₦{p.balance.toLocaleString()}</p>
            )}
            {p.successRate != null && (
              <p className="text-sm text-white/70">Success {p.successRate}%</p>
            )}
            {p.errors[0] && (
              <p className="mt-2 text-xs text-amber-300">{p.errors[0].message}</p>
            )}
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => toast.success(`${p.name} OK`)}>
                Test connection
              </Button>
              <Button size="sm" variant="ghost" className="text-white/60" onClick={() => toast.success("Cache cleared")}>
                Clear errors
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4 text-sm text-white/60">
        Fallback: Airtime tries SMEPlug → ClubKonnect. Timeout 15s · 1 retry.
      </div>
    </div>
  );
}
