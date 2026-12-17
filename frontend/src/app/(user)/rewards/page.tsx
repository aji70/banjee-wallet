"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Flame, UserPlus } from "lucide-react";
import { PageHeader, SectionHeader } from "@/components/ui/page-header";
import { Illustration, WhatsAppLogo, type IllustrationName } from "@/components/ui/brand-image";
import { Button } from "@/components/ui/button";
import { WaveCard } from "@/components/ui/wave-card";
import { Badge, type BadgeTone } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTile, ListGroup, ListRow } from "@/components/ui/list";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Segmented } from "@/components/ui/segmented";
import { RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { useReferrals, useRewardHistory, useRewards, useToken } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { friendlyError } from "@/lib/errors";
import { formatNgnWhole, formatRelative } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import type { ReferralItem, RewardReason, RewardsSummary } from "@/types";

const points = (n: number) => n.toLocaleString("en-NG");

export default function RewardsPage() {
  const rewards = useRewards();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="BANJEE Points"
        description="Earn points for showing up, transacting and inviting friends."
        back="/profile"
      />

      {rewards.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-panel" />
          <Skeleton className="h-32 rounded-panel" />
          <Skeleton className="h-48 rounded-panel" />
        </div>
      ) : rewards.isError ? (
        <Notice
          tone="error"
          title="We couldn't load your points"
          action={
            <Button variant="secondary" size="sm" onClick={() => void rewards.refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(rewards.error, "load")}
        </Notice>
      ) : (
        <div className="space-y-8">
          <BalanceHero data={rewards.data} />
          <div className="grid gap-4 md:grid-cols-2">
            <StreakCard data={rewards.data} />
            <MilestoneCard data={rewards.data} />
          </div>
          <ReferralCard data={rewards.data} />
          {rewards.data.referral.canApplyCode && <ApplyCodeCard />}
          <WaysToEarn data={rewards.data} />
          <Activity />
        </div>
      )}
    </div>
  );
}

function BalanceHero({ data }: { data: RewardsSummary }) {
  return (
    <WaveCard as="section" tone="brand" aria-label="Points balance" className="rounded-sheet p-5">
      <Illustration
        name="star"
        size={112}
        className="pointer-events-none absolute -right-5 -top-5 rotate-12 opacity-90"
      />
      <p className="text-small opacity-80">Your balance</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-display font-semibold tabular-nums">{points(data.balance)}</span>
        <span className="text-body font-medium opacity-80">pts</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-small">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-1">
          <Illustration name="jewel" size={14} />
          {points(data.lifetimePoints)} earned all time
        </span>
        {data.streak.checkedInToday && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-1">
            <Illustration name="heart" size={14} />
            Checked in today · +{data.streak.dailyPoints}
          </span>
        )}
      </div>
    </WaveCard>
  );
}

