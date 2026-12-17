import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  EyeOff,
  KeyRound,
  LockKeyhole,
  MonitorSmartphone,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Reveal } from "@/components/site/reveal";
import { ChapterNav } from "@/components/site/chapter-nav";
import { ChatToWallet } from "@/components/site/chat-to-wallet";
import { Faq, faqs } from "@/components/site/faq";
import { FlowDemo } from "@/components/site/flow-demo";
import { WalletMock } from "@/components/site/product-mocks";
import {
  ActivityMock,
  billScreens,
  MockStatusText,
  receiveScreens,
  sendScreens,
  type MockStatus,
} from "@/components/site/tour-mocks";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppLogo } from "@/components/ui/brand-image";
import { chapters, HOW_IT_WORKS, WHATSAPP_START, type ChapterId } from "@/lib/site";
import { SUPPORT_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How BANJEE works",
  description:
    "A tour of BANJEE Wallets: Naira and USDC wallets, sending and receiving, bill payments, BANJEE on WhatsApp, your activity, security and getting started.",
  alternates: { canonical: HOW_IT_WORKS },
};

/* ─── Content ─────────────────────────────────────────────────────────────────
 * The guided tour. Every claim here reflects how BANJEE works today. Don't add
 * numbers, partners, testimonials or certifications unless they are verified.
 */

const walletFacts = [
  {
    term: "Naira",
    detail: "Your own account number. Transfers from any Nigerian bank land in your balance.",
  },
  { term: "USDC", detail: "Held on Stellar and Celo, with an address and QR code for each." },
  { term: "Rates", detail: "Sell USDC for Naira at the rate shown before you confirm." },
  { term: "Privacy", detail: "Hide your balances with one tap when someone can see your screen." },
];

const whatsappFacts = [
  { term: "One account", detail: "Your phone number is your account, in the chat and here." },
  { term: "One PIN", detail: "The same PIN approves payments in both places." },
  { term: "One record", detail: "Whatever you do in the chat shows in your activity here." },
];

const recordParts = [
  { term: "What", detail: "A transfer, a bill, USDC in or out — and who it was with." },
  { term: "When", detail: "The date and time it happened." },
  { term: "Amount and asset", detail: "How much, in Naira or USDC, and on which network." },
  { term: "Status", detail: "Where it is now, updated on its own." },
  { term: "Reference", detail: "The number to quote if you ever need support." },
];

const lifecycle: { status: MockStatus; detail: string }[] = [
  { status: "processing", detail: "Sent and waiting for the bank or network to confirm." },
  { status: "completed", detail: "Done. The money has arrived or the bill is paid." },
  { status: "failed", detail: "It didn't go through. You can try again." },
  { status: "reversed", detail: "The transfer failed after it was sent, so the money came back." },
];

const security = [
  {
    title: "Account access",
    items: [
      {
        Icon: KeyRound,
        title: "PINs you can't read back",
        body: "Your PIN is stored only as a one-way hash, and easy PINs like 1234 are refused.",
      },
      {
        Icon: LockKeyhole,
        title: "Guessing is shut down",
        body: "After repeated wrong PINs, the account locks for a while.",
      },
      {
        Icon: MonitorSmartphone,
        title: "Sessions you control",
        body: "Log out of every device at once. Changing your PIN ends every session.",
      },
    ],
  },
  {
    title: "Transactions",
    items: [
      {
        Icon: BadgeCheck,
        title: "Names before money moves",
        body: "You see the account holder, meter or smartcard name before you confirm.",
      },
      {
        Icon: ShieldCheck,
        title: "Held until the bank confirms",
        body: "Transfer money is held, not spent. If the transfer fails, it returns to your balance.",
      },
    ],
  },
  {
    title: "Information and activity",
    items: [
      {
        Icon: EyeOff,
        title: "Balances out of sight",
        body: "Hide balances with one tap when someone can see your screen.",
      },
      {
        Icon: ReceiptText,
        title: "Nothing happens off the record",
        body: "Every transaction shows in Activity with its status and reference, so you can spot one you don't recognise.",
      },
    ],
  },
];

