"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { Illustration } from "@/components/ui/brand-image";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PIN_LENGTH, PIN_MIN, PinPad } from "@/components/ui/pin-pad";
import { Segmented } from "@/components/ui/segmented";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api-client";
import { friendlyError } from "@/lib/errors";
import { PHONE_FIELD_HINT, sanitizePhoneInput, toApiPhone } from "@/lib/phone";
import { newPinProblem, phoneStepSchema, registerDetailsSchema } from "@/lib/validation";
import { useAuthStore } from "@/store/auth";
import type { AuthResponse } from "@/types";

export type AuthTab = "login" | "register";

type PhoneForm = z.infer<typeof phoneStepSchema>;
type DetailsForm = z.input<typeof registerDetailsSchema>;

/** Rewrites the field value in place so masks don't fight react-hook-form. */
function masked(
  reg: UseFormRegisterReturn,
  mask: (v: string) => string,
): UseFormRegisterReturn {
  return {
    ...reg,
    onChange: (e) => {
      const target = e.target as HTMLInputElement;
      const next = mask(target.value);
      if (next !== target.value) target.value = next;
      return reg.onChange(e);
    },
  };
}

const usernameMask = (v: string) => v.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 32);
const referralMask = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);

export function AuthPanel({
  tab,
  onTabChange,
  referralCode,
}: {
  tab: AuthTab;
  onTabChange: (tab: AuthTab) => void;
  /** From an invite link (`/register?ref=CODE`). */
  referralCode?: string;
}) {
  return (
    <div className="w-full">
      <h1 className="text-title font-semibold text-fg">
        {tab === "login" ? "Log in" : "Create your account"}
      </h1>
      <p className="mt-1 text-small text-fg-muted">
        {tab === "login"
          ? "Use the phone number and PIN you use with BANJEE."
          : "Use your WhatsApp number so your balances and history connect."}
      </p>

      <Segmented
        label="Log in or create an account"
        value={tab}
        onChange={onTabChange}
        options={[
          { value: "login", label: "Log in" },
          { value: "register", label: "Create account" },
        ]}
        className="my-6"
      />

      {tab === "login" ? <LoginForm /> : <RegisterFlow referralCode={referralCode} />}
    </div>
  );
}

function useFinishAuth() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  return (res: AuthResponse) => {
    setSession({
      user: res.user,
      accessToken: res.tokens.accessToken,
      refreshToken: res.tokens.refreshToken,
    });
    // Portal login always lands on Home. The admin console is only via /admin/login.
    router.replace("/dashboard");
  };
}

/** Back link + heading shown above a keypad step. */
function StepHeader({
  onBack,
  title,
  subtitle,
}: {
  onBack: () => void;
  title: string;
  subtitle?: React.ReactNode;
}) {
  return (
    <div className="mb-2 text-center">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 mb-3 flex h-10 items-center gap-1.5 rounded-full px-2 text-small font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back
      </button>
      <h2 className="text-heading font-semibold text-fg">{title}</h2>
      {subtitle && <p className="mt-0.5 text-small text-fg-muted">{subtitle}</p>}
    </div>
  );
}

// ── Log in ───────────────────────────────────────────────────────────────────

function LoginForm() {
  const finish = useFinishAuth();
  const [phone, setPhone] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<PhoneForm>({
    resolver: zodResolver(phoneStepSchema),
    defaultValues: { phone: "" },
  });

  const login = async (value: string) => {
    if (!phone || submitting || value.length < PIN_MIN) return;
    setError(null);
    setSubmitting(true);
    try {
      finish(await api.customerLogin(phone, value));
    } catch (err) {
      setPin("");
      setError(friendlyError(err, "login"));
      setSubmitting(false);
    }
  };

  if (!phone) {
    return (
      <form
        noValidate
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => setPhone(toApiPhone(values.phone)))}
      >
        <Input
          label="Phone number"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="0803 123 4567"
          error={form.formState.errors.phone?.message}
          {...masked(form.register("phone"), sanitizePhoneInput)}
        />
        <Button type="submit" size="lg" className="w-full">
          Continue
        </Button>
        <ForgotPinLink />
      </form>
    );
  }

  return (
    <div>
      <StepHeader
        onBack={() => {
          setPhone(null);
          setPin("");
          setError(null);
        }}
        title="Enter your PIN"
        subtitle={<span className="tabular-nums">{phone}</span>}
      />
      <PinPad
        value={pin}
        onChange={(v) => {
          setPin(v);
          if (error) setError(null);
        }}
        onComplete={(v) => void login(v)}
        error={error}
        disabled={submitting}
      />
      <Button
        size="lg"
        className="mt-6 w-full"
        disabled={pin.length < PIN_MIN}
        loading={submitting}
        onClick={() => void login(pin)}
      >
        Log in
      </Button>
      <ForgotPinLink />
    </div>
  );
}

function ForgotPinLink() {
  return (
    <p className="mt-2 text-center">
      <Link
        href="/forgot-pin"
        className="inline-flex h-10 items-center text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
      >
        Forgot your PIN?
      </Link>
    </p>
  );
}

