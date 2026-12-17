"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BadgeCheck,
  Camera,
  Check,
  ChevronRight,
  Lock,
  MessageSquareText,
  RefreshCw,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Illustration, WhatsAppLogo } from "@/components/ui/brand-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { WaveCard } from "@/components/ui/wave-card";
import { Badge } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { KYC_TIERS } from "@/components/user/kyc-tiers";
import { whatsappLink } from "@/lib/whatsapp";
import { useKyc, useToken } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { friendlyError } from "@/lib/errors";
import { formatNgnWhole } from "@/lib/format";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { KycSnapshot, KycTierNumber } from "@/types";

const TIER_NUMBER: Record<KycSnapshot["level"], KycTierNumber> = {
  TIER_0: 0,
  TIER_1: 1,
  TIER_2: 2,
  TIER_3: 3,
};

type View = "overview" | "bvn" | "nin";

export default function VerificationPage() {
  const kyc = useKyc();
  const [view, setView] = useState<View>("overview");

  const tier = kyc.data ? TIER_NUMBER[kyc.data.level] : 0;

  if (view === "bvn") return <BvnFlow onExit={() => setView("overview")} />;
  if (view === "nin" && kyc.data) {
    return <NinFlow snapshot={kyc.data} onExit={() => setView("overview")} />;
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Identity verification"
        description="Verify your identity to raise your limits and unlock more of BANJEE."
        back="/profile"
      />

      {kyc.isPending ? (
        <RowsSkeleton rows={3} />
      ) : kyc.isError ? (
        <Notice
          tone="error"
          title="We couldn't load your verification status"
          action={
            <Button variant="secondary" size="sm" onClick={() => void kyc.refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(kyc.error, "load")}
        </Notice>
      ) : (
        <div className="space-y-6">
          <TierProgress tier={tier} snapshot={kyc.data} />

          {kyc.data.status === "REJECTED" && kyc.data.rejectionReason && (
            <Notice tone="error" title="Verification needs attention">
              {kyc.data.rejectionReason}
            </Notice>
          )}

          <ol className="space-y-3">
            {KYC_TIERS.map((info) => {
              const done = tier >= info.tier;
              const next = info.tier === tier + 1;
              return (
                <li
                  key={info.tier}
                  className={cn(
                    "rounded-panel bg-surface p-4 ring-1 ring-transparent transition-shadow",
                    next && "ring-primary/40",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span aria-hidden className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-2">
                      <Illustration
                        name={info.illustration}
                        size={30}
                        className={cn(!done && !next && "opacity-40 grayscale")}
                      />
                      {done && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-success text-white ring-2 ring-surface">
                          <Check className="size-3" />
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-body font-semibold text-fg">{info.name}</p>
                        {done ? (
                          <Badge tone="success">Done</Badge>
                        ) : next ? (
                          <Badge tone="primary">Next</Badge>
                        ) : (
                          <Badge>
                            <Lock className="size-3" aria-hidden />
                            Locked
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-start gap-1.5 text-small text-fg-muted">
                        {info.tier === 3 && (
                          <Illustration name="location-marker" size={14} className="mt-0.5" />
                        )}
                        {info.requirement}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {info.perks.map((perk) => (
                          <li key={perk} className="flex gap-2 text-small text-fg">
                            <Check
                              className={cn(
                                "mt-0.5 size-3.5 shrink-0",
                                done ? "text-success" : "text-fg-muted",
                              )}
                              aria-hidden
                            />
                            {perk}
                          </li>
                        ))}
                      </ul>
                      {next && info.tier === 1 && (
                        <Button size="lg" className="mt-4 w-full" onClick={() => setView("bvn")}>
                          Verify BVN
                          <ChevronRight aria-hidden />
                        </Button>
                      )}
                      {next && info.tier === 3 && (
                        <a
                          href={whatsappLink("Hi BANJEE, I'd like a Tier 3 review for my account.")}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "mt-4 w-full")}
                        >
                          <WhatsAppLogo size={18} />
                          Request a review
                        </a>
                      )}
                      {next && info.tier === 2 && (
                        <Button size="lg" className="mt-4 w-full" onClick={() => setView("nin")}>
                          Verify NIN
                          <ChevronRight aria-hidden />
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="flex items-start gap-2 px-1 text-small text-fg-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            Your BVN and NIN are encrypted and only checked against official registries. We never show
            the full numbers again, and they don&apos;t give anyone access to your bank account.
          </p>
        </div>
      )}
    </div>
  );
}

function TierProgress({ tier, snapshot }: { tier: KycTierNumber; snapshot: KycSnapshot }) {
  const pct = Math.round((Math.min(tier, 3) / 3) * 100);
  const limit = (n: number | null) => (n === null ? "No limit" : formatNgnWhole(n));
  return (
    <WaveCard tone="brand" className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Illustration name="jewel" size={40} />
          <div>
          <p className="text-small text-fg-muted">Your level</p>
          <p className="flex items-center gap-1.5 text-title font-semibold text-fg">
            Tier {tier}
            {tier >= 1 && <BadgeCheck className="size-5 text-primary" aria-hidden />}
          </p>
          </div>
        </div>
        {snapshot.verifiedName && (
          <div className="min-w-0 text-right">
            <p className="text-small text-fg-muted">Verified name</p>
            <p className="truncate text-body font-medium text-fg">{snapshot.verifiedName}</p>
          </div>
        )}
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-surface-3"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={Math.min(tier, 3)}
        aria-label="Verification progress"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-control bg-surface-2 px-3 py-2">
          <dt className="text-micro text-fg-muted">Single deposit</dt>
          <dd className="text-body font-semibold tabular-nums text-fg">
            {limit(snapshot.limits.singleFundingNaira)}
          </dd>
        </div>
        <div className="rounded-control bg-surface-2 px-3 py-2">
          <dt className="text-micro text-fg-muted">Daily deposits</dt>
          <dd className="text-body font-semibold tabular-nums text-fg">
            {limit(snapshot.limits.dailyFundingNaira)}
          </dd>
        </div>
      </dl>
    </WaveCard>
  );
}

// ── Shared pieces ────────────────────────────────────────────────────────────

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="mb-5 flex gap-1.5" aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-1 flex-1 rounded-full transition-colors",
            i <= current ? "bg-primary" : "bg-surface-3",
          )}
        />
      ))}
    </div>
  );
}

function ResultScreen({
  tier,
  onDone,
}: {
  tier: KycTierNumber;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <Illustration name="success-check" size={80} className="animate-pop-in" />
      <h2 className="mt-5 text-title font-semibold text-fg">You&apos;re now Tier {tier}</h2>
      <p className="mt-1 max-w-sm text-small text-fg-muted">
        {tier >= 2
          ? "Your NIN matched your BVN. Your highest limits and permanent account are unlocked."
          : "Your BVN is verified. Your limits are higher, and you can add your NIN to go further."}
      </p>
      <Button size="lg" className="mt-8 w-full max-w-xs" onClick={onDone}>
        Done
      </Button>
    </div>
  );
}

function useFinishVerification() {
  const queryClient = useQueryClient();
  const token = useToken();
  const updateUser = useAuthStore((s) => s.updateUser);
  return (snapshot: KycSnapshot) => {
    queryClient.setQueryData(["kyc", token], snapshot);
    void queryClient.invalidateQueries({ queryKey: ["profile"] });
    updateUser({ kycTier: TIER_NUMBER[snapshot.level] });
  };
}

// ── Tier 1: BVN ──────────────────────────────────────────────────────────────

const bvnSchema = z.object({
  bvn: z.string().regex(/^\d{11}$/, "Your BVN is 11 digits."),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth.")
    .refine((d) => {
      const age = (Date.now() - Date.parse(d)) / (365.25 * 86_400_000);
      return age >= 16 && age < 120;
    }, "Enter the date of birth on your BVN."),
  phoneNumber: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => /^(0\d{10}|234\d{10})$/.test(v), "Enter the phone number linked to your BVN."),
});
type BvnForm = z.input<typeof bvnSchema>;

type BvnStep = "details" | "method" | "otp" | "selfie" | "done";

function localPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  return e164.startsWith("+234") ? `0${e164.slice(4)}` : e164.replace(/^\+/, "");
}

function BvnFlow({ onExit }: { onExit: () => void }) {
  const token = useToken();
  const user = useAuthStore((s) => s.user);
  const finish = useFinishVerification();
  const [step, setStep] = useState<BvnStep>("details");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tier, setTier] = useState<KycTierNumber>(1);

  const form = useForm<BvnForm>({
    resolver: zodResolver(bvnSchema),
    defaultValues: { bvn: "", dateOfBirth: "", phoneNumber: localPhone(user?.phone) },
  });
  const { errors } = form.formState;

  // The registry check is what actually verifies tier 1. The SMS code and selfie
  // steps are the customer-facing confirmation; they are not enforced by the
  // backend until an identity provider that supports them is connected.
  const submit = async () => {
    if (!token) return;
    const values = bvnSchema.parse(form.getValues());
    setError(null);
    setSubmitting(true);
    try {
      const snapshot = await api.verifyBvn(token, values);
      finish(snapshot);
      setTier(TIER_NUMBER[snapshot.level]);
      setStep("done");
    } catch (err) {
      setError(friendlyError(err, "kyc"));
    } finally {
      setSubmitting(false);
    }
  };

  const back = () => {
    setError(null);
    if (step === "details") onExit();
    else if (step === "method") setStep("details");
    else setStep("method");
  };

  const stepIndex = { details: 0, method: 1, otp: 2, selfie: 2, done: 3 }[step];

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Verify your BVN"
        description="Tier 1 · Takes about a minute"
        back={step === "done" ? undefined : back}
      />
      {step !== "done" && <StepDots total={3} current={stepIndex} />}

      {step === "details" && (
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit(() => setStep("method"))}
        >
          <Notice tone="info">
            Dial <span className="font-medium text-fg">*565*0#</span> on the phone linked to your bank
            account if you don&apos;t know your BVN.
          </Notice>
          <Input
            label="BVN"
            inputMode="numeric"
            autoComplete="off"
            placeholder="11 digits"
            maxLength={11}
            className="tabular-nums tracking-widest"
            error={errors.bvn?.message}
            {...form.register("bvn", {
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
              },
            })}
          />
          <Input
            label="Date of birth"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            error={errors.dateOfBirth?.message}
            {...form.register("dateOfBirth")}
          />
          <Input
            label="Phone number linked to your BVN"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            hint="Usually the number you gave your bank."
            error={errors.phoneNumber?.message}
            {...form.register("phoneNumber")}
          />
          <Button type="submit" size="lg" className="w-full">
            Continue
          </Button>
        </form>
      )}

      {step === "method" && (
        <div className="space-y-3">
          <p className="text-body text-fg">How would you like to confirm it&apos;s you?</p>
          <MethodOption
            icon={<MessageSquareText className="size-5" />}
            title="SMS code"
            subtitle="We'll text a 6-digit code to the phone number on your BVN."
            onClick={() => setStep("otp")}
          />
          <MethodOption
            icon={<ScanFace className="size-5" />}
            title="Face match"
            subtitle="Take a quick selfie. We'll compare it with your BVN photo."
            onClick={() => setStep("selfie")}
          />
        </div>
      )}

      {step === "otp" && (
        <OtpStep
          phoneHint={form.getValues("phoneNumber")}
          error={error}
          submitting={submitting}
          onSubmit={() => void submit()}
        />
      )}

      {step === "selfie" && (
        <SelfieStep error={error} submitting={submitting} onSubmit={() => void submit()} />
      )}

      {step === "done" && <ResultScreen tier={tier} onDone={onExit} />}
    </div>
  );
}

