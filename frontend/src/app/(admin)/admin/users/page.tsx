"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useToken } from "@/hooks/use-api";
import { formatRelative } from "@/lib/format";

export default function AdminUsersPage() {
  const token = useToken();
  const [q, setQ] = useState("");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-customers", token, q],
    queryFn: () => api.getAdminCustomers(token!, { search: q || undefined }),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Users</h1>
        <p className="text-sm text-white/50">
          Customers · open a row for full ledger & statements
        </p>
      </div>
      <Input
        className="max-w-sm border-white/10 bg-[#111B21] text-white"
        placeholder="Search email, phone, name"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {isError && (
        <p className="text-sm text-red-400">
          {error instanceof Error ? error.message : "Failed to load customers"}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111B21]">
        <table className="w-full text-left text-sm text-white/80">
          <thead className="text-xs text-white/40">
            <tr>
              {["Name", "Username", "Phone", "Status", "Created", "Actions"].map(
                (h) => (
                  <th key={h} className="px-4 py-3">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-white/40">
                  Loading…
                </td>
              </tr>
            )}
            {(data?.items ?? []).map((u) => (
              <tr key={u.id} className="border-t border-white/5">
                <td className="px-4 py-3 font-medium">{u.fullName ?? "—"}</td>
                <td className="px-4 py-3">
                  {u.username ? `@${u.username}` : "—"}
                </td>
                <td className="px-4 py-3">{u.phoneE164 ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge tone={u.status === "ACTIVE" ? "success" : "error"}>
                    {u.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">{formatRelative(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/users/${u.id}`}>
                    <Button size="sm" variant="ghost" className="text-[#25D366]">
                      View ledger
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
            {!isLoading && !(data?.items?.length) && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-white/40">
                  No customers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
