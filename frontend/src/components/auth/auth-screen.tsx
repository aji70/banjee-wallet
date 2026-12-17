"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { AuthPanel, type AuthTab } from "@/components/auth/auth-panel";
import { BrandLockup } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { WhatsAppLogo } from "@/components/ui/brand-image";
import { Spinner } from "@/components/ui/spinner";
import { COMPANY_LEGAL_NAME } from "@/lib/constants";
import { WHATSAPP_START } from "@/lib/site";
import { useAuthStore } from "@/store/auth";

const noopSubscribe = () => () => {};

function useSignedIn(): boolean | null {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const token = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  return hydrated ? Boolean(token && user) : null;
}

/** Log in / create account. Signed-in visitors go straight to Home. */
export function AuthScreen({ tab, referralCode }: { tab: AuthTab; referralCode?: string }) {
  const router = useRouter();
  const signedIn = useSignedIn();

  useEffect(() => {
    if (signedIn) router.replace("/dashboard");
  }, [signedIn, router]);

  if (signedIn) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="text-fg-muted" label="Loading" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link href="/" aria-label="BANJEE home">
          <BrandLockup />
        </Link>
        <ThemeToggle className="-mr-2" />
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
        <div className="rounded-sheet sm:bg-surface sm:p-8">
          <AuthPanel
            tab={tab}
            referralCode={referralCode}
            onTabChange={(next) => {
              const ref = referralCode ? `?ref=${encodeURIComponent(referralCode)}` : "";
              router.replace(next === "register" ? `/register${ref}` : `/login${ref}`);
            }}
          />
        </div>
        <a
          href={WHATSAPP_START}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-1.5 text-small text-fg-muted hover:text-fg"
        >
          <WhatsAppLogo size={18} />
          Prefer chat? Open BANJEE in WhatsApp
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </main>

      <footer className="mx-auto flex w-full max-w-md flex-wrap gap-x-4 gap-y-1 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 text-micro text-fg-muted">
        <span>
          © {new Date().getFullYear()} {COMPANY_LEGAL_NAME}
        </span>
        <Link href="/legal/terms" className="hover:text-fg">
          Terms
        </Link>
        <Link href="/legal/privacy" className="hover:text-fg">
          Privacy
        </Link>
      </footer>
    </div>
  );
}
