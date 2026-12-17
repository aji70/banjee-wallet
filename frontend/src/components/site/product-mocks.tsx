import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCheck,
  CheckCircle2,
  CircleUserRound,
  Clock,
  Copy,
  House,
  Landmark,
  QrCode,
  ReceiptText,
  Smartphone,
  Tv,
  Wifi,
  Zap,
  Dices,
  WalletMinimal,
} from "lucide-react";
import { CurrencyLogo, UsdcOnNetwork } from "@/components/ui/brand-image";
import { cn } from "@/lib/utils";

/*
 * Product illustrations built from the app's own tokens, so the site and the
 * installed app read as one product. Amounts and names are examples. Every mock
 * is hidden from assistive tech; the surrounding section carries the meaning.
 *
 * Mock type is a scaled-down replica of the app, so sizes here are intentionally
 * smaller than the site's type scale.
 */

export const t = {
  title: "text-[0.9375rem] font-semibold text-fg",
  label: "text-[0.6875rem] text-fg-muted",
  row: "text-[0.75rem] font-medium text-fg",
  meta: "text-[0.625rem] text-fg-muted",
  amount: "text-[1.125rem] font-semibold tabular-nums tracking-tight text-fg",
};

export function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "select-none overflow-hidden rounded-[1.625rem] border border-border-strong/60 bg-bg p-2",
        className,
      )}
    >
      <div className="overflow-hidden rounded-[1.25rem] bg-bg">{children}</div>
    </div>
  );
}

export function Tile({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-fg [&_svg]:size-4">
      {children}
    </span>
  );
}

/**
 * The homepage hero: the wallet at a glance. Both balances, the three things
 * people come to do, and the last few transactions — nothing else.
 */
export function WalletHeroMock({ className }: { className?: string }) {
  const actions = [
    { label: "Send", Icon: ArrowUpRight, primary: true },
    { label: "Receive", Icon: ArrowDownLeft },
    { label: "Bills", Icon: Zap },
  ];
  return (
    <Screen className={cn("w-full max-w-[20rem]", className)}>
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <p className="text-[1.0625rem] font-semibold text-fg">Wallet</p>
        <span className="flex size-7 items-center justify-center rounded-full bg-surface-2 text-[0.625rem] font-semibold text-fg">
          TA
        </span>
      </div>
      <div className="mx-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface">
        <div className="px-3.5 py-3">
          <p className={cn(t.label, "flex items-center gap-1.5")}>
            <CurrencyLogo currency="ngn" size={16} />
            <span className="font-medium text-fg">Naira</span>
          </p>
          <p className="mt-1 text-[1.5rem] font-semibold tabular-nums leading-tight tracking-tight text-fg">
            ₦125,400.00
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className={cn(t.label, "flex items-center gap-1.5")}>
            <CurrencyLogo currency="usdc" size={16} />
            <span className="font-medium text-fg">USDC</span>
          </p>
          <p className="mt-1 text-[1.5rem] font-semibold tabular-nums leading-tight tracking-tight text-fg">
            820.00{" "}
            <span className="text-[0.75rem] font-medium tracking-normal text-fg-muted">USDC</span>
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 px-2.5 py-3">
        {actions.map(({ label, Icon, primary }) => (
          <span
            key={label}
            className={cn(
              "flex h-10 items-center justify-center gap-1.5 rounded-lg text-[0.75rem] font-medium [&_svg]:size-3.5",
              primary ? "bg-primary text-primary-fg" : "bg-surface text-fg",
            )}
          >
            <Icon />
            {label}
          </span>
        ))}
      </div>
      <p className="px-4 pb-1.5 text-[0.75rem] font-semibold text-fg">Recent activity</p>
      <div className="mx-2.5 mb-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface">
        <ActivityRow
          icon={<Smartphone />}
          title="Airtime"
          subtitle="MTN · 0803 123 4567"
          amount="−₦1,000.00"
          time="9:41 AM"
        />
        <ActivityRow
          icon={<ArrowDownLeft />}
          title="Naira added"
          subtitle="From Tolu Adebayo · Access Bank"
          amount="+₦50,000.00"
          time="Yesterday"
          positive
        />
        <ActivityRow
          icon={<ArrowDownLeft />}
          title="USDC received"
          subtitle="From @chidi · Stellar"
          amount="+25.00 USDC"
          time="Mon"
          positive
        />
      </div>
    </Screen>
  );
}

