"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatNgn, formatUsdc, formatRelative } from "@/lib/format";
import { toast } from "sonner";

export default function AdminTransactionsPage() {
  const token = useToken();
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [network, setNetwork] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const { data, isFetching, dataUpdatedAt, refetch, isError, error } = useQuery({
    queryKey: ["admin-txs", token],
    queryFn: () => api.getAdminTransactions(token!),
    enabled: Boolean(token),
    refetchInterval: 15_000,
  });

  const filtered = useMemo(() => {
    return (data ?? []).filter((tx) => {
      if (type !== "all" && tx.type !== type) return false;
      if (status !== "all" && tx.status !== status) return false;
      if (network !== "all" && tx.network !== network) return false;
      if (from && new Date(tx.createdAt) < new Date(from)) return false;
      if (to && new Date(tx.createdAt) > new Date(to + "T23:59:59")) return false;
      if (q && !JSON.stringify(tx).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [data, type, status, network, from, to, q]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Transactions</h1>
          <p className="text-sm text-white/50">
            Audit trail · {filtered.length} rows
            {dataUpdatedAt
              ? ` · updated ${formatRelative(new Date(dataUpdatedAt).toISOString())}`
              : ""}
          </p>
          {isError ? (
            <p className="mt-1 text-sm text-red-400">
              {error instanceof Error ? error.message : "Failed to load transactions"}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? "Refreshing…" : "Refresh"}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => toast.success("Exported CSV")}>
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          className="max-w-xs border-white/10 bg-[#111B21] text-white"
          placeholder="Search user / id / counterparty"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="h-11 rounded-lg border border-white/10 bg-[#111B21] px-3 text-sm text-white"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All types</option>
          {["buy","sell","send","bank_send","airtime","data","electricity","cable","betting","deposit","refund"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          className="h-11 rounded-lg border border-white/10 bg-[#111B21] px-3 text-sm text-white"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          {["success","failed","pending","processing","reversed"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          className="h-11 rounded-lg border border-white/10 bg-[#111B21] px-3 text-sm text-white"
          value={network}
          onChange={(e) => setNetwork(e.target.value)}
        >
          <option value="all">All Networks</option>
          <option value="stellar">Stellar</option>
          <option value="celo">Celo</option>
        </select>
        <Input
          type="date"
          className="max-w-[150px] border-white/10 bg-[#111B21] text-white"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <Input
          type="date"
          className="max-w-[150px] border-white/10 bg-[#111B21] text-white"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111B21]">
        <table className="w-full min-w-[800px] text-left text-sm text-white/80">
          <thead className="sticky top-0 bg-[#111B21] text-xs text-white/40">
            <tr>
              {["Time","Type","Counterparty","Amount","Status","Network","Provider","Actions"].map((h) => (
                <th key={h} className="px-3 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => (
              <tr key={tx.id} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-3 py-2.5 whitespace-nowrap">{formatRelative(tx.createdAt)}</td>
                <td className="px-3 py-2.5 capitalize">{tx.type.replace("_"," ")}</td>
                <td className="px-3 py-2.5">{tx.counterparty ?? "—"}</td>
                <td className="px-3 py-2.5">
                  {tx.amountUsdc != null ? formatUsdc(tx.amountUsdc) : formatNgn(tx.amountNgn ?? 0)}
                </td>
                <td className="px-3 py-2.5">
                  <Badge tone={tx.status === "success" ? "success" : tx.status === "failed" ? "error" : "warning"}>
                    {tx.status}
                  </Badge>
                </td>
                <td className="px-3 py-2.5 capitalize">{tx.network ?? "—"}</td>
                <td className="px-3 py-2.5">{tx.provider ?? "—"}</td>
                <td className="px-3 py-2.5">
                  <Button variant="ghost" size="sm" className="text-[#25D366]" onClick={() => toast.info(tx.id)}>
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
