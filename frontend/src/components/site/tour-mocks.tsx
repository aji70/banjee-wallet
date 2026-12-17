import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Dices,
  Landmark,
  RotateCcw,
  Share2,
  Smartphone,
  Tv,
  Wifi,
  XCircle,
  Zap,
} from "lucide-react";
import { CurrencyLogo, UsdcOnNetwork } from "@/components/ui/brand-image";
import { ActivityRow, Screen, Tile, t } from "@/components/site/product-mocks";
import { cn } from "@/lib/utils";

/*
 * One screen per step of the send, receive and bills flows, for the product
 * tour's step-through demos. Scaled-down replicas of the app's screens; names
 * and amounts are examples. Each screen is a fixed height so stepping through a
 * flow doesn't move the page.
 */

function StepScreen({
  title,
  back = true,
  children,
}: {
  title?: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Screen className="mx-auto w-full max-w-[19.5rem]">
      <div className="flex h-[25rem] flex-col">
        {title && (
          <div className="flex items-center gap-1.5 px-3 pb-2 pt-4">
            {back && <ChevronLeft className="size-4 text-fg-muted" />}
            <p className={t.title}>{title}</p>
          </div>
        )}
        {children}
      </div>
    </Screen>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mx-3.5 mb-1 mt-3 text-[0.6875rem] font-medium text-fg">{children}</p>;
}

function Input({
  children,
  active,
  large,
}: {
  children: React.ReactNode;
  active?: boolean;
  large?: boolean;
}) {
  return (
    <div
      className={cn(
        "mx-2.5 flex items-center gap-1 rounded-lg border bg-surface px-2.5 tabular-nums text-fg",
        large ? "h-11 text-[1.125rem] font-semibold" : "h-9 text-[0.75rem]",
        active ? "border-primary" : "border-border-strong",
      )}
    >
      {children}
    </div>
  );
}

function Verified({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-2.5 mt-1.5 flex items-center gap-1 rounded-md bg-success-soft px-2 py-1 text-[0.625rem] font-medium text-success">
      <CheckCircle2 className="size-3" /> {children}
    </p>
  );
}

function PrimaryButton({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-auto p-2.5">
      <div className="flex h-9 items-center justify-center rounded-lg bg-primary text-[0.75rem] font-medium text-primary-fg">
        {children}
      </div>
    </div>
  );
}

function Options({
  items,
}: {
  items: { icon: React.ReactNode; title: string; subtitle: string; active?: boolean }[];
}) {
  return (
    <div className="mx-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface">
      {items.map((item) => (
        <div
          key={item.title}
          className={cn("flex items-center gap-2.5 px-3 py-2.5", item.active && "bg-primary-soft/60")}
        >
          {item.icon}
          <div className="min-w-0 flex-1">
            <p className={t.row}>{item.title}</p>
            <p className={cn(t.label, "truncate")}>{item.subtitle}</p>
          </div>
          <ChevronRight className="size-3.5 text-fg-muted" />
        </div>
      ))}
    </div>
  );
}

function Summary({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mx-2.5 divide-y divide-border rounded-xl bg-surface px-3 text-[0.6875rem]">
      {rows.map(([k, v], i) => (
        <div key={k} className="flex justify-between gap-3 py-2">
          <dt className="text-fg-muted">{k}</dt>
          <dd
            className={cn(
              "text-right tabular-nums text-fg",
              i === rows.length - 1 ? "font-semibold" : "font-medium",
            )}
          >
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ReviewAmount({ label, amount }: { label: string; amount: string }) {
  return (
    <div className="py-3 text-center">
      <p className={t.label}>{label}</p>
      <p className="text-[1.375rem] font-semibold tabular-nums tracking-tight text-fg">{amount}</p>
    </div>
  );
}

function PinEntry({ what }: { what: string }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ""];
  return (
    <StepScreen title="Enter your PIN">
      <p className={cn(t.label, "px-3.5")}>{what}</p>
      <div className="mt-5 flex justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="size-2.5 rounded-full bg-fg" />
        ))}
      </div>
      <div className="mx-auto mt-auto grid w-[80%] grid-cols-3 gap-1.5 pb-4">
        {keys.map((k, i) => (
          <span
            key={i}
            className={cn(
              "flex h-9 items-center justify-center rounded-full text-[0.9375rem] font-medium tabular-nums text-fg",
              k && "bg-surface",
            )}
          >
            {k}
          </span>
        ))}
      </div>
    </StepScreen>
  );
}

function Result({
  title,
  detail,
  rows,
  children,
}: {
  title: string;
  detail: string;
  rows?: [string, string][];
  children?: React.ReactNode;
}) {
  return (
    <StepScreen>
      <div className="flex flex-col items-center px-4 pb-4 pt-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="size-6" />
        </span>
        <p className="mt-3 text-[0.9375rem] font-semibold text-fg">{title}</p>
        <p className={cn(t.label, "mt-0.5")}>{detail}</p>
      </div>
      {children}
      {rows && <Summary rows={rows} />}
      <PrimaryButton>Done</PrimaryButton>
    </StepScreen>
  );
}

/* ─── Send: Naira to a bank account ──────────────────────────────────────── */

export const sendScreens = {
  wallet: (
    <StepScreen title="Send">
      <p className={cn(t.label, "px-3.5 pb-2")}>What do you want to send?</p>
      <Options
        items={[
          {
            icon: <CurrencyLogo currency="ngn" size={28} />,
            title: "Naira to a bank account",
            subtitle: "From Naira or USDC · usually arrives in minutes",
            active: true,
          },
          {
            icon: <CurrencyLogo currency="usdc" size={28} />,
            title: "USDC to a person or wallet",
            subtitle: "Username, phone or wallet address",
          },
        ]}
      />
    </StepScreen>
  ),
  recipient: (
    <StepScreen title="Send to a bank account">
      <Label>Bank</Label>
      <Input>GTBank</Input>
      <Label>Account number</Label>
      <Input active>012 345 6789</Input>
      <Verified>AMAKA EZE</Verified>
      <PrimaryButton>Continue</PrimaryButton>
    </StepScreen>
  ),
  amount: (
    <StepScreen title="How much?">
      <p className={cn(t.label, "px-3.5")}>To AMAKA EZE · GTBank</p>
      <Label>Amount</Label>
      <Input active large>
        <span className="text-fg-muted">₦</span>15,000
      </Input>
      <Label>Pay from</Label>
      <div className="mx-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface">
        {(
          [
            [<CurrencyLogo key="n" currency="ngn" size={22} />, "Naira", "₦125,400.00", true],
            [<UsdcOnNetwork key="u" network="stellar" size={22} />, "USDC · Stellar", "790.00 USDC", false],
          ] as const
        ).map(([icon, name, balance, active]) => (
          <div key={name} className="flex items-center gap-2.5 px-3 py-2">
            {icon}
            <div className="flex-1">
              <p className={t.row}>{name}</p>
              <p className={t.meta}>{balance}</p>
            </div>
            <span
              className={cn(
                "size-3.5 rounded-full border",
                active ? "border-[4px] border-primary" : "border-border-strong",
              )}
            />
          </div>
        ))}
      </div>
      <PrimaryButton>Review</PrimaryButton>
    </StepScreen>
  ),
  review: (
    <StepScreen title="Review transfer">
      <ReviewAmount label="You're sending" amount="₦15,000.00" />
      <Summary
        rows={[
          ["To", "AMAKA EZE"],
          ["Bank", "GTBank"],
          ["Account number", "012 345 6789"],
          ["Pay from", "Naira"],
          ["Total", "₦15,000.00"],
        ]}
      />
      <PrimaryButton>Confirm and send</PrimaryButton>
    </StepScreen>
  ),
  confirm: <PinEntry what="To send ₦15,000.00 to AMAKA EZE" />,
  complete: (
    <Result
      title="Transfer complete"
      detail="₦15,000.00 sent to AMAKA EZE"
      rows={[
        ["Bank", "GTBank"],
        ["Reference", "TX-8F2K41"],
      ]}
    />
  ),
};

/* ─── Receive: USDC ───────────────────────────────────────────────────────── */

/** A deterministic QR-like pattern. Illustrative only — it doesn't encode anything. */
function QrIllustration() {
  const n = 21;
  const finder = (x: number, y: number) =>
    [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const finderOn = (x: number, y: number) => {
    const lx = x % (n - 7) === x ? x : x - (n - 7);
    const ly = y % (n - 7) === y ? y : y - (n - 7);
    const d = Math.max(Math.abs(lx - 3), Math.abs(ly - 3));
    return d !== 2;
  };
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const on = finder(x, y) ? finderOn(x, y) : ((x * 7 + y * 13 + x * y) % 5) < 2;
      if (on) cells.push([x, y]);
    }
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-28" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#111" />
      ))}
    </svg>
  );
}