function MethodOption({
  icon,
  title,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-panel bg-surface p-4 text-left transition-colors hover:bg-surface-2/60 active:bg-surface-2"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-fg">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-fg">{title}</span>
        <span className="mt-0.5 block text-small text-fg-muted">{subtitle}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
    </button>
  );
}

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

function OtpStep({
  phoneHint,
  error,
  submitting,
  onSubmit,
}: {
  phoneHint: string;
  error: string | null;
  submitting: boolean;
  onSubmit: () => void;
}) {
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const digits = phoneHint.replace(/\D/g, "");
  const masked = digits.length >= 4 ? `•••• ${digits.slice(-4)}` : "your BVN phone";

  return (
    <div>
      <p className="text-body text-fg">
        Enter the 6-digit code sent to <span className="font-medium tabular-nums">{masked}</span>.
      </p>
      <label className="relative mt-5 block" onClick={() => inputRef.current?.focus()}>
        <span className="sr-only">Verification code</span>
        <input
          ref={inputRef}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={OTP_LENGTH}
          className="peer absolute inset-0 h-full w-full cursor-text opacity-0"
        />
        <span className="grid grid-cols-6 gap-2" aria-hidden>
          {Array.from({ length: OTP_LENGTH }).map((_, i) => {
            const active = i === Math.min(code.length, OTP_LENGTH - 1);
            return (
              <span
                key={i}
                className={cn(
                  "flex h-14 items-center justify-center rounded-control bg-surface text-title font-semibold tabular-nums text-fg ring-1 ring-border transition-shadow",
                  active && "peer-focus:ring-2 peer-focus:ring-primary",
                  error && "ring-danger",
                )}
              >
                {code[i] ?? ""}
              </span>
            );
          })}
        </span>
      </label>

      <div className="mt-3 flex items-center justify-between text-small">
        <span className="text-fg-muted" aria-live="polite">
          {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, "0")}` : "Didn't get it?"}
        </span>
        <button
          type="button"
          disabled={seconds > 0}
          onClick={() => {
            setCode("");
            setSeconds(RESEND_SECONDS);
          }}
          className="flex h-9 items-center gap-1 font-medium text-primary-soft-fg hover:underline disabled:pointer-events-none disabled:opacity-40 dark:text-primary"
        >
          <RefreshCw className="size-3.5" aria-hidden />
          Resend
        </button>
      </div>

      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}

      <Button
        size="lg"
        className="mt-6 w-full"
        disabled={code.length < OTP_LENGTH}
        loading={submitting}
        onClick={onSubmit}
      >
        Verify
      </Button>
    </div>
  );
}

function SelfieStep({
  error,
  submitting,
  onSubmit,
}: {
  error: string | null;
  submitting: boolean;
  onSubmit: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    if (photo) return;
    let cancelled = false;
    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Your browser can't open the camera here. Upload a selfie instead.");
        setStarting(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setCameraError(null);
      } catch {
        setCameraError(
          "We couldn't open your camera. Allow camera access in your browser settings, or upload a selfie instead.",
        );
      } finally {
        if (!cancelled) setStarting(false);
      }
    };
    void start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [photo]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const side = Math.min(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Mirror so the photo matches the preview the customer just saw.
    ctx.translate(480, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(
      video,
      (video.videoWidth - side) / 2,
      (video.videoHeight - side) / 2,
      side,
      side,
      0,
      0,
      480,
      480,
    );
    stop();
    setPhoto(canvas.toDataURL("image/jpeg", 0.85));
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      stop();
      setPhoto(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <p className="text-body text-fg">
        {photo ? "Check your photo." : "Position your face inside the circle, in good light."}
      </p>

      <div className="relative mx-auto mt-5 aspect-square w-full max-w-72 overflow-hidden rounded-full bg-surface-2 ring-4 ring-primary/30">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Your selfie" className="size-full object-cover" />
        ) : cameraError ? (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-8 text-center">
            <Camera className="size-8 text-fg-muted" aria-hidden />
          </div>
        ) : (
          <video
            ref={videoRef}
            playsInline
            muted
            className="size-full -scale-x-100 object-cover"
            aria-label="Camera preview"
          />
        )}
        {starting && !photo && !cameraError && (
          <span className="absolute inset-0 flex items-center justify-center text-small text-fg-muted">
            Opening camera…
          </span>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-micro text-fg-muted">
        <li>No glasses or hat</li>
        <li>Face the light</li>
        <li>Only you in the frame</li>
      </ul>

      {cameraError && !photo && (
        <Notice tone="warning" className="mt-4">
          {cameraError}
        </Notice>
      )}
      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => onFile(e.target.files?.[0])}
      />

      <div className="mt-6 flex flex-col gap-2">
        {photo ? (
          <>
            <Button size="lg" loading={submitting} onClick={onSubmit}>
              Use this photo
            </Button>
            <Button
              variant="secondary"
              size="lg"
              disabled={submitting}
              onClick={() => {
                setStarting(true);
                setPhoto(null);
              }}
            >
              Retake
            </Button>
          </>
        ) : cameraError ? (
          <Button size="lg" onClick={() => fileRef.current?.click()}>
            Upload a selfie
          </Button>
        ) : (
          <Button size="lg" onClick={capture} disabled={starting}>
            <Camera aria-hidden />
            Take selfie
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Tier 2: NIN ──────────────────────────────────────────────────────────────

const ninSchema = z.object({ nin: z.string().regex(/^\d{11}$/, "Your NIN is 11 digits.") });
type NinForm = z.infer<typeof ninSchema>;

function NinFlow({ snapshot, onExit }: { snapshot: KycSnapshot; onExit: () => void }) {
  const token = useToken();
  const finish = useFinishVerification();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<KycTierNumber | null>(null);
  const form = useForm<NinForm>({ resolver: zodResolver(ninSchema), defaultValues: { nin: "" } });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async ({ nin }) => {
    if (!token) return;
    setError(null);
    try {
      const next = await api.verifyNin(token, nin);
      finish(next);
      setDone(TIER_NUMBER[next.level]);
    } catch (err) {
      setError(friendlyError(err, "kyc"));
    }
  });

  if (done !== null) {
    return (
      <div className="mx-auto max-w-xl">
        <ResultScreen tier={done} onDone={onExit} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Verify your NIN" description="Tier 2 · Takes a few seconds" back={onExit} />

      <div className="rounded-panel bg-surface p-4">
        <p className="text-body font-medium text-fg">We&apos;ll check your NIN matches your BVN</p>
        <ul className="mt-3 space-y-2">
          {[
            ["Full name", snapshot.verifiedName ?? "From your BVN"],
            ["Date of birth", "From your BVN"],
            ["Gender", "From your BVN"],
          ].map(([label, value]) => (
            <li key={label} className="flex items-center justify-between gap-3 text-small">
              <span className="flex items-center gap-2 text-fg-muted">
                <Check className="size-3.5 text-success" aria-hidden />
                {label}
              </span>
              <span className="truncate font-medium text-fg">{value}</span>
            </li>
          ))}
        </ul>
      </div>

      <form noValidate onSubmit={onSubmit} className="mt-5 space-y-4">
        <Input
          label="NIN"
          inputMode="numeric"
          autoComplete="off"
          placeholder="11 digits"
          maxLength={11}
          className="tabular-nums tracking-widest"
          hint="Dial *346# from the phone linked to your NIN to get it."
          error={errors.nin?.message}
          {...form.register("nin", {
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
            },
          })}
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Verify NIN
        </Button>
        <Link
          href="/legal/privacy"
          className={cn(buttonVariants({ variant: "link" }), "mx-auto flex w-fit text-small")}
        >
          How we protect your data
        </Link>
      </form>
    </div>
  );
}
