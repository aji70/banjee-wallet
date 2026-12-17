"use client";

import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatRelative } from "@/lib/format";
import { toast } from "sonner";

export default function AdminDisputesPage() {
  const token = useToken();
  const { data } = useQuery({
    queryKey: ["disputes", token],
    queryFn: () => api.getDisputes(token!),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Disputes</h1>
        <p className="text-sm text-white/50">Support escalations</p>
      </div>
      <div className="space-y-3">
        {(data ?? []).map((t) => (
          <div key={t.id} className="rounded-xl border border-white/10 bg-[#111B21] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-white">{t.subject}</p>
                <p className="text-sm text-white/50">
                  {t.userName} · {t.category} · {formatRelative(t.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={t.priority === "high" ? "error" : "warning"}>{t.priority}</Badge>
                <Badge tone="info">{t.status}</Badge>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => toast.info("Reply composer")}>Reply</Button>
              <Button size="sm" variant="outline" className="border-white/20 text-white" onClick={() => toast.success("Refund queued")}>
                Auto-refund
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
