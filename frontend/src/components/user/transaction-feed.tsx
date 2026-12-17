"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Dices,
  ExternalLink,
  Landmark,
  RotateCcw,
  Smartphone,
  Tv,
  Zap,
} from "lucide-react";
import { IconTile } from "@/components/ui/list";
import { Modal } from "@/components/ui/modal";
import { Notice } from "@/components/ui/notice";
import { Segmented } from "@/components/ui/segmented";
import { StatusBadge, StatusText } from "@/components/ui/status-badge";
import { SummaryList, type SummaryItem } from "@/components/ui/summary-list";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import {
  activityReference,
  describeActivity,
  isIncoming,
  legLabel,
  statusExplanation,
  type ActivityDisplay,
  type ActivityIcon,
} from "@/lib/activity-display";
import { Illustration, NetworkLogo, NetworkName, WhatsAppLogo } from "@/components/ui/brand-image";
import { groupActivityItems, type ActivityGroup } from "@/lib/group-activity";
import { formatDateTime, formatRelative, formatTime, formatTxDate } from "@/lib/format";
import { SUPPORT_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { usePrefsStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types";

const icons: Record<ActivityIcon, React.ElementType> = {
  in: ArrowDownLeft,
  out: ArrowUpRight,
  bank: Landmark,
  phone: Smartphone,
  swap: ArrowLeftRight,
  refund: RotateCcw,
  power: Zap,
  tv: Tv,
  betting: Dices,
};

type DirectionFilter = "all" | "in" | "out";
type NetworkFilter = "all" | "stellar" | "celo";

type Row = { group: ActivityGroup; display: ActivityDisplay };

/**
 * Activity list grouped by day, with a detail sheet. Used on Home (compact),
 * the Activity page (with filters) and the admin customer view.
 */
export function TransactionFeed({
  items,
  emptyHint,
  lastUpdatedAt,
  limit,
  filters = true,
  emptyAction,
}: {
  items: Transaction[];
  emptyHint?: string;
  /** Epoch ms or ISO — when the feed was last fetched. */
  lastUpdatedAt?: string | number | null;
  /** Show only the most recent N groups (no date headings). */
  limit?: number;
  filters?: boolean;
  emptyAction?: React.ReactNode;
}) {
  const hideBalances = usePrefsStore((s) => s.hideBalances);
  const [selected, setSelected] = useState<Row | null>(null);
  const [direction, setDirection] = useState<DirectionFilter>("all");
  const [network, setNetwork] = useState<NetworkFilter>("all");

  const rows = useMemo<Row[]>(() => {
    const filtered = items.filter((tx) => {
      if (network !== "all" && tx.network !== network) return false;
      if (direction === "in" && !isIncoming(tx)) return false;
      if (direction === "out" && isIncoming(tx)) return false;
      return true;
    });
    const groups = groupActivityItems(filtered);
    return (limit ? groups.slice(0, limit) : groups).map((group) => ({
      group,
      display: describeActivity(group),
    }));
  }, [items, network, direction, limit]);

  const byDate = useMemo(() => {
    const map = new Map<string, Row[]>();
    for (const row of rows) {
      const key = formatTxDate(row.group.createdAt);
      map.set(key, [...(map.get(key) ?? []), row]);
    }
    return [...map.entries()];
  }, [rows]);

  const hasNetworks = useMemo(() => items.some((tx) => tx.network), [items]);

  if (!items.length) {
    return (
      <div className="rounded-panel bg-surface">
        <EmptyState
          illustration={<Illustration name="paper-rocket" size={56} />}
          title="No transactions yet"
          description={
            emptyHint ??
            "Transfers, sales and bill payments — airtime, data, TV, electricity and betting — you make here or in WhatsApp will show up here."
          }
          action={emptyAction}
        />
      </div>
    );
  }

  const list = (entries: Row[]) => (
    <ul className="divide-y divide-border overflow-hidden rounded-panel bg-surface">
      {entries.map((row) => (
        <ActivityRow
          key={row.group.id}
          row={row}
          hidden={hideBalances}
          onOpen={() => setSelected(row)}
        />
      ))}
    </ul>
  );

  return (
    <>
      {filters && !limit && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <Segmented
            label="Direction"
            size="sm"
            className="sm:w-72"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "all", label: "All" },
              { value: "in", label: "Money in" },
              { value: "out", label: "Money out" },
            ]}
          />
          {hasNetworks && (
            <Segmented
              label="Network"
              size="sm"
              className="sm:w-60"
              value={network}
              onChange={setNetwork}
              options={[
                { value: "all", label: "All" },
                { value: "stellar", label: "Stellar", icon: <NetworkLogo network="stellar" size={14} /> },
                { value: "celo", label: "Celo", icon: <NetworkLogo network="celo" size={14} /> },
              ]}
            />
          )}
        </div>
      )}

      {lastUpdatedAt != null && !limit && (
        <p className="mb-2 px-1 text-micro text-fg-muted">
          Updated {formatRelative(new Date(lastUpdatedAt).toISOString())}
        </p>
      )}

      {rows.length === 0 ? (
        <div className="rounded-panel bg-surface">
          <EmptyState
            title="Nothing matches these filters"
            description="Try a different direction or network."
          />
        </div>
      ) : limit ? (
        list(rows)
      ) : (
        <div className="space-y-5">
          {byDate.map(([date, entries]) => (
            <section key={date} aria-label={date}>
              <h3 className="mb-2 px-1 text-small font-medium text-fg-muted">{date}</h3>
              {list(entries)}
            </section>
          ))}
        </div>
      )}

      <ActivityDetail row={selected} hidden={hideBalances} onClose={() => setSelected(null)} />
    </>
  );
}

