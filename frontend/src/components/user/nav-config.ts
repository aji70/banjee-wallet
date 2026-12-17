import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CircleUserRound,
  Gift,
  House,
  ReceiptText,
  Zap,
  WalletMinimal,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Label for tight spaces such as the Home action row. */
  shortLabel?: string;
  /** Other routes that should highlight this tab. */
  match?: string[];
};

/** Primary destinations — bottom tabs on phones, sidebar on desktop. */
export const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/wallets", label: "Wallets", icon: WalletMinimal },
  { href: "/activity", label: "Activity", icon: ReceiptText },
  { href: "/rewards", label: "Rewards", icon: Gift },
  { href: "/profile", label: "Account", icon: CircleUserRound },
];

/** Money movement — Home quick actions and the desktop sidebar. */
export const moneyActions: NavItem[] = [
  { href: "/send", label: "Send", icon: ArrowUpRight },
  { href: "/receive", label: "Receive", icon: ArrowDownLeft },
  { href: "/buy-sell", label: "Buy & sell", icon: ArrowLeftRight },
  { href: "/bills", label: "Pay bills", shortLabel: "Bills", icon: Zap },
];

/** Task flows hide the tab bar so the action area has the screen to itself. */
export const flowRoutes = ["/send", "/receive", "/buy-sell", "/bills", "/rates"];

export function isActive(pathname: string, item: NavItem): boolean {
  const routes = [item.href, ...(item.match ?? [])];
  return routes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}