const startSteps = [
  {
    title: "Create your account",
    body: "Say hi to BANJEE on WhatsApp, or sign up here with your name, a username and your phone number.",
  },
  {
    title: "Choose a PIN",
    body: "4 digits. You'll use it to log in and approve every payment.",
  },
  {
    title: "Add money",
    body: "Transfer Naira to your account number, or receive USDC at your Stellar or Celo address.",
  },
  {
    title: "Send, pay or receive",
    body: "Everything shows in your activity, whether you did it here or in the chat.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/* ─── Building blocks ─────────────────────────────────────────────────────── */

const container = "mx-auto max-w-6xl px-4 sm:px-6";
const textLink =
  "inline-flex items-center gap-1.5 font-medium text-fg underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-fg";

function Chapter({
  id,
  title,
  lead,
  tone,
  children,
}: {
  id: ChapterId;
  title: string;
  lead?: React.ReactNode;
  tone?: "surface";
  children: React.ReactNode;
}) {
  const index = chapters.findIndex((c) => c.id === id);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-28 py-16 sm:py-24", tone === "surface" && "bg-surface")}
    >
      <div className={container}>
        <div data-reveal className="max-w-2xl">
          <p className="text-small font-medium text-fg-muted">
            <span className="tabular-nums text-primary-soft-fg dark:text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="mx-2 text-border-strong">/</span>
            {chapters[index]!.label}
          </p>
          <h2 id={`${id}-title`} className="mt-2 text-balance text-display font-semibold text-fg">
            {title}
          </h2>
          {lead && <div className="mt-3 text-prose text-fg-muted">{lead}</div>}
        </div>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}

function Facts({ items, className }: { items: { term: string; detail: string }[]; className?: string }) {
  return (
    <dl data-reveal className={cn("divide-y divide-border border-y border-border", className)}>
      {items.map((f) => (
        <div key={f.term} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
          <dt className="text-body font-semibold text-fg">{f.term}</dt>
          <dd className="text-body text-fg-muted">{f.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */

export default function HowItWorksPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteHeader />
      <Reveal />

      <main id="main">
        <section aria-labelledby="tour-title" className="pb-12 pt-10 sm:pb-16 sm:pt-16">
          <div className={cn(container, "max-w-3xl")}>
            <p className="text-micro font-semibold uppercase tracking-[0.12em] text-primary-soft-fg dark:text-primary">
              How BANJEE works
            </p>
            <h1
              id="tour-title"
              className="mt-3 text-balance text-display font-semibold text-fg sm:text-hero"
            >
              Everything you need, without the extra steps.
            </h1>
            <p className="mt-4 max-w-xl text-prose text-fg-muted">
              A tour of the wallet, one screen at a time: what you hold, how money moves, how bills
              get paid, and how BANJEE on WhatsApp fits in.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Get started
              </Link>
              <Link href="/login" className={cn(textLink, "text-body")}>
                Already on WhatsApp? Log in
              </Link>
            </div>
          </div>
        </section>

        <ChapterNav />

        <Chapter
          id="wallets"
          title="Naira and USDC, side by side."
          lead="Two balances in one wallet, with everything you need to add money close at hand."
        >
          <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
            <Facts items={walletFacts} />
            <div data-reveal>
              <WalletMock />
            </div>
          </div>
        </Chapter>

        <Chapter
          id="send"
          tone="surface"
          title="Send money, and know where it is."
          lead="Send Naira to any Nigerian bank account, paying from Naira or USDC. Send USDC to a BANJEE username, a phone number or a wallet address."
        >
          <FlowDemo
            label="Sending Naira to a bank account"
            steps={[
              {
                label: "Choose wallet",
                note: "Pick what you're sending: Naira to a bank, or USDC.",
                screen: sendScreens.wallet,
              },
              {
                label: "Choose recipient",
                note: "Enter the account number. The account holder's name appears before you go on.",
                screen: sendScreens.recipient,
              },
              {
                label: "Enter amount",
                note: "Say how much, and which balance pays for it.",
                screen: sendScreens.amount,
              },
              {
                label: "Review",
                note: "Everything on one screen before anything moves.",
                screen: sendScreens.review,
              },
              {
                label: "Confirm",
                note: "Your PIN approves the payment.",
                screen: sendScreens.confirm,
              },
              {
                label: "Complete",
                note: "The status updates on its own until the bank confirms.",
                screen: sendScreens.complete,
              },
            ]}
          />
        </Chapter>

        <Chapter
          id="receive"
          title="Get paid in Naira or USDC."
          lead="Share your account number to receive Naira from any Nigerian bank. For USDC, share your address on Stellar or Celo — or just your username, if the sender uses BANJEE."
        >
          <FlowDemo
            label="Receiving USDC"
            steps={[
              {
                label: "Receive",
                note: "Choose Naira or USDC, and for USDC, the network.",
                screen: receiveScreens.choose,
              },
              {
                label: "Wallet information",
                note: "Your address and QR code for that network.",
                screen: receiveScreens.details,
              },
              {
                label: "Copy or share",
                note: "Copy it, share it, or give a BANJEE user your username.",
                screen: receiveScreens.share,
              },
              {
                label: "Funds received",
                note: "The money appears in your activity and your balance.",
                screen: receiveScreens.received,
              },
            ]}
          />
        </Chapter>

        <Chapter
          id="bills"
          tone="surface"
          title="Every bill, without the detour."
          lead="Airtime and data for MTN, Airtel, Glo and 9mobile. DStv, GOtv, StarTimes and Showmax. Prepaid electricity tokens and postpaid bills. Betting wallet top-ups. Paid from your USDC balance."
        >
          <FlowDemo
            label="Buying an electricity token"
            steps={[
              {
                label: "Bills",
                note: "Pick the kind of bill.",
                screen: billScreens.bills,
              },
              {
                label: "Choose provider",
                note: "Your network, TV provider, electricity company or betting platform.",
                screen: billScreens.provider,
              },
              {
                label: "Enter details",
                note: "The name on the meter, smartcard or account appears before you pay.",
                screen: billScreens.details,
              },
              {
                label: "Amount",
                note: "Enter the amount, or choose a plan or package, and see what it costs in USDC.",
                screen: billScreens.amount,
              },
              {
                label: "Review",
                note: "Check every detail in one place.",
                screen: billScreens.review,
              },
              {
                label: "Pay",
                note: "Your PIN approves the payment.",
                screen: billScreens.pay,
              },
              {
                label: "Confirmation",
                note: "Your token appears on screen, and it's sent to you by SMS too.",
                screen: billScreens.confirmation,
              },
            ]}
          />
        </Chapter>

        <Chapter
          id="whatsapp"
          title="The BANJEE you know, with a place that stays open."
          lead="Keep using BANJEE in WhatsApp the way you always have. The wallet gives you somewhere to see your balances and every transaction, long after the chat scrolls away."
        >
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <div>
              <Facts items={whatsappFacts} />
              <p data-reveal className="mt-6 text-small text-fg-muted">
                New to BANJEE?{" "}
                <ExternalLink href={WHATSAPP_START} className={textLink}>
                  <WhatsAppLogo size={18} />
                  Start on WhatsApp
                </ExternalLink>
              </p>
            </div>
            <ChatToWallet />
          </div>
        </Chapter>

        <Chapter
          id="activity"
          tone="surface"
          title="Every transaction, on the record."
          lead="Activity keeps everything you've done, here and in the chat. When something is still moving, you can see exactly where it is."
        >
          <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div data-reveal>
              <ActivityMock />
            </div>
            <div>
              <Facts items={recordParts} />
              <ul data-reveal className="mt-8 space-y-3">
                {lifecycle.map(({ status, detail }) => (
                  <li key={status} className="grid grid-cols-[7rem_1fr] gap-3 text-small">
                    <MockStatusText status={status} />
                    <span className="text-fg-muted">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter
          id="security"
          title="How BANJEE protects your account."
          lead="The safeguards in place today, in plain terms."
        >
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {security.map((group) => (
              <div key={group.title} data-reveal>
                <h3 className="text-small font-semibold uppercase tracking-[0.08em] text-fg-muted">
                  {group.title}
                </h3>
                <ul className="mt-3 border-t border-border">
                  {group.items.map(({ Icon, title, body }) => (
                    <li key={title} className="flex gap-4 border-b border-border py-5">
                      <Icon className="mt-0.5 size-5 shrink-0 text-fg" aria-hidden />
                      <div>
                        <p className="text-body font-semibold text-fg">{title}</p>
                        <p className="mt-1 text-body text-fg-muted">{body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            data-reveal
            className="mt-12 grid gap-8 rounded-[1.75rem] bg-surface p-6 sm:p-8 md:grid-cols-[1.4fr_1fr] md:items-center md:gap-12"
          >
            <div>
              <h3 className="text-title font-semibold text-fg">
                Lost your phone, or think someone knows your PIN?
              </h3>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-body text-fg-muted marker:font-medium marker:text-fg">
                <li>
                  On another device, log in and choose{" "}
                  <span className="font-medium text-fg">Account → Log out of all devices</span>.
                </li>
                <li>Reset your PIN through the BANJEE WhatsApp chat.</li>
                <li>Tell support what happened so we can review your recent activity.</li>
              </ol>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/forgot-pin"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Reset PIN
              </Link>
              <ExternalLink
                href={whatsappLink(SUPPORT_MESSAGE)}
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                <WhatsAppLogo size={20} />
                Get help
              </ExternalLink>
            </div>
          </div>

          <p data-reveal className="mt-8 max-w-xl border-l-2 border-warning pl-4 text-small text-fg-muted">
            BANJEE is not a bank, and USDC balances aren&apos;t covered by deposit insurance.{" "}
            <Link href="/legal/risk" className="font-medium text-fg underline underline-offset-4">
              Read the Risk Disclosure
            </Link>
          </p>
        </Chapter>

        <Chapter id="get-started" tone="surface" title="Four steps, and you're in.">
          <ol data-reveal className="grid gap-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {startSteps.map((step, i) => (
              <li key={step.title} className="border-t border-border-strong pt-4">
                <p className="text-small font-medium tabular-nums text-fg-muted">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 text-heading font-semibold text-fg">{step.title}</p>
                <p className="mt-1 text-body text-fg-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Get started
              <ArrowRight aria-hidden />
            </Link>
            <ExternalLink
              href={WHATSAPP_START}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <WhatsAppLogo size={20} />
              Start on WhatsApp
              <ArrowUpRight aria-hidden />
            </ExternalLink>
          </div>
        </Chapter>

        <Chapter
          id="faq"
          title="Questions, answered."
          lead={
            <p>
              Something else?{" "}
              <ExternalLink href={whatsappLink(SUPPORT_MESSAGE)} className={textLink}>
                <WhatsAppLogo size={18} />
                Chat with support
              </ExternalLink>
              .
            </p>
          }
        >
          <div data-reveal className="max-w-3xl">
            <Faq />
          </div>
        </Chapter>

        <section aria-labelledby="cta-title" className="border-t border-border py-20 sm:py-24">
          <div data-reveal className="mx-auto max-w-xl px-4 text-center">
            <h2 id="cta-title" className="text-balance text-display font-semibold text-fg">
              Seen enough? Your wallet is ready.
            </h2>
            <div className="mt-7 flex justify-center">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Get started
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
