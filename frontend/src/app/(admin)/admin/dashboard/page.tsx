"use client";

import { Badge } from "@/components/ui/card";
import { useAdminMetrics, useAdminTransactions } from "@/hooks/use-api";
import { formatNgn, formatUsdc, formatRelative } from "@/lib/format";

export default function AdminDashboardPage() {
  const { data: metrics, isLoading: metricsLoading, error: metricsError } =
    useAdminMetrics();
  const { data: txs, isLoading: txsLoading, error: txsError } =
    useAdminTransactions(15);

  const cards = [
    { label: "Customers", value: metrics?.totalUsers ?? "—" },
    { label: "Active customers", value: metrics?.activeUsers ?? "—" },
    { label: "Suspended", value: metrics?.suspendedUsers ?? "—" },
    {
      label: "Volume moved (24h)",
      value: metrics ? formatNgn(metrics.volumeNgn24h) : "—",
      hint: metrics
        ? `${formatUsdc(metrics.volumeUsdc24h)} · bank ${formatNgn(metrics.bankSendNgn24h)} · bills ${formatNgn(metrics.billsNgn24h)}`
        : undefined,
    },
    {
      label: "Volume moved (all time)",
      value: metrics ? formatNgn(metrics.volumeNgnAllTime) : "—",
      hint: metrics ? formatUsdc(metrics.volumeUsdcAllTime) : undefined,
    },
    {
      label: "Airtime (24h)",
      value: metrics ? formatNgn(metrics.airtimeNgn24h) : "—",
    },
    {
      label: "Bills payments (24h)",
      value: metrics ? formatNgn(metrics.billsNgn24h) : "—",
      hint: metrics ? `${metrics.billsCount24h} payments` : undefined,
    },
    {
      label: "Bank sends (24h)",
      value: metrics ? formatNgn(metrics.bankSendNgn24h) : "—",
      hint: metrics ? `${metrics.bankSendCount24h} payouts` : undefined,
    },
    {
      label: "NGN wallet float",
      value: metrics ? formatNgn(metrics.walletFloatNgn) : "—",
    },
    {
      label: "Active wallets",
      value: metrics?.avgTxSize ?? "—",
    },
    {
      label: "Failed webhooks (24h)",
      value: metrics?.failedTransactions ?? "—",
    },
    {
      label: "Inbound msgs (24h)",
      value: metrics?.inboundLast24h ?? "—",
    },
    {
      label: "Open conversations",
      value: metrics?.conversationsOpen ?? "—",
    },
    {
      label: "Team members",
      value: metrics?.membersTotal ?? "—",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Operations overview</h1>
        <p className="text-sm text-white/50">
          {metricsLoading
            ? "Loading live workspace counts…"
            : metricsError
              ? "Could not load dashboard — check admin membership / permissions"
              : `Generated ${metrics ? formatRelative(metrics.generatedAt) : "—"}`}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-white/10 bg-[#111B21] p-4"
          >
            <p className="text-xs text-white/50">{c.label}</p>
            <p className="mt-1 text-lg font-bold text-white">{c.value}</p>
            {"hint" in c && c.hint ? (
              <p className="mt-1 text-[11px] text-white/40">{c.hint}</p>
            ) : null}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] overflow-hidden">
        <div className="border-b border-white/10 px-4 py-3">
          <h2 className="text-sm font-semibold text-white">
            Recent customer activity
          </h2>
          <p className="text-xs text-white/40">
            Bank sends, airtime, bills &amp; ledger (live API)
          </p>
        </div>
        <div className="overflow-x-auto">
          {txsLoading && (
            <p className="px-4 py-6 text-sm text-white/50">Loading…</p>
          )}
          {txsError && (
            <p className="px-4 py-6 text-sm text-amber-300">
              Could not load activity. Open Users → pick a customer for their
              full ledger.
            </p>
          )}
          {!txsLoading && !txsError && (txs?.items.length ?? 0) === 0 && (
            <p className="px-4 py-6 text-sm text-white/50">
              No recent transactions yet.
            </p>
          )}
          {(txs?.items.length ?? 0) > 0 && (
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-white/40">
                <tr>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Counterparty</th>
                  <th className="px-4 py-2">Amount</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(txs?.items ?? []).map((tx) => (
                  <tr key={tx.id} className="border-t border-white/5 text-white/80">
                    <td className="px-4 py-2.5 capitalize">
                      {tx.type.replace("_", " ")}
                    </td>
                    <td className="px-4 py-2.5">{tx.counterparty ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      {tx.amountNgn != null
                        ? formatNgn(tx.amountNgn)
                        : tx.amountUsdc != null
                          ? formatUsdc(tx.amountUsdc)
                          : "—"}
                      {tx.amountNgn != null && tx.amountUsdc != null ? (
                        <span className="ml-1 text-xs text-white/40">
                          ({formatUsdc(tx.amountUsdc)})
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge
                        tone={
                          tx.status === "success"
                            ? "success"
                            : tx.status === "failed"
                              ? "error"
                              : "warning"
                        }
                      >
                        {tx.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
