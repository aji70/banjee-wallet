import { describe, expect, it } from "vitest";
import { describeActivity } from "@/lib/activity-display";
import { groupActivityItems } from "@/lib/group-activity";
import type { Transaction } from "@/types";

function bill(type: Transaction["type"], narration: string): Transaction {
  return {
    id: `bill:${type}`,
    type,
    status: "success",
    amountNgn: 5000,
    amountUsdc: 3.6,
    narration,
    counterparty: narration,
    reference: `ref_${type}`,
    groupKey: `ref_${type}`,
    direction: "out",
    source: "ledger",
    createdAt: "2026-09-16T10:00:00Z",
  };
}

describe("bill payments in Activity", () => {
  it.each([
    ["electricity", "Electricity", "power"],
    ["cable", "TV subscription", "tv"],
    ["betting", "Betting top-up", "betting"],
  ] as const)("labels %s payments", (type, title, icon) => {
    const [group] = groupActivityItems([bill(type, "Provider — ADA OBI · 12345678")]);
    const display = describeActivity(group!);
    expect(display.title).toBe(title);
    expect(display.icon).toBe(icon);
    expect(display.amount).toContain("5,000");
  });

  it("keeps airtime as airtime", () => {
    const [group] = groupActivityItems([bill("airtime", "MTN — 08031234567")]);
    expect(describeActivity(group!).title).toBe("Airtime");
  });
});
