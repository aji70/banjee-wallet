"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatRelative } from "@/lib/format";
import type { KycQueueItem } from "@/types";

export default function AdminKycPage() {
  const token = useToken();
  const [selected, setSelected] = useState<KycQueueItem | null>(null);
  const { data, refetch } = useQuery({
    queryKey: ["kyc-queue", token],
    queryFn: () => api.getKycQueue(token!),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">KYC queue</h1>
        <p className="text-sm text-white/50">{data?.length ?? 0} pending</p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111B21]">
        <table className="w-full text-left text-sm text-white/80">
          <thead className="text-xs text-white/40">
            <tr>
              {["User","Phone","Tier","Status","Submitted",""].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((row) => (
              <tr key={row.userId} className="border-t border-white/5">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3">{row.phone ?? "—"}</td>
                <td className="px-4 py-3">L{row.tier}</td>
                <td className="px-4 py-3"><Badge tone="warning">{row.status}</Badge></td>
                <td className="px-4 py-3">{formatRelative(row.submittedAt)}</td>
                <td className="px-4 py-3">
                  <Button size="sm" variant="ghost" className="text-[#25D366]" onClick={() => setSelected(row)}>Review</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="KYC review">
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{selected.name} · {selected.email ?? selected.phone}</p>
            <p className="text-sm">Requested tier: Level {selected.tier}</p>
            <div className="flex h-32 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400">
              Document preview placeholder
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => { toast.success("Approved"); setSelected(null); refetch(); }}>Approve</Button>
              <Button variant="danger" className="flex-1" onClick={() => { toast.error("Rejected"); setSelected(null); }}>Reject</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
