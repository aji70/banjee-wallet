"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const cohort = [
  { m: "Jan", retain: 80 },
  { m: "Feb", retain: 72 },
  { m: "Mar", retain: 68 },
  { m: "Apr", retain: 65 },
  { m: "May", retain: 63 },
  { m: "Jun", retain: 61 },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Analytics</h1>
          <p className="text-sm text-white/50">Cohorts, compliance, custom reports</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => toast.success("Report downloaded")}>
          Download compliance CSV
        </Button>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
        <h2 className="mb-3 text-sm font-semibold text-white">Retention cohort</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cohort}>
              <XAxis dataKey="m" stroke="#666" />
              <YAxis stroke="#666" width={40} />
              <Tooltip contentStyle={{ background: "#111B21", border: "1px solid #333" }} />
              <Area type="monotone" dataKey="retain" stroke="#25D366" fill="#25D36633" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Top region", "Lagos"],
          ["LTV (avg)", "₦48,200"],
          ["30d active", "624"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-[#111B21] p-4">
            <p className="text-xs text-white/40">{k}</p>
            <p className="mt-1 text-xl font-bold text-white">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