export const receiveScreens = {
  choose: (
    <StepScreen title="Receive">
      <p className={cn(t.label, "px-3.5 pb-2")}>What do you want to receive?</p>
      <div className="mx-2.5 grid grid-cols-2 gap-1 rounded-lg bg-surface p-1">
        <span className="flex h-8 items-center justify-center gap-1.5 text-[0.75rem] font-medium text-fg-muted">
          <CurrencyLogo currency="ngn" size={14} /> Naira
        </span>
        <span className="flex h-8 items-center justify-center gap-1.5 rounded-md bg-bg text-[0.75rem] font-medium text-fg">
          <CurrencyLogo currency="usdc" size={14} /> USDC
        </span>
      </div>
      <Label>Network</Label>
      <div className="mx-2.5 grid grid-cols-2 gap-1.5">
        {(["stellar", "celo"] as const).map((network) => (
          <span
            key={network}
            className={cn(
              "flex h-10 items-center gap-2 rounded-lg border px-2.5 text-[0.75rem] font-medium text-fg",
              network === "stellar" ? "border-primary bg-primary-soft/60" : "border-border bg-surface",
            )}
          >
            <UsdcOnNetwork network={network} size={20} />
            {network === "stellar" ? "Stellar" : "Celo"}
          </span>
        ))}
      </div>
    </StepScreen>
  ),
  details: (
    <StepScreen title="Receive">
      <div className="mx-2.5 mt-1 flex flex-col items-center rounded-xl bg-surface px-3 py-4">
        <div className="rounded-lg bg-white p-1.5">
          <QrIllustration />
        </div>
        <p className={cn(t.label, "mt-3")}>Your Stellar address</p>
        <p className="mt-0.5 break-all text-center font-mono text-[0.625rem] leading-relaxed text-fg">
          GDQN7J4K…L2VX3QWER
        </p>
      </div>
      <p className="mx-2.5 mt-2.5 rounded-md bg-warning-soft px-2.5 py-1.5 text-[0.625rem] font-medium text-warning">
        Only send USDC on Stellar to this address.
      </p>
    </StepScreen>
  ),
  share: (
    <StepScreen title="Receive">
      <div className="mx-2.5 mt-1 rounded-xl bg-surface px-3 py-3">
        <p className={t.label}>Your Stellar address</p>
        <p className="mt-0.5 font-mono text-[0.6875rem] text-fg">GDQN7J4K…L2VX3QWER</p>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <span className="flex h-8 items-center justify-center gap-1 rounded-lg bg-primary text-[0.6875rem] font-medium text-primary-fg">
            <CheckCircle2 className="size-3" /> Copied
          </span>
          <span className="flex h-8 items-center justify-center gap-1 rounded-lg bg-surface-2 text-[0.6875rem] font-medium text-fg">
            <Share2 className="size-3" /> Share
          </span>
        </div>
      </div>
      <div className="mx-2.5 mt-2.5 flex items-center justify-between rounded-xl bg-surface px-3 py-2.5">
        <div>
          <p className={t.label}>From a BANJEE user? Share your username</p>
          <p className={cn(t.row, "mt-0.5")}>@tolu</p>
        </div>
        <Copy className="size-3.5 text-fg-muted" />
      </div>
    </StepScreen>
  ),
  received: (
    <StepScreen title="Activity" back={false}>
      <div className="mx-2.5 mt-1 divide-y divide-border overflow-hidden rounded-xl bg-surface">
        <ActivityRow
          icon={<ArrowDownLeft />}
          title="USDC received"
          subtitle="From @chidi · Stellar"
          amount="+25.00 USDC"
          time="Just now"
          positive
          highlight
        />
        <ActivityRow
          icon={<Smartphone />}
          title="Airtime"
          subtitle="MTN · 0803 123 4567"
          amount="−₦1,000.00"
          time="9:41 AM"
        />
        <ActivityRow
          icon={<Landmark />}
          title="Bank transfer"
          subtitle="To Amaka Eze · GTBank"
          amount="−₦15,000.00"
          time="8:02 AM"
        />
      </div>
    </StepScreen>
  ),
};

