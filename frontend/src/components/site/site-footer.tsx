import Link from "next/link";
import { WhatsAppLogo } from "@/components/ui/brand-image";
import { BrandLockup } from "@/components/shared/brand-mark";
import { COMPANY_LEGAL_NAME } from "@/lib/constants";
import { footerGroups } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <BrandLockup />
            <p className="mt-3 text-small text-fg-muted">
              Naira, USDC and every bill — the BANJEE you use in WhatsApp, with a wallet that stays
              open.
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
              <h2 id={`footer-${group.title}`} className="text-small font-semibold text-fg">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 text-small text-fg-muted hover:text-fg"
                      >
                        {link.href.startsWith("https://wa.me/") && <WhatsAppLogo size={16} />}
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        prefetch={link.app ? false : undefined}
                        className="inline-flex min-h-9 items-center text-small text-fg-muted hover:text-fg"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-micro text-fg-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY_LEGAL_NAME}. BANJEE is not a bank.
          </p>
          <p>USDC balances are not covered by deposit insurance.</p>
        </div>
      </div>
    </footer>
  );
}