function ActivityRow({
  row,
  hidden,
  onOpen,
}: {
  row: Row;
  hidden: boolean;
  onOpen: () => void;
}) {
  const { group, display } = row;
  const Icon = icons[display.icon];
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/60 focus-visible:bg-surface-2 focus-visible:outline-offset-[-2px] active:bg-surface-2"
      >
        <IconTile>
          <Icon />
        </IconTile>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-medium text-fg">{display.title}</span>
          <span className="mt-0.5 block truncate text-small text-fg-muted">
            {display.subtitle}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span
            className={cn(
              "text-body font-medium tabular-nums",
              display.direction === "in" ? "text-success" : "text-fg",
            )}
          >
            {hidden ? "••••" : display.amount}
          </span>
          {group.status === "success" ? (
            <span className="text-micro text-fg-muted">{formatTime(group.createdAt)}</span>
          ) : (
            <StatusText status={group.status} slow={display.slow} />
          )}
        </span>
      </button>
    </li>
  );
}

function ActivityDetail({
  row,
  hidden,
  onClose,
}: {
  row: Row | null;
  hidden: boolean;
  onClose: () => void;
}) {
  if (!row) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const { group, display } = row;
  const primary = group.legs[group.legs.length - 1] ?? group.legs[0]!;
  const reference = activityReference(group);
  const network = group.legs.map((l) => l.network).find(Boolean);
  const explorer = group.legs.map((l) => l.txUrl).find(Boolean);
  const explanation = statusExplanation(group, display.slow);
  const Icon = icons[display.icon];

  const details: SummaryItem[] = [
    { label: "Status", value: <StatusBadge status={group.status} slow={display.slow} /> },
  ];
  if (display.party) details.push({ label: display.party.label, value: display.party.value });
  if (display.secondaryAmount) {
    details.push({
      label: display.icon === "swap" ? "Paid out" : "Value",
      value: hidden ? "••••" : display.secondaryAmount,
    });
  }
  if (network) details.push({ label: "Network", value: <NetworkName network={network} /> });
  details.push({ label: "Date", value: formatDateTime(group.createdAt) });
  if (reference) {
    details.push({
      label: "Reference",
      value: (
        <span className="inline-flex items-center gap-1">
          <span className="break-all font-mono text-small">{reference}</span>
          <CopyButton iconOnly value={reference} label="Copy reference" copiedMessage="Reference copied" className="-my-2 -mr-2" />
        </span>
      ),
    });
  }

  const supportText = `${SUPPORT_MESSAGE}\nReference: ${reference ?? primary.id}`;

  return (
    <Modal open onClose={onClose} title="Transaction details">
      <div className="flex flex-col items-center pb-5 pt-1 text-center">
        <IconTile className="size-12 [&_svg]:size-5">
          <Icon />
        </IconTile>
        <p className="mt-3 text-small text-fg-muted">{display.title}</p>
        <p
          className={cn(
            "mt-0.5 text-amount font-semibold tabular-nums",
            display.direction === "in" ? "text-success" : "text-fg",
          )}
        >
          {hidden ? "••••" : display.amount}
        </p>
      </div>

      {explanation && (
        <Notice
          tone={explanation.tone}
          title={explanation.title}
          className="mb-3"
          action={
            explanation.tone === "warning" || explanation.tone === "error" ? (
              <a
                href={whatsappLink(supportText)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "link", size: "sm" }), "gap-1.5")}
              >
                <WhatsAppLogo size={16} />
                Contact support
              </a>
            ) : undefined
          }
        >
          {explanation.body}
        </Notice>
      )}

      <SummaryList items={details} className="bg-surface-2/60" />

      {group.legs.length > 1 && (
        <div className="mt-4">
          <p className="mb-2 px-1 text-small font-medium text-fg">Steps</p>
          <ol className="space-y-2 px-1">
            {group.legs.map((leg, i) => (
              <li key={leg.id} className="flex items-start gap-3 text-small">
                <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-micro text-fg-muted">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 text-fg">
                  {legLabel(leg, group.kind)}
                  <span className="mt-0.5 flex items-center gap-2 text-micro text-fg-muted">
                    {formatTime(leg.createdAt)}
                    <StatusText status={leg.status} />
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {explorer && (
        <a
          href={explorer}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "secondary", size: "md" }), "mt-4 w-full")}
        >
          View on blockchain explorer
          <ExternalLink aria-hidden />
        </a>
      )}
    </Modal>
  );
}