function StreakCard({ data }: { data: RewardsSummary }) {
  const { current, longest, nextBonus } = data.streak;
  // A rolling week that ends on today's position in the streak.
  const filledToday = Math.min(current, 7);
  const toGo = nextBonus ? nextBonus.days - current : 0;

  return (
    <section aria-labelledby="streak-title" className="rounded-panel bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="streak-title" className="flex items-center gap-2 text-heading font-semibold text-fg">
          <Flame className="size-[18px] text-warning" aria-hidden />
          Login streak
        </h2>
        <span className="text-small text-fg-muted">Best: {longest} days</span>
      </div>
      <p className="mt-2 text-display font-semibold tabular-nums text-fg">
        {current}
        <span className="ml-1.5 text-body font-medium text-fg-muted">
          {current === 1 ? "day" : "days"}
        </span>
      </p>
      <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label={`${current}-day streak`}>
        {Array.from({ length: 7 }).map((_, i) => {
          const lit = i < filledToday;
          return (
            <li
              key={i}
              className={cn(
                "flex aspect-square items-center justify-center rounded-control transition-colors",
                lit ? "bg-warning-soft text-warning" : "bg-surface-2 text-fg-muted/50",
              )}
            >
              <Flame className={cn("size-4", lit && "fill-current")} aria-hidden />
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex items-start gap-2 text-small text-fg-muted">
        <Illustration name="flag" size={18} className="mt-px" />
        <span>
        {nextBonus ? (
          <>
            {toGo === 1 ? "Come back tomorrow" : `${toGo} more days`} for a{" "}
            <span className="font-medium text-fg">+{nextBonus.points}</span> {nextBonus.days}-day bonus.
          </>
        ) : (
          <>You&apos;ve unlocked every streak bonus. Keep it going for daily points.</>
        )}
        </span>
      </p>
    </section>
  );
}

function MilestoneCard({ data }: { data: RewardsSummary }) {
  const { completed, nextMilestone, milestones, qualifyingAmountNgn } = data.transactions;
  const previous = [...milestones].reverse().find((m) => m.achieved)?.count ?? 0;
  const pct = nextMilestone
    ? Math.round(((completed - previous) / (nextMilestone.count - previous)) * 100)
    : 100;

  return (
    <section aria-labelledby="milestone-title" className="rounded-panel bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="milestone-title" className="flex items-center gap-2 text-heading font-semibold text-fg">
          <Illustration name="medal-gold" size={18} />
          Transaction milestones
        </h2>
      </div>
      <p className="mt-2 text-display font-semibold tabular-nums text-fg">
        {completed}
        <span className="ml-1.5 text-body font-medium text-fg-muted">
          {nextMilestone ? `of ${nextMilestone.count}` : "completed"}
        </span>
      </p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-surface-3"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Progress to next milestone"
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-4 grid grid-cols-6 gap-1">
        {milestones.map((m, i) => (
          <li
            key={m.count}
            className="flex flex-col items-center gap-1 text-center"
            title={`${m.count} transactions · +${points(m.points)} points`}
          >
            <Illustration
              name={medalFor(i, milestones.length)}
              size={30}
              className={cn(!m.achieved && "opacity-30 grayscale")}
            />
            <span
              className={cn(
                "text-micro font-medium tabular-nums",
                m.achieved ? "text-fg" : "text-fg-muted",
              )}
            >
              {m.count}
            </span>
            <span className="sr-only">{m.achieved ? "achieved" : "not yet"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-small text-fg-muted">
        {nextMilestone ? (
          <>
            <span className="font-medium text-fg">+{points(nextMilestone.points)}</span> at{" "}
            {nextMilestone.count} transactions. Counts transfers, sales and bills of{" "}
            {formatNgnWhole(qualifyingAmountNgn)} or more.
          </>
        ) : (
          "Every milestone unlocked. Legend."
        )}
      </p>
    </section>
  );
}

/** Bronze for the first third of the ladder, silver for the middle, gold for the top. */
function medalFor(index: number, total: number): IllustrationName {
  const third = total / 3;
  return index < third ? "medal-bronze" : index < third * 2 ? "medal-silver" : "medal-gold";
}

function ReferralCard({ data }: { data: RewardsSummary }) {
  const r = data.referral;
  const link =
    typeof window === "undefined" ? "" : `${window.location.origin}/register?ref=${r.code}`;
  const message = `Join me on BANJEE, the easiest way to hold Naira and USDC. Sign up with my code ${r.code} and we both earn points: ${link}`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Join me on BANJEE", text: message, url: link });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };

  return (
    <section aria-labelledby="referral-title">
      <SectionHeader id="referral-title" title="Invite friends" />
      <WaveCard className="p-4">
        <div className="flex items-start gap-3">
          <Illustration name="gift" size={44} />
          <div className="min-w-0">
            <p className="text-body font-semibold text-fg">
              Get {points(r.referrerPoints)} points for every friend
            </p>
            <p className="mt-0.5 text-small text-fg-muted">
              They get {points(r.refereePoints)} too, once they complete their first transaction.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-control border border-dashed border-border-strong bg-surface-2 py-2 pl-4 pr-2">
          <div className="min-w-0 flex-1">
            <p className="text-micro text-fg-muted">Your code</p>
            <p className="font-mono text-title font-semibold tracking-[0.2em] text-fg">{r.code}</p>
          </div>
          <CopyButton value={r.code} label="Copy code" copiedMessage="Referral code copied" iconOnly />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button onClick={() => void share()}>
            <Illustration name="paper-rocket" size={18} />
            Share invite
          </Button>
          <CopyButton
            value={link}
            label="Copy link"
            copiedMessage="Invite link copied"
            size="md"
          />
        </div>

        <dl className="mt-4 grid grid-cols-3 divide-x divide-border rounded-control bg-surface-2 py-2 text-center">
          <div>
            <dt className="text-micro text-fg-muted">Joined</dt>
            <dd className="text-heading font-semibold tabular-nums text-fg">{r.pending + r.rewarded}</dd>
          </div>
          <div>
            <dt className="text-micro text-fg-muted">Qualified</dt>
            <dd className="text-heading font-semibold tabular-nums text-fg">{r.rewarded}</dd>
          </div>
          <div>
            <dt className="text-micro text-fg-muted">Points earned</dt>
            <dd className="text-heading font-semibold tabular-nums text-fg">{points(r.pointsEarned)}</dd>
          </div>
        </dl>

        <ol className="mt-4 space-y-2.5">
          {[
            "Share your code or invite link.",
            "Your friend signs up with it.",
            `They complete a transaction of ${formatNgnWhole(data.transactions.qualifyingAmountNgn)} or more, and you both get paid.`,
          ].map((text, i) => (
            <li key={i} className="flex gap-3 text-small text-fg-muted">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-micro font-medium text-fg">
                {i + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>

        {r.referredBy && (
          <p className="mt-4 text-small text-fg-muted">
            You were invited by <span className="font-medium text-fg">{r.referredBy}</span>.
          </p>
        )}
      </WaveCard>
      <a
        href={whatsappLink("How do BANJEE Points work?")}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex items-center gap-1.5 px-1 text-small text-fg-muted hover:text-fg"
      >
        <WhatsAppLogo size={16} />
        Questions? Ask BANJEE on WhatsApp
      </a>
    </section>
  );
}

function ApplyCodeCard() {
  const token = useToken();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const apply = async () => {
    if (!token || code.length < 4) return;
    setSaving(true);
    setError(null);
    try {
      const next = await api.applyReferralCode(token, code);
      queryClient.setQueryData(["rewards", token], next);
      void queryClient.invalidateQueries({ queryKey: ["reward-history"] });
      toast.success("Referral code added");
    } catch (err) {
      setError(friendlyError(err, "referral"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="apply-code-title" className="rounded-panel bg-surface p-4">
      <h2 id="apply-code-title" className="flex items-center gap-2 text-heading font-semibold text-fg">
        <Illustration name="like" size={20} />
        Did a friend invite you?
      </h2>
      <p className="mt-0.5 text-small text-fg-muted">
        Add their code within 7 days of signing up to get your bonus.
      </p>
      <form
        className="mt-3 flex items-start gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void apply();
        }}
      >
        <Input
          aria-label="Friend's referral code"
          placeholder="e.g. ADA7K2QF"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={code}
          error={error ?? undefined}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16))}
          className="font-mono tracking-widest"
        />
        <Button type="submit" size="lg" className="h-12" loading={saving} disabled={code.length < 4}>
          Apply
        </Button>
      </form>
    </section>
  );
}

function WaysToEarn({ data }: { data: RewardsSummary }) {
  const ways = [
    {
      icon: "like" as IllustrationName,
      title: "Create your account",
      subtitle: "A welcome bonus, once",
      pts: `+${data.signupPoints}`,
    },
    {
      icon: "heart" as IllustrationName,
      title: "Open BANJEE every day",
      subtitle: `Bonuses at ${data.streak.bonuses.map((b) => b.days).join(", ")} days in a row`,
      pts: `+${data.streak.dailyPoints}/day`,
    },
    {
      icon: "medal-gold" as IllustrationName,
      title: "Hit transaction milestones",
      subtitle: data.transactions.milestones.map((m) => m.count).join(" · "),
      pts: `up to +${points(Math.max(...data.transactions.milestones.map((m) => m.points)))}`,
    },
    {
      icon: "gift" as IllustrationName,
      title: "Invite friends",
      subtitle: "When they make their first transaction",
      pts: `+${points(data.referral.referrerPoints)}`,
    },
  ];
  return (
    <section aria-labelledby="earn-title">
      <SectionHeader id="earn-title" title="Ways to earn" />
      <ListGroup>
        {ways.map((w) => (
          <ListRow
            key={w.title}
            leading={
              <span className="flex size-10 items-center justify-center rounded-full bg-surface-2">
                <Illustration name={w.icon} size={24} />
              </span>
            }
            title={w.title}
            subtitle={w.subtitle}
            trailing={<span className="text-small font-semibold text-success">{w.pts}</span>}
          />
        ))}
      </ListGroup>
    </section>
  );
}

const REASON_ILLUSTRATION: Record<RewardReason, IllustrationName> = {
  SIGNUP: "like",
  DAILY_CHECK_IN: "heart",
  STREAK_BONUS: "flag",
  TRANSACTION_MILESTONE: "medal-gold",
  REFERRAL_REFERRER: "gift",
  REFERRAL_REFEREE: "gift",
  ADJUSTMENT: "star",
};

const REFERRAL_STATUS: Record<ReferralItem["status"], { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Waiting for first transaction", tone: "warning" },
  REWARDED: { label: "Rewarded", tone: "success" },
  REJECTED: { label: "Not eligible", tone: "neutral" },
};

function Activity() {
  const [tab, setTab] = useState<"history" | "referrals">("history");
  const history = useRewardHistory();
  const referrals = useReferrals();

  return (
    <section aria-labelledby="points-activity-title">
      <SectionHeader id="points-activity-title" title="Activity" />
      <Segmented
        label="Points activity"
        value={tab}
        onChange={setTab}
        options={[
          { value: "history", label: "Points history" },
          { value: "referrals", label: "Referrals" },
        ]}
        className="mb-3"
      />

      {tab === "history" ? (
        history.isPending ? (
          <RowsSkeleton rows={4} />
        ) : history.isError ? (
          <Notice tone="error">{friendlyError(history.error, "load")}</Notice>
        ) : !history.data.length ? (
          <EmptyState
            illustration={<Illustration name="star" size={56} />}
            title="No points yet"
            description="Your first points will show up here."
          />
        ) : (
          <ListGroup>
            {history.data.map((item) => (
              <ListRow
                key={item.id}
                leading={
                  <span className="flex size-10 items-center justify-center rounded-full bg-surface-2">
                    <Illustration name={REASON_ILLUSTRATION[item.reason]} size={24} />
                  </span>
                }
                title={item.label}
                subtitle={formatRelative(item.createdAt)}
                trailing={
                  <span
                    className={cn(
                      "text-body font-semibold tabular-nums",
                      item.points >= 0 ? "text-success" : "text-danger",
                    )}
                  >
                    {item.points >= 0 ? "+" : ""}
                    {points(item.points)}
                  </span>
                }
              />
            ))}
          </ListGroup>
        )
      ) : referrals.isPending ? (
        <RowsSkeleton rows={3} />
      ) : referrals.isError ? (
        <Notice tone="error">{friendlyError(referrals.error, "load")}</Notice>
      ) : !referrals.data.length ? (
        <EmptyState
          illustration={<Illustration name="gift" size={56} />}
          title="No referrals yet"
          description="Friends who sign up with your code will show up here."
        />
      ) : (
        <ListGroup>
          {referrals.data.map((ref) => (
            <ListRow
              key={ref.id}
              leading={
                <IconTile>
                  <UserPlus />
                </IconTile>
              }
              title={ref.name}
              subtitle={
                ref.status === "REJECTED" && ref.rejectionReason
                  ? ref.rejectionReason
                  : `Joined ${formatRelative(ref.createdAt)}`
              }
              trailing={<Badge tone={REFERRAL_STATUS[ref.status].tone}>{REFERRAL_STATUS[ref.status].label}</Badge>}
            />
          ))}
        </ListGroup>
      )}
    </section>
  );
}
