"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BadgeCheck,
  FileText,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Pencil,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { PageHeader, SectionHeader } from "@/components/ui/page-header";
import { ListGroup, ListRow, IconTile } from "@/components/ui/list";
import { SummaryList } from "@/components/ui/summary-list";
import { Segmented } from "@/components/ui/segmented";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { PIN_LENGTH, PIN_MIN, PinPad } from "@/components/ui/pin-pad";
import { Avatar } from "@/components/user/avatar";
import { InstallAppRow } from "@/components/shared/install-app";
import { CurrencyLogo, Illustration, WhatsAppLogo } from "@/components/ui/brand-image";
import { tierLabel } from "@/components/user/kyc-tiers";
import { Modal } from "@/components/ui/modal";
import { Notice } from "@/components/ui/notice";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useTheme, type ThemePreference } from "@/components/shared/theme-provider";
import { usePayoutAccounts, useProfile, useRewards, useToken } from "@/hooks/use-api";
import { useSignOut } from "@/hooks/use-sign-out";
import { api } from "@/lib/api-client";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { friendlyError } from "@/lib/errors";
import { formatAccountNumber } from "@/lib/format";
import { newPinProblem } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { SUPPORT_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { useAuthStore } from "@/store/auth";

export default function AccountPage() {
  const user = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const [pinOpen, setPinOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);

  const profile = useProfile();
  const rewards = useRewards();
  const name = user?.fullName ?? user?.username ?? "Your account";
  const tier = profile.data?.kycTier ?? user?.kycTier ?? 0;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Account" />

      <div className="mb-8 flex items-center gap-4 px-1">
        <Avatar src={user?.avatarUrl} name={name} className="size-16" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-heading font-semibold text-fg">
            <span className="truncate">{name}</span>
            {tier >= 1 && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />}
          </p>
          <p className="truncate text-small text-fg-muted">
            {[user?.username && `@${user.username}`, user?.phone].filter(Boolean).join(" · ")}
          </p>
          <Badge tone={tier >= 2 ? "success" : tier === 1 ? "primary" : "neutral"} className="mt-1.5">
            {tierLabel(tier)}
          </Badge>
        </div>
        <Link
          href="/profile/edit"
          className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "shrink-0")}
        >
          <Pencil aria-hidden />
          Edit
        </Link>
      </div>

      <div className="space-y-8">
        <section aria-labelledby="profile-title">
          <SectionHeader
            id="profile-title"
            title="Profile"
            action={
              <Link
                href="/profile/edit"
                className="flex h-8 items-center px-1 text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
              >
                Edit profile
              </Link>
            }
          />
          <SummaryList
            items={[
              { label: "Full name", value: user?.fullName ?? "—" },
              { label: "Username", value: user?.username ? `@${user.username}` : "—" },
              { label: "Phone", value: user?.phone ?? "—" },
              { label: "Email", value: user?.email ?? "Not added" },
            ]}
          />
        </section>

        <section aria-labelledby="verification-title">
          <SectionHeader id="verification-title" title="Verification & rewards" />
          <ListGroup>
            <ListRow
              href="/profile/verification"
              leading={<IllustrationTile name="jewel" />}
              title="Identity verification"
              subtitle={
                tier >= 2
                  ? "Fully verified. Highest limits unlocked"
                  : tier === 1
                    ? "Add your NIN to reach Tier 2"
                    : "Verify your BVN for higher limits"
              }
              trailing={<Badge tone={tier >= 1 ? "primary" : "warning"}>{tierLabel(tier)}</Badge>}
              chevron
            />
            <ListRow
              href="/rewards"
              leading={<IllustrationTile name="gift" />}
              title="BANJEE Points"
              subtitle="Streaks, milestones and referrals"
              trailing={
                rewards.data ? (
                  <span className="text-body font-semibold tabular-nums text-fg">
                    {rewards.data.balance.toLocaleString()} pts
                  </span>
                ) : undefined
              }
              chevron
            />
          </ListGroup>
        </section>

        <SavedBanks />

        <StatementSection />

        <section aria-labelledby="security-title">
          <SectionHeader id="security-title" title="Security" />
          <ListGroup>
            <ListRow
              onClick={() => setPinOpen(true)}
              leading={
                <IconTile>
                  <KeyRound />
                </IconTile>
              }
              title="Change PIN"
              subtitle="Used to log in and approve payments"
              chevron
            />
            <ListRow
              href="/forgot-pin"
              leading={
                <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-surface-2">
                  <WhatsAppLogo size={22} />
                </span>
              }
              title="Forgot your PIN?"
              subtitle="Reset it securely in WhatsApp"
              chevron
            />
            <ListRow
              onClick={() => setDevicesOpen(true)}
              leading={
                <IconTile>
                  <MonitorSmartphone />
                </IconTile>
              }
              title="Log out of all devices"
              subtitle="Ends every portal session, including this one"
              chevron
            />
          </ListGroup>
        </section>

        <AppearanceSection />

        <section aria-labelledby="help-title">
          <SectionHeader id="help-title" title="Help" />
          <ListGroup>
            <ListRow
              href={whatsappLink(SUPPORT_MESSAGE)}
              external
              leading={
                <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-surface-2">
                  <WhatsAppLogo size={22} />
                </span>
              }
              title="Chat with support"
              subtitle="On WhatsApp"
              chevron
            />
            <ListRow
              href={`mailto:${SUPPORT_EMAIL}`}
              external
              leading={<IllustrationTile name="mail" />}
              title="Email us"
              subtitle={SUPPORT_EMAIL}
              chevron
            />
          </ListGroup>
        </section>

        {/* Legal lives here, like an app's About screen — not as a page footer. */}
        <section aria-labelledby="about-title">
          <SectionHeader id="about-title" title="About" />
          <ListGroup>
            <InstallAppRow />
            <ListRow
              href="/legal/terms"
              leading={
                <IconTile>
                  <FileText />
                </IconTile>
              }
              title="Terms of Service"
              chevron
            />
            <ListRow
              href="/legal/privacy"
              leading={
                <IconTile>
                  <ShieldCheck />
                </IconTile>
              }
              title="Privacy Policy"
              chevron
            />
            <ListRow
              href="/legal/risk"
              leading={
                <IconTile>
                  <TriangleAlert />
                </IconTile>
              }
              title="Risk Disclosure"
              subtitle="BANJEE is not a bank"
              chevron
            />
          </ListGroup>
        </section>

        <Button variant="danger" size="lg" className="w-full" onClick={() => void signOut()}>
          <LogOut aria-hidden />
          Log out
        </Button>
      </div>

      {pinOpen && <ChangePinSheet onClose={() => setPinOpen(false)} />}
      {devicesOpen && <SignOutEverywhereSheet onClose={() => setDevicesOpen(false)} />}
    </div>
  );
}