/** Four pieces of the real app, side by side: what "one wallet" holds. */
export function OneWalletMock({ className }: { className?: string }) {
  const bills = [
    { label: "Airtime", Icon: Smartphone },
    { label: "Data", Icon: Wifi },
    { label: "TV", Icon: Tv },
    { label: "Power", Icon: Zap },
    { label: "Betting", Icon: Dices },
  ];
  const part = "flex flex-col rounded-2xl bg-bg p-3.5";
  const name = "mb-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-fg-muted";
  return (
    <div
      aria-hidden
      className={cn(
        "grid select-none gap-2.5 rounded-[1.75rem] bg-surface p-2.5 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      <div className={part}>
        <p className={name}>Naira</p>
        <p className={cn(t.label, "flex items-center gap-1.5")}>
          <CurrencyLogo currency="ngn" size={14} /> Your account · Wema Bank
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="text-[1rem] font-semibold tabular-nums tracking-wide text-fg">781 234 5690</p>
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-1 text-[0.625rem] font-medium text-fg">
            <Copy className="size-2.5" /> Copy
          </span>
        </div>
      </div>
      <div className={part}>
        <p className={name}>USDC</p>
        <div className="divide-y divide-border">
          {(
            [
              ["stellar", "Stellar", "790.00"],
              ["celo", "Celo", "30.00"],
            ] as const
          ).map(([network, label, amount]) => (
            <div key={label} className="flex items-center gap-2 py-1.5 first:pt-0 last:pb-0">
              <UsdcOnNetwork network={network} size={22} />
              <p className={cn(t.row, "flex-1")}>{label}</p>
              <p className={cn(t.row, "tabular-nums")}>{amount}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={part}>
        <p className={name}>Bills</p>
        <div className="mt-auto grid grid-cols-5 gap-1">
          {bills.map(({ label, Icon }) => (
            <span key={label} className="flex flex-col items-center gap-1">
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-fg [&_svg]:size-3.5">
                <Icon />
              </span>
              <span className="text-[0.5625rem] font-medium text-fg-muted">{label}</span>
            </span>
          ))}
        </div>
      </div>
      <div className={part}>
        <p className={name}>Transactions</p>
        <div className="mt-auto flex items-center gap-2.5">
          <Tile>
            <Landmark />
          </Tile>
          <div className="min-w-0 flex-1">
            <p className={t.row}>Bank transfer</p>
            <p className={cn(t.meta, "font-mono")}>TX-8F2K41</p>
          </div>
          <div className="text-right">
            <p className={cn(t.row, "tabular-nums")}>−₦15,000.00</p>
            <p className="inline-flex items-center gap-0.5 text-[0.625rem] font-medium text-success">
              <CheckCircle2 className="size-2.5" /> Completed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivityRow({
  icon,
  title,
  subtitle,
  amount,
  status,
  time,
  positive,
  highlight,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  amount: string;
  status?: "processing" | "completed";
  time: string;
  positive?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 px-3 py-2.5 transition-colors duration-700",
        highlight && "bg-primary-soft/70",
      )}
    >
      <Tile>{icon}</Tile>
      <div className="min-w-0 flex-1">
        <p className={cn(t.row, "truncate")}>{title}</p>
        <p className={cn(t.label, "truncate")}>{subtitle}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className={cn(t.row, "tabular-nums", positive && "text-success")}>{amount}</p>
        {status === "processing" ? (
          <p className="inline-flex items-center gap-0.5 text-[0.625rem] font-medium text-warning">
            <Clock className="size-2.5" /> Processing
          </p>
        ) : (
          <p className={t.meta}>{time}</p>
        )}
      </div>
    </div>
  );
}

/**
 * The portal's Home screen. `latest` controls the newest transfer: absent (not
 * made yet), processing, or completed. The list always shows three rows.
 */
export function HomeScreenMock({
  className,
  usdc = "810.00",
  latest = "completed",
  trimOnSmall,
}: {
  className?: string;
  usdc?: string;
  latest?: "none" | "processing" | "completed";
  /** Below `lg`, drop the greeting and tab bar so the activity list sits higher. */
  trimOnSmall?: boolean;
}) {
  const actions = [
    { label: "Send", Icon: ArrowUpRight, primary: true },
    { label: "Receive", Icon: ArrowDownLeft },
    { label: "Buy & sell", Icon: ArrowLeftRight },
    { label: "Pay bills", Icon: Zap },
  ];
  return (
    <Screen className={className}>
      <div className={cn("px-3.5 pb-1 pt-4", trimOnSmall && "max-lg:hidden")}>
        <p className={t.label}>Good morning</p>
        <p className={t.title}>Tolu</p>
      </div>
      <div
        className={cn(
          "mx-2.5 mt-2 overflow-hidden rounded-xl bg-surface",
          trimOnSmall && "max-lg:mt-2.5",
        )}
      >
        <div className="px-3 py-2.5">
          <p className={cn(t.label, "flex items-center gap-1.5")}>
            <CurrencyLogo currency="usdc" size={14} />
            <span className="font-medium text-fg">USDC</span> · Stellar and Celo
          </p>
          <p className={cn(t.amount, "mt-0.5")}>
            <span key={usdc} className="inline-block animate-fade-in">
              {usdc}
            </span>{" "}
            <span className="text-[0.6875rem] font-medium tracking-normal text-fg-muted">USDC</span>
          </p>
        </div>
        <div className="border-t border-border px-3 py-2.5">
          <p className={cn(t.label, "flex items-center gap-1.5")}>
            <CurrencyLogo currency="ngn" size={14} />
            <span className="font-medium text-fg">Naira</span> · Available to send
          </p>
          <p className={cn(t.amount, "mt-0.5")}>₦125,000.00</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1 px-2.5 py-3">
        {actions.map(({ label, Icon, primary }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full [&_svg]:size-4",
                primary ? "bg-primary text-primary-fg" : "bg-surface text-fg",
              )}
            >
              <Icon />
            </span>
            <span className="text-[0.625rem] font-medium text-fg">{label}</span>
          </div>
        ))}
      </div>
      <p className="px-3.5 pb-1.5 text-[0.75rem] font-semibold text-fg">Recent activity</p>
      <div
        className={cn(
          "mx-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface",
          trimOnSmall && "max-lg:mb-2.5",
        )}
      >
        {latest !== "none" && (
          <div key="latest" className="animate-fade-in">
            <ActivityRow
              icon={<ArrowUpRight />}
              title="USDC sent"
              subtitle="To @chidi · Stellar"
              amount="−10.00 USDC"
              status={latest}
              time="9:41 AM"
              highlight
            />
          </div>
        )}
        <ActivityRow
          icon={<Landmark />}
          title="Bank transfer"
          subtitle="To Amaka Eze · GTBank"
          amount="−₦15,000.00"
          time="8:02 AM"
        />
        <ActivityRow
          icon={<Smartphone />}
          title="Airtime"
          subtitle="MTN · 0803 123 4567"
          amount="−₦1,000.00"
          time="Yesterday"
        />
        {latest === "none" && (
          <ActivityRow
            icon={<ArrowDownLeft />}
            title="Naira added"
            subtitle="From Tolu Adebayo · Access Bank"
            amount="+₦50,000.00"
            time="Yesterday"
            positive
          />
        )}
      </div>
      <div
        className={cn(
          "mt-3 grid grid-cols-4 border-t border-border bg-surface py-2",
          trimOnSmall && "max-lg:hidden",
        )}
      >
        {[House, WalletMinimal, ReceiptText, CircleUserRound].map((Icon, i) => (
          <span
            key={i}
            className={cn("flex justify-center", i === 0 ? "text-fg" : "text-fg-muted")}
          >
            <Icon className="size-4" />
          </span>
        ))}
      </div>
    </Screen>
  );
}

export function Bubble({
  children,
  out,
  time,
  className,
}: {
  children: React.ReactNode;
  out?: boolean;
  time: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-fit max-w-[88%] rounded-xl px-2.5 py-1.5 text-[0.75rem] leading-snug text-[#111b21]",
        out ? "ml-auto rounded-tr-sm bg-[#d9fdd3]" : "rounded-tl-sm bg-white",
        className,
      )}
    >
      {children}
      <span className="ml-2 inline-flex items-center gap-0.5 align-bottom text-[0.5625rem] text-[#667781]">
        {time}
        {out && <CheckCheck className="size-3 text-[#53bdeb]" />}
      </span>
    </div>
  );
}

/** A BANJEE chat in WhatsApp's familiar colours. */
export function ChatFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "select-none overflow-hidden rounded-2xl border border-black/5 bg-[#efeae2]",
        className,
      )}
    >
      <div className="flex items-center gap-2 bg-[#075e54] px-3 py-2 text-white">
        <span className="flex size-6 items-center justify-center rounded-full bg-[#0a7a4e] text-[0.625rem] font-semibold">
          B
        </span>
        <span className="text-[0.75rem] font-medium">BANJEE</span>
      </div>
      <div className="space-y-1.5 p-2.5">{children}</div>
    </div>
  );
}

