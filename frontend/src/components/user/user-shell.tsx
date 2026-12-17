"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, WifiOff } from "lucide-react";
import { BrandLockup } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useOnline } from "@/hooks/use-online";
import { useSignOut } from "@/hooks/use-sign-out";
import { useAuthStore } from "@/store/auth";
import { Avatar } from "@/components/user/avatar";
import { cn } from "@/lib/utils";
import { flowRoutes, isActive, moneyActions, primaryNav } from "@/components/user/nav-config";

export function UserShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const online = useOnline();
  const user = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const inFlow = flowRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  return (
    <div className="min-h-dvh bg-bg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-small"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center px-5">
          <Link href="/dashboard" aria-label="BANJEE home">
            <BrandLockup />
          </Link>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
          <ul className="space-y-0.5">
            {primaryNav.map((item) => (
              <SidebarLink key={item.href} item={item} active={isActive(pathname, item)} />
            ))}
          </ul>

          <p className="mb-1 mt-6 px-3 text-micro font-medium uppercase tracking-wider text-fg-muted">
            Move money
          </p>
          <ul className="space-y-0.5">
            {moneyActions.map((item) => (
              <SidebarLink key={item.href} item={item} active={isActive(pathname, item)} />
            ))}
          </ul>
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2 px-2 py-1">
            <Avatar
              src={user?.avatarUrl}
              name={user?.fullName ?? user?.username}
              className="size-8 text-micro"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-small font-medium text-fg">
                {user?.fullName ?? user?.username ?? "Your account"}
              </p>
              {user?.phone && (
                <p className="truncate text-micro text-fg-muted">{user.phone}</p>
              )}
            </div>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Log out"
              className="flex size-10 items-center justify-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg"
            >
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        {!online && (
          <div
            role="status"
            className="sticky top-0 z-40 flex items-center justify-center gap-2 bg-fg px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-small text-bg"
          >
            <WifiOff className="size-4" aria-hidden />
            You&apos;re offline. Balances may be out of date.
          </div>
        )}

        <main
          id="main"
          className={cn(
            "mx-auto w-full max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:max-w-5xl lg:px-10 lg:pt-8",
            inFlow ? "pb-10" : "pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-12",
          )}
        >
          {children}
        </main>
      </div>

      {/* Mobile tab bar */}
      {!inFlow && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-safe backdrop-blur-md lg:hidden"
        >
          <ul className="mx-auto flex max-w-2xl">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item);
              const Icon = item.icon;
              return (
                <li key={item.href} className="flex-1">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-14 flex-col items-center justify-center gap-1 text-micro font-medium transition-colors",
                      active ? "text-fg" : "text-fg-muted hover:text-fg",
                    )}
                  >
                    <Icon
                      className="size-[22px]"
                      strokeWidth={active ? 2.25 : 1.75}
                      aria-hidden
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

function SidebarLink({ item, active }: { item: (typeof primaryNav)[number]; active: boolean }) {
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-10 items-center gap-3 rounded-control px-3 text-body transition-colors",
          active
            ? "bg-surface-2 font-medium text-fg"
            : "text-fg-muted hover:bg-surface-2/70 hover:text-fg",
        )}
      >
        <Icon className="size-[18px]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
        {item.label}
      </Link>
    </li>
  );
}
