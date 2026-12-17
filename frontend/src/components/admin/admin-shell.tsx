"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Droplets,
  LayoutDashboard,
  LogOut,
  Route,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const nav = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/transactions", label: "Transactions", icon: Activity },
  { href: "/admin/rates", label: "Rates", icon: BarChart3 },
  { href: "/admin/kyc", label: "KYC", icon: ShieldCheck },
  { href: "/admin/float", label: "Float", icon: Droplets },
  { href: "/admin/providers", label: "Providers", icon: Wallet },
  { href: "/admin/dispense", label: "Dispense", icon: Route },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/disputes", label: "Disputes", icon: AlertTriangle },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);

  const logout = () => {
    clearSession();
    router.replace("/admin/login");
  };

  return (
    <div className="flex min-h-screen bg-[#0B141A]">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-[#111B21] md:flex">
        <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-sm font-bold text-white">
            Z
          </span>
          <div>
            <p className="text-sm font-bold text-white">BANJEE Admin</p>
            <p className="text-[10px] text-white/50">Operations</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 p-3">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#25D366]/20 text-[#25D366]"
                    : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <p className="mb-2 truncate px-2 text-xs text-white/50">
            {user?.email ?? user?.fullName}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-white/70 hover:bg-white/5 hover:text-white"
            onClick={logout}
          >
            <LogOut size={16} />
            Log out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-white/10 bg-[#111B21] px-4 md:px-6">
          <h1 className="text-sm font-semibold text-white md:hidden">
            BANJEE Admin
          </h1>
          <p className="hidden text-sm text-white/60 md:block">
            Live operations console
          </p>
          <div className="flex items-center gap-2">
            <ThemeToggle tone="header" />
            <div className="flex gap-1 overflow-x-auto md:hidden">
              {nav.slice(0, 5).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs whitespace-nowrap",
                    pathname.startsWith(item.href)
                      ? "bg-[#25D366]/20 text-[#25D366]"
                      : "text-white/60",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto bg-[#0B141A] p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