/** Wallets screen: both balances, how to add Naira, and where the USDC lives. */
export function WalletMock({ className }: { className?: string }) {
  return (
    <Screen className={cn("mx-auto w-full max-w-[19.5rem]", className)}>
      <p className={cn(t.title, "px-3.5 pb-2 pt-4")}>Wallets</p>
      <div className="mx-2.5 rounded-xl bg-surface px-3 pb-2.5 pt-3">
        <p className={cn(t.label, "flex items-center gap-1.5")}>
          <CurrencyLogo currency="ngn" size={14} /> Naira · Available
        </p>
        <p className={cn(t.amount, "text-[1.25rem]")}>₦125,000.00</p>
        <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2">
          <div>
            <p className={t.meta}>Add Naira · Wema Bank</p>
            <p className="text-[0.8125rem] font-semibold tabular-nums tracking-wide text-fg">
              781 234 5690
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-1 text-[0.625rem] font-medium text-fg">
            <Copy className="size-2.5" /> Copy
          </span>
        </div>
      </div>
      <div className="mx-2.5 mt-2.5 rounded-xl bg-surface px-3 py-3">
        <p className={cn(t.label, "flex items-center gap-1.5")}>
          <CurrencyLogo currency="usdc" size={14} /> USDC · Total
        </p>
        <p className={cn(t.amount, "text-[1.25rem]")}>
          820.00{" "}
          <span className="text-[0.6875rem] font-medium tracking-normal text-fg-muted">USDC</span>
        </p>
      </div>
      <p className="px-3.5 pb-1.5 pt-3 text-[0.6875rem] font-medium text-fg">By network</p>
      <div className="mx-2.5 mb-3 divide-y divide-border overflow-hidden rounded-xl bg-surface">
        {(
          [
            ["stellar", "Stellar", "GDQN…QWER", "790.00"],
            ["celo", "Celo", "0x71C7…976F", "30.00"],
          ] as const
        ).map(([network, name, addr, amount]) => (
          <div key={name} className="flex items-center gap-2.5 px-3 py-2.5">
            <UsdcOnNetwork network={network} size={28} />
            <div className="min-w-0 flex-1">
              <p className={t.row}>{name}</p>
              <p className="flex items-center gap-1 font-mono text-[0.625rem] text-fg-muted">
                <QrCode className="size-2.5" /> {addr}
              </p>
            </div>
            <p className={cn(t.row, "tabular-nums")}>{amount}</p>
          </div>
        ))}
      </div>
    </Screen>
  );
}