function IllustrationTile({ name }: { name: React.ComponentProps<typeof Illustration>["name"] }) {
  return (
    <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-surface-2">
      <Illustration name={name} size={22} />
    </span>
  );
}

function SavedBanks() {
  const { data, isPending, isError } = usePayoutAccounts();
  return (
    <section aria-labelledby="banks-title">
      <SectionHeader
        id="banks-title"
        title="Saved bank accounts"
        action={
          data?.length ? (
            <Link
              href="/send?asset=ngn"
              className="flex h-8 items-center px-1 text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
            >
              Send
            </Link>
          ) : undefined
        }
      />
      {isPending ? (
        <RowsSkeleton rows={1} />
      ) : isError ? (
        <Notice tone="error">We couldn&apos;t load your saved accounts. Try again later.</Notice>
      ) : !data?.length ? (
        <div className="rounded-panel bg-surface px-4 py-4 text-small text-fg-muted">
          No saved accounts yet. Accounts you save in WhatsApp will show here.
        </div>
      ) : (
        <ListGroup>
          {data.map((b) => (
            <ListRow
              key={`${b.id}-${b.accountNumber}`}
              leading={<CurrencyLogo currency="ngn" size={40} />}
              title={b.accountName}
              subtitle={`${b.bankName} · ${formatAccountNumber(b.accountNumber)}`}
              trailing={
                b.isDefault ? (
                  <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-micro font-medium text-fg-muted">
                    Default
                  </span>
                ) : undefined
              }
            />
          ))}
        </ListGroup>
      )}
    </section>
  );
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function StatementSection() {
  const token = useToken();
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return isoDate(d);
  });
  const [to, setTo] = useState(() => isoDate(new Date()));
  const [loading, setLoading] = useState<"csv" | "pdf" | null>(null);
  const invalid = !from || !to || from > to;

  const download = async (format: "csv" | "pdf") => {
    if (!token || invalid) return;
    setLoading(format);
    try {
      const blob = await api.downloadStatement(token, { from, to, format });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `banjee-statement-${from}-to-${to}.${format}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Statement downloaded");
    } catch (err) {
      toast.error(friendlyError(err, "statement"));
    } finally {
      setLoading(null);
    }
  };

  return (
    <section id="statements" aria-labelledby="statements-title" className="scroll-mt-6">
      <SectionHeader id="statements-title" title="Statements" />
      <div className="rounded-panel bg-surface p-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="date"
            label="From"
            value={from}
            max={to}
            onChange={(e) => setFrom(e.target.value)}
          />
          <Input
            type="date"
            label="To"
            value={to}
            min={from}
            max={isoDate(new Date())}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        {invalid && (
          <p className="mt-2 text-small text-danger">The start date must be before the end date.</p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            disabled={invalid || loading !== null}
            loading={loading === "pdf"}
            onClick={() => void download("pdf")}
          >
            Download PDF
          </Button>
          <Button
            variant="secondary"
            disabled={invalid || loading !== null}
            loading={loading === "csv"}
            onClick={() => void download("csv")}
          >
            Download CSV
          </Button>
        </div>
      </div>
    </section>
  );
}

function AppearanceSection() {
  const { preference, setPreference } = useTheme();
  return (
    <section aria-labelledby="appearance-title">
      <SectionHeader id="appearance-title" title="Appearance" />
      <Segmented<ThemePreference>
        label="Theme"
        value={preference}
        onChange={setPreference}
        options={[
          { value: "system", label: "System" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
    </section>
  );
}

type PinStep = "current" | "new" | "confirm";

const PIN_STEP_COPY: Record<PinStep, { title: string; description: string }> = {
  current: { title: "Enter your current PIN", description: "To confirm it's you." },
  new: {
    title: "Choose a new PIN",
    description: "4 digits. Avoid repeats and runs like 1111 or 1234.",
  },
  confirm: { title: "Confirm your new PIN", description: "Enter the new PIN again." },
};

function ChangePinSheet({ onClose }: { onClose: () => void }) {
  const token = useToken();
  const signOut = useSignOut();
  const [step, setStep] = useState<PinStep>("current");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const value = step === "current" ? currentPin : step === "new" ? newPin : confirmPin;
  const setValue = step === "current" ? setCurrentPin : step === "new" ? setNewPin : setConfirmPin;

  const advance = async (entered: string) => {
    if (entered.length < PIN_MIN || submitting) return;
    setError(null);

    if (step === "current") {
      setStep("new");
      return;
    }

    if (step === "new") {
      const problem =
        entered === currentPin
          ? "Your new PIN must be different from your current one."
          : newPinProblem(entered);
      if (problem) {
        setNewPin("");
        setError(problem);
        return;
      }
      setConfirmPin("");
      setStep("confirm");
      return;
    }

    if (entered !== newPin) {
      setConfirmPin("");
      setError("PINs don't match. Try again.");
      return;
    }
    if (!token) return;

    setSubmitting(true);
    try {
      await api.changePin(token, currentPin, newPin);
      toast.success("PIN changed. Log in with your new PIN.");
      // The backend ends every session when the PIN changes.
      await signOut();
    } catch (err) {
      setSubmitting(false);
      const message = friendlyError(err, "change-pin");
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      setStep("current");
      setError(message);
    }
  };

  const back = () => {
    setError(null);
    if (step === "confirm") {
      setNewPin("");
      setConfirmPin("");
      setStep("new");
    } else if (step === "new") {
      setCurrentPin("");
      setNewPin("");
      setStep("current");
    }
  };

  const stepIndex = step === "current" ? 0 : step === "new" ? 1 : 2;

  return (
    <Modal
      open
      onClose={onClose}
      title="Change PIN"
      description="You'll be logged out everywhere and asked to log in again. It's the same PIN you use in WhatsApp."
    >
      <div className="pb-2 pt-4">
        <div className="mb-4 flex justify-center gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1 rounded-full transition-all",
                i === stepIndex ? "w-6 bg-primary" : i < stepIndex ? "w-3 bg-primary/50" : "w-3 bg-surface-3",
              )}
            />
          ))}
        </div>
        <div className="text-center" aria-live="polite">
          <p className="text-heading font-semibold text-fg">{PIN_STEP_COPY[step].title}</p>
          <p className="mt-0.5 text-small text-fg-muted">{PIN_STEP_COPY[step].description}</p>
        </div>
        <PinPad
          key={step}
          className="mt-3"
          label={PIN_STEP_COPY[step].title}
          value={value}
          length={step === "current" ? undefined : PIN_LENGTH}
          onChange={(v) => {
            setValue(v);
            if (error) setError(null);
          }}
          onComplete={(v) => void advance(v)}
          error={error}
          disabled={submitting}
        />
        <div className="mt-5 flex gap-2">
          {step !== "current" && (
            <Button variant="secondary" size="lg" className="flex-1" onClick={back} disabled={submitting}>
              Back
            </Button>
          )}
          {step !== "confirm" && (
            <Button
              size="lg"
              className="flex-1"
              disabled={value.length < (step === "current" ? PIN_MIN : PIN_LENGTH)}
              onClick={() => void advance(value)}
            >
              Continue
            </Button>
          )}
          {step === "confirm" && (
            <Button size="lg" className="flex-1" loading={submitting} disabled={value.length < newPin.length} onClick={() => void advance(value)}>
              Change PIN
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function SignOutEverywhereSheet({ onClose }: { onClose: () => void }) {
  const token = useToken();
  const signOut = useSignOut();
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    if (!token) return;
    setLoading(true);
    try {
      await api.logoutAll(token);
      toast.success("Logged out of all devices");
      await signOut();
    } catch (err) {
      toast.error(friendlyError(err, "sign-out-all"));
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Log out of all devices?"
      description="Every browser and installed app using your BANJEE portal will be logged out, including this one. WhatsApp isn't affected."
    >
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="lg" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button size="lg" loading={loading} onClick={() => void confirm()}>
          Log out everywhere
        </Button>
      </div>
    </Modal>
  );
}
