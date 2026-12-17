import { Dices, Smartphone, Tv, Wifi, Zap, type LucideIcon } from "lucide-react";
import type { CableProviderId } from "@/types";

export type BillServiceId = "airtime" | "data" | "tv" | "electricity" | "betting";

export type BillService = {
  id: BillServiceId;
  label: string;
  /** For tight spaces such as the Home service grid. */
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  /** Tile colour classes (background + foreground). */
  tone: string;
};

/** Every bill and utility service, in the order they are shown. */
export const BILL_SERVICES: BillService[] = [
  {
    id: "airtime",
    label: "Airtime",
    shortLabel: "Airtime",
    description: "MTN, Airtel, Glo and 9mobile",
    icon: Smartphone,
    tone: "bg-primary-soft text-primary-soft-fg",
  },
  {
    id: "data",
    label: "Data",
    shortLabel: "Data",
    description: "Bundles for every network",
    icon: Wifi,
    tone: "bg-info-soft text-info",
  },
  {
    id: "tv",
    label: "TV subscription",
    shortLabel: "TV",
    description: "DStv, GOtv, StarTimes, Showmax",
    icon: Tv,
    tone: "bg-danger-soft text-danger",
  },
  {
    id: "electricity",
    label: "Electricity",
    shortLabel: "Electricity",
    description: "Prepaid tokens and postpaid bills",
    icon: Zap,
    tone: "bg-warning-soft text-warning",
  },
  {
    id: "betting",
    label: "Betting top-up",
    shortLabel: "Betting",
    description: "Fund Bet9ja, SportyBet and more",
    icon: Dices,
    tone: "bg-success-soft text-success",
  },
];

export const DEFAULT_BILL_SERVICE: BillServiceId = "airtime";

export function isBillServiceId(value: unknown): value is BillServiceId {
  return BILL_SERVICES.some((s) => s.id === value);
}

export function billServiceHref(id: BillServiceId): string {
  return `/bills?service=${id}`;
}

export const CABLE_PROVIDERS: { id: CableProviderId; label: string }[] = [
  { id: "dstv", label: "DStv" },
  { id: "gotv", label: "GOtv" },
  { id: "startimes", label: "StarTimes" },
  { id: "showmax", label: "Showmax" },
];

export const QUICK_ELECTRICITY = [2000, 5000, 10000, 20000] as const;
export const QUICK_BETTING = [500, 1000, 2000, 5000] as const;
