import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight, BadgeCheck, KeyRound, ReceiptText, Zap } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Reveal } from "@/components/site/reveal";
import { OneWalletMock, WalletHeroMock } from "@/components/site/product-mocks";
import { buttonVariants } from "@/components/ui/button";
import { CurrencyLogo } from "@/components/ui/brand-image";
import { COMPANY_LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import {
  chapterHref,
  HOW_IT_WORKS,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  type ChapterId,
} from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

/* ─── Content ─────────────────────────────────────────────────────────────────
 * The front door: what BANJEE is, and where to start. Everything that explains
 * how it works lives on /how-it-works — don't grow this page back into a tour.
 * Every claim must reflect how BANJEE works today.
 */

const essentials: { term: string; detail: string; icon: React.ReactNode; chapter: ChapterId }[] =
  [
    {
      term: "Naira",
      detail: "Your own account number",
      icon: <CurrencyLogo currency="ngn" size={20} />,
      chapter: "wallets",
    },
    {
      term: "USDC",
      detail: "On Stellar and Celo",
      icon: <CurrencyLogo currency="usdc" size={20} />,
      chapter: "wallets",
    },
    {
      term: "Bills",
      detail: "Airtime, data, TV, power",
      icon: <Zap className="size-5 text-fg" />,
      chapter: "bills",
    },
    {
      term: "Transfers",
      detail: "Send and receive money",
      icon: <ArrowLeftRight className="size-5 text-fg" />,
      chapter: "send",
    },
  ];

const trust = [
  { Icon: KeyRound, text: "Your PIN approves every payment" },
  { Icon: BadgeCheck, text: "See who you're paying before you confirm" },
  { Icon: ReceiptText, text: "Every transaction kept, with its status" },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: COMPANY_LEGAL_NAME,
      brand: { "@type": "Brand", name: "BANJEE" },
      url: SITE_URL,
      email: SUPPORT_EMAIL,
      logo: `${SITE_URL}/icons/icon-512.png`,
    },
    {
      "@type": "WebApplication",
      name: "BANJEE Wallets",
      url: SITE_URL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      description: SITE_DESCRIPTION,
    },
  ],
};

const container = "mx-auto max-w-6xl px-4 sm:px-6";
const textLink =
  "inline-flex items-center gap-1.5 font-medium text-fg underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-fg";

/* ─── Page ────────────────────────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteHeader />
      <Reveal />

      <main id="main">
        {/* What BANJEE is — and the product itself */}
        <section aria-labelledby="hero-title">
          <div
            className={cn(
              container,
              "grid grid-cols-[minmax(0,1fr)] items-center gap-10 pb-12 pt-8 sm:pt-14 md:grid-cols-[1fr_1fr] md:gap-12 md:pb-20 md:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16",
            )}
          >
            <div>
              <p className="text-micro font-semibold uppercase tracking-[0.12em] text-primary-soft-fg dark:text-primary">
                BANJEE Wallet
              </p>
              <h1
                id="hero-title"
                className="mt-3 max-w-lg text-balance text-display font-semibold text-fg sm:text-hero"
              >
                Your money, beyond the chat.
              </h1>
              <p className="mt-4 max-w-md text-prose text-fg-muted">
                Keep Naira and USDC in one place, send money and pay bills — with the BANJEE you
                already know from WhatsApp.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/register" className={buttonVariants({ size: "lg" })}>
                  Get started
                </Link>
                <Link
                  href={HOW_IT_WORKS}
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  How it works
                </Link>
              </div>
              <p className="mt-8 max-w-sm border-t border-border pt-4 text-small text-fg-muted">
                Already using BANJEE on WhatsApp? Your wallet is now available here too.{" "}
                <Link href="/login" className={textLink}>
                  Log in
                </Link>
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[26rem] md:mx-0 md:ml-auto">
              <div className="rounded-[2rem] bg-surface px-5 pb-8 pt-8 sm:px-10">
                <WalletHeroMock className="mx-auto" />
              </div>
              <p className="sr-only">
                The BANJEE wallet: a Naira balance of ₦125,400.00 and 820.00 USDC, buttons to send,
                receive and pay bills, and recent activity.
              </p>
            </div>
          </div>
        </section>

        {/* The four things, as an index into the tour */}
        <section aria-label="What you can do with BANJEE" className="pb-16 sm:pb-24">
          <ul
            className={cn(
              container,
              "grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4",
            )}
          >
            {essentials.map(({ term, detail, icon, chapter }) => (
              <li key={term} className="border-t border-border-strong">
                <Link
                  href={chapterHref(chapter)}
                  className="group flex h-full flex-col gap-3 pb-2 pr-4 pt-4"
                >
                  <span className="flex size-5 items-center">{icon}</span>
                  <span>
                    <span className="flex items-center gap-1 text-heading font-semibold text-fg">
                      {term}
                      <ArrowRight
                        className="size-3.5 text-fg-muted opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
                        aria-hidden
                      />
                    </span>
                    <span className="mt-0.5 block text-small text-fg-muted">{detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* One statement, shown rather than told */}
        <section aria-labelledby="one-wallet-title" className="pb-16 sm:pb-24">
          <div className={container}>
            <div data-reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
              <h2
                id="one-wallet-title"
                className="max-w-md text-balance text-display font-semibold text-fg"
              >
                One wallet. The things you actually need.
              </h2>
              <Link href={HOW_IT_WORKS} className={cn(textLink, "text-body")}>
                Explore how BANJEE works
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div data-reveal className="mt-8">
              <OneWalletMock />
              <p className="sr-only">
                Your Naira account number, USDC on Stellar and Celo, bill payments for airtime, data,
                TV, electricity and betting, and a completed transaction with its reference.
              </p>
            </div>
          </div>
        </section>

        {/* Trust, briefly — the detail is on the tour */}
        <section aria-labelledby="trust-title" className="border-t border-border py-16 sm:py-20">
          <div
            data-reveal
            className={cn(container, "grid gap-8 md:grid-cols-[1fr_1.6fr] md:items-start md:gap-16")}
          >
            <div>
              <h2 id="trust-title" className="text-title font-semibold text-fg">
                Built for everyday money.
              </h2>
              <Link href={chapterHref("security")} className={cn(textLink, "mt-3 text-small")}>
                How we keep your account safe
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-3 sm:gap-6">
              {trust.map(({ Icon, text }) => (
                <li key={text} className="flex gap-3 sm:flex-col sm:gap-2.5">
                  <Icon className="mt-0.5 size-5 shrink-0 text-fg sm:mt-0" aria-hidden />
                  <p className="text-body text-fg">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Start */}
        <section aria-labelledby="cta-title" className="bg-surface py-20 sm:py-24">
          <div data-reveal className="mx-auto max-w-xl px-4 text-center">
            <p className="text-micro font-semibold uppercase tracking-[0.12em] text-fg-muted">
              BANJEE
            </p>
            <h2 id="cta-title" className="mt-2 text-balance text-display font-semibold text-fg">
              Your wallet is ready when you are.
            </h2>
            <div className="mt-7 flex flex-col items-center gap-4">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Get started
              </Link>
              <p className="text-small text-fg-muted">
                Have an account?{" "}
                <Link href="/login" className={textLink}>
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