// ── Create account ───────────────────────────────────────────────────────────

type RegisterStep = "details" | "pin" | "confirm";

function RegisterFlow({ referralCode }: { referralCode?: string }) {
  const finish = useFinishAuth();
  const [step, setStep] = useState<RegisterStep>("details");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showReferral, setShowReferral] = useState(Boolean(referralCode));

  const form = useForm<DetailsForm>({
    resolver: zodResolver(registerDetailsSchema),
    defaultValues: {
      phone: "",
      fullName: "",
      username: "",
      email: "",
      referralCode: referralCode ?? "",
    },
    shouldUnregister: false,
  });
  const { errors } = form.formState;

  const stepNumber = step === "details" ? 1 : step === "pin" ? 2 : 3;

  const choosePin = (value: string) => {
    const problem = newPinProblem(value);
    if (problem) {
      setPinError(problem);
      setPin("");
      return;
    }
    setPinError(null);
    setConfirm("");
    setStep("confirm");
  };

  const create = async (confirmed: string) => {
    if (submitting) return;
    if (confirmed !== pin) {
      setConfirm("");
      setPinError("PINs don't match. Try again.");
      return;
    }
    setPinError(null);
    setSubmitError(null);
    setSubmitting(true);
    const values = registerDetailsSchema.parse(form.getValues());
    try {
      finish(
        await api.customerRegister({
          phone: values.phone,
          fullName: values.fullName.trim(),
          username: values.username,
          email: values.email || undefined,
          referralCode: values.referralCode || undefined,
          pin,
        }),
      );
    } catch (err) {
      setSubmitting(false);
      setSubmitError(friendlyError(err, "register"));
      setConfirm("");
      // Most failures (taken username, bad referral code) are fixed on step 1.
      setStep("details");
    }
  };

  return (
    <div>
      <p className="mb-4 text-small text-fg-muted" aria-live="polite">
        Step {stepNumber} of 3 ·{" "}
        {step === "details" ? "Your details" : step === "pin" ? "Choose a PIN" : "Confirm your PIN"}
      </p>

      {step === "details" && (
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit(() => {
            setSubmitError(null);
            setPin("");
            setPinError(null);
            setStep("pin");
          })}
        >
          <Input
            label="Full name"
            autoComplete="name"
            error={errors.fullName?.message}
            {...form.register("fullName")}
          />
          <Input
            label="Username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            hint="People can send you USDC with this."
            error={errors.username?.message}
            {...masked(form.register("username"), usernameMask)}
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="0803 123 4567"
            hint={PHONE_FIELD_HINT}
            error={errors.phone?.message}
            {...masked(form.register("phone"), sanitizePhoneInput)}
          />
          <Input
            label="Email (optional)"
            type="email"
            autoComplete="email"
            inputMode="email"
            error={errors.email?.message}
            {...form.register("email")}
          />
          {showReferral ? (
            <Input
              label="Referral code (optional)"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. ADA7K2QF"
              hint="You'll both earn BANJEE Points after your first transaction."
              error={errors.referralCode?.message}
              {...masked(form.register("referralCode"), referralMask)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowReferral(true)}
              className="flex h-10 items-center gap-2 text-small font-medium text-primary-soft-fg hover:underline dark:text-primary"
            >
              <Illustration name="gift" size={18} />
              Have a referral code?
            </button>
          )}
          {submitError && <Notice tone="error">{submitError}</Notice>}
          <Button type="submit" size="lg" className="w-full">
            Continue
          </Button>
        </form>
      )}

      {step === "pin" && (
        <div>
          <StepHeader
            onBack={() => setStep("details")}
            title="Create a PIN"
            subtitle="4 digits. You'll use it to log in and approve payments. Don't reuse your bank PIN."
          />
          <PinPad
            label="New PIN"
            length={PIN_LENGTH}
            value={pin}
            onChange={(v) => {
              setPin(v);
              if (pinError) setPinError(null);
            }}
            onComplete={choosePin}
            error={pinError}
          />
          <Button
            size="lg"
            className="mt-6 w-full"
            disabled={pin.length < PIN_LENGTH}
            onClick={() => choosePin(pin)}
          >
            Continue
          </Button>
        </div>
      )}

      {step === "confirm" && (
        <div>
          <StepHeader
            onBack={() => {
              setPin("");
              setConfirm("");
              setPinError(null);
              setStep("pin");
            }}
            title="Confirm your PIN"
            subtitle="Enter the same PIN again."
          />
          <PinPad
            label="Confirm PIN"
            length={pin.length}
            value={confirm}
            onChange={(v) => {
              setConfirm(v);
              if (pinError) setPinError(null);
            }}
            onComplete={(v) => void create(v)}
            error={pinError}
            disabled={submitting}
          />
          <div className="mt-6 flex h-12 items-center justify-center" aria-live="polite">
            {submitting && <Spinner className="text-fg-muted" label="Creating your account" />}
          </div>
        </div>
      )}
    </div>
  );
}
