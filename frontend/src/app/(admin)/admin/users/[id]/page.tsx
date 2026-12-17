"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TransactionFeed } from "@/components/user/transaction-feed";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatNgn, formatUsdc } from "@/lib/format";

export default function AdminUserDetailPage() {
  const params = useParams();
  const userId = String(params.id ?? "");
  const token = useToken();
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [network, setNetwork] = useState("all");
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-ledger", token, userId],
    queryFn: () => api.getAdminCustomerLedger(token!, userId),
    enabled: Boolean(token && userId),
  });

  const filtered = useMemo(() => {
    return (data?.items ?? []).filter((tx) => {
      if (type !== "all" && tx.type !== type) return false;
      if (status !== "all" && tx.status !== status) return false;
      if (network !== "all" && tx.network !== network) return false;
      const t = new Date(tx.createdAt).getTime();
      if (from && t < new Date(from).getTime()) return false;
      if (to && t > new Date(to + "T23:59:59").getTime()) return false;
      return true;
    });
  }, [data, type, status, network, from, to]);

  const download = async (format: "csv" | "pdf") => {
    if (!token) return;
    setBusy(true);
    try {
      const blob = await api.downloadAdminStatement(token, userId, {
        from,
        to,
        format,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `banjee-${userId.slice(0, 8)}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Statement ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally {
      setBusy(false);
    }
  };

  const recon = data?.reconciliation;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/users" className="text-xs text-[#25D366]">
            ← Users
          </Link>
          <h1 className="text-xl font-bold text-white">Customer ledger</h1>
          <p className="font-mono text-xs text-white/40">{userId}</p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            loading={busy}
            onClick={() => void download("csv")}
          >
            Export CSV
          </Button>
          <Button size="sm" loading={busy} onClick={() => void download("pdf")}>
            Export PDF
          </Button>
        </div>
      </div>

      {recon && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="border-white/10 bg-[#111B21] text-white">
            <p className="text-xs text-white/50">Stellar USDC (on-chain)</p>
            <p className="mt-1 text-lg font-bold">
              {formatUsdc(recon.onchain.stellarUsdc)}
            </p>
          </Card>
          <Card className="border-white/10 bg-[#111B21] text-white">
            <p className="text-xs text-white/50">Celo digital dollars</p>
            <p className="mt-1 text-lg font-bold">
              {formatUsdc(recon.onchain.celoTotal)}
            </p>
          </Card>
          <Card className="border-white/10 bg-[#111B21] text-white">
            <p className="text-xs text-white/50">NGN ledger available</p>
            <p className="mt-1 text-lg font-bold">
              {formatNgn(recon.ledgerNgn.available)}
            </p>
          </Card>
        </div>
      )}
      {recon?.flags?.length ? (
        <div className="flex flex-wrap gap-2">
          {recon.flags.map((f) => (
            <Badge key={f} tone="warning">
              {f}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Input
          type="date"
          className="max-w-[160px] border-white/10 bg-[#111B21] text-white"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <Input
          type="date"
          className="max-w-[160px] border-white/10 bg-[#111B21] text-white"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <select
          className="h-11 rounded-lg border border-white/10 bg-[#111B21] px-3 text-sm text-white"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All types</option>
          {["buy", "sell", "send", "bank_send", "airtime", "data", "deposit", "refund"].map(
            (t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ),
          )}
        </select>
        <select
          className="h-11 rounded-lg border border-white/10 bg-[#111B21] px-3 text-sm text-white"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          {["success", "failed", "pending", "processing", "reversed"].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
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
      </div>

      {isLoading && <p className="text-sm text-white/40">Loading ledger…</p>}
      {isError && (
        <p className="text-sm text-red-400">
          {error instanceof Error ? error.message : "Failed to load ledger"}
        </p>
      )}
      {!isLoading && !isError && (
        <TransactionFeed items={filtered} emptyHint="No ledger rows in this range." />
      )}
    </div>
  );
}
