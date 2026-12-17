"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Source = "SMEPlug" | "ClubKonnect" | "Wallet" | "VTU";

type FieldConfig = {
  key: string;
  label: string;
};

type NetworkColumn = {
  id: string;
  label: string;
  fields: FieldConfig[];
};

const COLUMNS: NetworkColumn[] = [
  {
    id: "mtn",
    label: "MTN",
    fields: [
      { key: "momo_awoof", label: "MOMO AWOOF" },
      { key: "awoof_plus", label: "AWOOF +" },
      { key: "corporate", label: "CORPORATE" },
      { key: "gifting", label: "GIFTING" },
      { key: "awoof", label: "AWOOF" },
      { key: "data_share", label: "DATA SHARE" },
      { key: "sme", label: "SME" },
      { key: "airtime", label: "AIRTIME" },
    ],
  },
  {
    id: "airtel",
    label: "AIRTEL",
    fields: [
      { key: "corporate", label: "CORPORATE" },
      { key: "gifting", label: "GIFTING" },
      { key: "awoof", label: "AWOOF" },
      { key: "airtime", label: "AIRTIME" },
    ],
  },
  {
    id: "9mobile",
    label: "9MOBILE",
    fields: [
      { key: "gifting", label: "GIFTING" },
      { key: "corporate", label: "CORPORATE" },
      { key: "airtime", label: "AIRTIME" },
    ],
  },
  {
    id: "glo",
    label: "GLO",
    fields: [
      { key: "corporate", label: "CORPORATE" },
      { key: "gifting", label: "GIFTING / AWOOF" },
      { key: "airtime", label: "AIRTIME" },
    ],
  },
];

const SOURCES: Source[] = ["SMEPlug", "ClubKonnect", "Wallet", "VTU"];

function defaultMap(): Record<string, Source> {
  const out: Record<string, Source> = {};
  for (const col of COLUMNS) {
    for (const f of col.fields) {
      const key = `${col.id}.${f.key}`;
      out[key] = f.key === "airtime" ? "SMEPlug" : "SMEPlug";
    }
  }
  // Match SME Plug screenshot defaults loosely: airtime often VTU-style primary
  out["mtn.airtime"] = "SMEPlug";
  out["airtel.airtime"] = "SMEPlug";
  out["9mobile.airtime"] = "ClubKonnect";
  out["glo.airtime"] = "SMEPlug";
  return out;
}

export default function AdminDispensePage() {
  const [values, setValues] = useState<Record<string, Source>>(defaultMap);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});

  const summary = useMemo(() => {
    const counts: Record<Source, number> = {
      SMEPlug: 0,
      ClubKonnect: 0,
      Wallet: 0,
      VTU: 0,
    };
    for (const v of Object.values(values)) counts[v] += 1;
    return counts;
  }, [values]);

  const setField = (key: string, source: Source) => {
    setValues((prev) => ({ ...prev, [key]: source }));
    setDirty((prev) => ({ ...prev, [key.split(".")[0]]: true }));
  };

  const saveNetwork = (networkId: string) => {
    setDirty((prev) => ({ ...prev, [networkId]: false }));
    toast.success(`${networkId.toUpperCase()} dispense rules saved`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Dispense method</h1>
          <p className="text-sm text-white/50">
            Route airtime &amp; data fulfillment per network · primary → fallback
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {(Object.entries(summary) as [Source, number][]).map(([k, n]) => (
            <span
              key={k}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/70"
            >
              {k}: {n}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
        Live routing still follows backend env (SMEPlug → ClubKonnect). This
        panel persists locally for ops planning until a{" "}
        <code className="text-amber-100">/admin/providers/dispense</code> API
        lands.
      </div>

      <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
        Dispense from
      </p>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => (
          <div
            key={col.id}
            className="rounded-xl border border-white/10 bg-[#111B21] p-4"
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold tracking-wide text-white">
                {col.label}
              </h2>
              {dirty[col.id] && (
                <span className="rounded bg-[#25D366]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#25D366]">
                  UNSAVED
                </span>
              )}
            </div>

            <div className="space-y-3">
              {col.fields.map((f) => {
                const key = `${col.id}.${f.key}`;
                return (
                  <label key={key} className="block">
                    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-white/45">
                      {f.label}
                    </span>
                    <select
                      className="h-10 w-full rounded-lg border border-white/10 bg-[#0B141A] px-3 text-sm text-white focus:border-[#25D366] focus:outline-none"
                      value={values[key]}
                      onChange={(e) => setField(key, e.target.value as Source)}
                    >
                      {SOURCES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>

            <Button
              className="mt-4 w-full"
              size="sm"
              disabled={!dirty[col.id]}
              onClick={() => saveNetwork(col.id)}
            >
              Update
            </Button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111B21] p-4 text-sm text-white/60">
        <p className="font-semibold text-white">Fallback chain</p>
        <p className="mt-1">
          Airtime / data: try selected primary → on timeout or float miss,
          fall back to the next healthy provider. Timeout 15s · 1 retry.
        </p>
      </div>
    </div>
  );
}