/* ─── Bills: prepaid electricity ─────────────────────────────────────────── */

const billServices = [
  { label: "Airtime", Icon: Smartphone },
  { label: "Data", Icon: Wifi },
  { label: "TV", Icon: Tv },
  { label: "Power", Icon: Zap },
  { label: "Betting", Icon: Dices },
];

function ServicePicker({ active }: { active?: string }) {
  return (
    <div className="mx-2.5 grid grid-cols-5 gap-1.5">
      {billServices.map(({ label, Icon }) => (
        <span
          key={label}
          className={cn(
            "flex flex-col items-center gap-1 rounded-lg border py-2 text-[0.625rem] font-medium [&_svg]:size-3.5",
            label === active
              ? "border-primary bg-primary-soft text-primary-soft-fg"
              : "border-transparent bg-surface text-fg-muted",
          )}
        >
          <Icon />
          {label}
        </span>
      ))}
    </div>
  );
}

export const billScreens = {
  bills: (
    <StepScreen title="Pay bills">
      <ServicePicker active="Power" />
      <p className={cn(t.label, "mx-3.5 mt-4")}>
        Airtime and data for every network, TV subscriptions, electricity tokens and postpaid
        bills, and betting wallet top-ups.
      </p>
    </StepScreen>
  ),
  provider: (
    <StepScreen title="Electricity">
      <p className={cn(t.label, "px-3.5 pb-2")}>Choose your electricity company</p>
      <Options
        items={["Ikeja Electric", "Eko Electric", "Abuja Electric"].map((name, i) => ({
          icon: (
            <Tile>
              <Zap />
            </Tile>
          ),
          title: name,
          subtitle: "Prepaid or postpaid",
          active: i === 0,
        }))}
      />
    </StepScreen>
  ),
  details: (
    <StepScreen title="Electricity">
      <Label>Electricity company</Label>
      <Input>Ikeja Electric · Prepaid</Input>
      <Label>Meter number</Label>
      <Input active>4501 2345 678</Input>
      <Verified>ADAEZE OKONKWO</Verified>
      <PrimaryButton>Continue</PrimaryButton>
    </StepScreen>
  ),
  amount: (
    <StepScreen title="Electricity">
      <p className={cn(t.label, "px-3.5")}>Ikeja Electric · ADAEZE OKONKWO</p>
      <Label>Amount</Label>
      <Input active large>
        <span className="text-fg-muted">₦</span>5,000
      </Input>
      <p className="mx-3.5 mt-1 text-[0.625rem] text-fg-muted">About 3.61 USDC</p>
      <Label>Pay from</Label>
      <div className="mx-2.5 flex items-center gap-2.5 rounded-xl bg-surface px-3 py-2">
        <UsdcOnNetwork network="stellar" size={22} />
        <div className="flex-1">
          <p className={t.row}>USDC · Stellar</p>
          <p className={t.meta}>790.00 USDC</p>
        </div>
        <span className="size-3.5 rounded-full border-[4px] border-primary" />
      </div>
      <PrimaryButton>Review</PrimaryButton>
    </StepScreen>
  ),
  review: (
    <StepScreen title="Review electricity payment">
      <ReviewAmount label="Ikeja Electric · Prepaid token" amount="₦5,000.00" />
      <Summary
        rows={[
          ["Meter", "4501 2345 678"],
          ["Name", "ADAEZE OKONKWO"],
          ["Pay from", "USDC · Stellar"],
          ["Total", "3.61 USDC"],
        ]}
      />
      <PrimaryButton>Buy token</PrimaryButton>
    </StepScreen>
  ),
  pay: <PinEntry what="To buy a ₦5,000.00 Ikeja Electric token" />,
  confirmation: (
    <Result title="Token ready" detail="₦5,000.00 · Ikeja Electric">
      <div className="mx-2.5 mb-2.5 rounded-xl bg-surface px-3 py-2.5 text-center">
        <p className={t.label}>Your electricity token</p>
        <p className="mt-0.5 font-mono text-[0.875rem] font-semibold tracking-wider text-fg">
          1234 5678 9012 3456 7890
        </p>
      </div>
    </Result>
  ),
};

