"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const admins = [
  { name: "Ops Admin", email: "banjeetechnologies@gmail.com", role: "Super Admin" },
  { name: "Support Lead", email: "banjeetechnologies@gmail.com", role: "Support" },
  { name: "Finance", email: "banjeetechnologies@gmail.com", role: "Finance" },
];

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-white/50">Team, config, audit</p>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
        <h2 className="mb-3 font-semibold text-white">Environment (masked)</h2>
        <dl className="space-y-2 text-sm text-white/70">
          {[
            ["API URL", process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"],
            ["Tenant slug", process.env.NEXT_PUBLIC_TENANT_SLUG ?? "banjee"],
            ["Mocks", "disabled (live API only)"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-white/5 pb-2">
              <dt className="text-white/40">{k}</dt>
              <dd className="font-mono">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-white">Admin users</h2>
          <Button size="sm" variant="secondary" onClick={() => toast.info("Invite admin")}>Add</Button>
        </div>
        <ul className="space-y-2">
          {admins.map((a) => (
            <li key={a.email} className="flex items-center justify-between text-sm text-white/80">
              <span>{a.name} · {a.email}</span>
              <span className="text-white/40">{a.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