/* ─── Activity ────────────────────────────────────────────────────────────── */

const statuses = {
  completed: { label: "Completed", Icon: CheckCircle2, className: "text-success" },
  processing: { label: "Processing", Icon: Clock, className: "text-warning" },
  failed: { label: "Failed", Icon: XCircle, className: "text-danger" },
  reversed: { label: "Reversed", Icon: RotateCcw, className: "text-fg-muted" },
} as const;

export type MockStatus = keyof typeof statuses;

export function MockStatusText({ status }: { status: MockStatus }) {
  const { label, Icon, className } = statuses[status];
  return (
    <span className={cn("inline-flex items-center gap-1 font-medium", className)}>
      <Icon className="size-[1em]" /> {label}
    </span>
  );
}

/** The Activity list beside one transaction's full record. */
export function ActivityMock() {
  const rows: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    amount: string;
    status: MockStatus;
    active?: boolean;
  }[] = [
    {
      icon: <Landmark />,
      title: "Bank transfer",
      subtitle: "To Amaka Eze · GTBank",
      amount: "−₦15,000.00",
      status: "processing",
    },
    {
      icon: <ArrowUpRight />,
      title: "USDC sent",
      subtitle: "To @chidi · Stellar",
      amount: "−10.00 USDC",
      status: "completed",
      active: true,
    },
    {
      icon: <Tv />,
      title: "TV subscription",
      subtitle: "DStv · Compact",
      amount: "−₦15,700.00",
      status: "failed",
    },
    {
      icon: <Landmark />,
      title: "Bank transfer",
      subtitle: "To Ifeanyi Obi · Access Bank",
      amount: "−₦8,000.00",
      status: "reversed",
    },
  ];

  const record: [string, React.ReactNode][] = [
    ["Status", <MockStatusText key="s" status="completed" />],
    ["To", "@chidi"],
    ["Asset", "USDC · Stellar"],
    ["Date", "16 Sep 2026, 9:41 AM"],
    ["Reference", <span key="r" className="font-mono">TX-8F2K41</span>],
  ];

  return (
    <div aria-hidden className="grid select-none gap-4 sm:grid-cols-[1.15fr_1fr] sm:items-start">
      <Screen>
        <p className={cn(t.title, "px-3.5 pb-2 pt-4")}>Activity</p>
        <div className="mx-2.5 mb-2.5 divide-y divide-border overflow-hidden rounded-xl bg-surface">
          {rows.map((r) => (
            <div
              key={r.title + r.amount}
              className={cn("flex items-center gap-2.5 px-3 py-2.5", r.active && "bg-primary-soft/60")}
            >
              <Tile>{r.icon}</Tile>
              <div className="min-w-0 flex-1">
                <p className={cn(t.row, "truncate")}>{r.title}</p>
                <p className={cn(t.label, "truncate")}>{r.subtitle}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className={cn(t.row, "tabular-nums")}>{r.amount}</p>
                <p className="text-[0.625rem]">
                  <MockStatusText status={r.status} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </Screen>
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex flex-col items-center border-b border-border px-4 pb-4 pt-5">
          <Tile>
            <ArrowUpRight />
          </Tile>
          <p className="mt-2 text-[0.6875rem] text-fg-muted">USDC sent</p>
          <p className="text-[1.25rem] font-semibold tabular-nums tracking-tight text-fg">
            −10.00 USDC
          </p>
        </div>
        <dl className="divide-y divide-border px-4 text-[0.6875rem]">
          {record.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2">
              <dt className="text-fg-muted">{k}</dt>
              <dd className="font-medium text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
