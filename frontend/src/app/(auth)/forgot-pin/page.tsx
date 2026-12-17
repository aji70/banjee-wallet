"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { BrandLockup } from "@/components/shared/brand-mark";
import { WhatsAppLogo } from "@/components/ui/brand-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { phoneSchema } from "@/lib/validation";
import { PHONE_FIELD_HINT, sanitizePhoneInput, toApiPhone } from "@/lib/phone";
import { forgotPinMessage, whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const forgotSchema = z.object({ phone: phoneSchema });
type Form = z.infer<typeof forgotSchema>;

export default function ForgotPinPage() {
  const [phone, setPhone] = useState<string | null>(null);
  const form = useForm<Form>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { phone: "" },
  });
  const phoneField = form.register("phone");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <Link href="/" aria-label="BANJEE">
          <BrandLockup />
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
        <Link
          href="/login"
          className="-ml-2 mb-4 inline-flex h-10 w-fit items-center gap-1.5 rounded-full px-2 text-small font-medium text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to log in
        </Link>

        <h1 className="text-title font-semibold text-fg">Reset your PIN</h1>

        {!phone ? (
          <>
            <p className="mt-1 text-small text-fg-muted">
              We&apos;ll verify you through your WhatsApp chat with BANJEE. No old PIN needed.
            </p>
            <form
              noValidate
              className="mt-6 space-y-4"
              onSubmit={form.handleSubmit((values) => setPhone(toApiPhone(values.phone)))}
            >
              <Input
                label="Your WhatsApp number"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="0803 123 4567"
                hint={PHONE_FIELD_HINT}
                error={form.formState.errors.phone?.message}
                {...phoneField}
                onChange={(e) => {
                  e.target.value = sanitizePhoneInput(e.target.value);
                  return phoneField.onChange(e);
                }}
              />
              <Button type="submit" size="lg" className="w-full">
                Continue
              </Button>
            </form>
          </>
        ) : (
          <>
            <WhatsAppLogo size={56} className="mt-5" />
            <ol className="mt-5 space-y-4">
              {[
                <>
                  Open WhatsApp on the phone that uses <span className="font-medium text-fg">{phone}</span>.
                </>,
                <>
                  Send <span className="font-medium text-fg">forgot pin</span> to BANJEE. We&apos;ve
                  filled it in for you.
                </>,
                <>Follow the steps in the chat to choose a new PIN, then log in here.</>,
              ].map((text, i) => (
                <li key={i} className="flex gap-3 text-body text-fg-muted">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-micro font-medium text-fg">
                    {i + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 space-y-2">
              <a
                href={whatsappLink(forgotPinMessage(phone))}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
              >
                <WhatsAppLogo size={22} onSolid />
                Open WhatsApp
                <ArrowUpRight aria-hidden />
              </a>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full")}
              >
                I&apos;ve reset it. Log in
              </Link>
            </div>
            <p className="mt-6 text-small text-fg-muted">
              Can&apos;t use WhatsApp on that number?{" "}
              <a
                href={whatsappLink("Hi BANJEE, I need help resetting my PIN. I can't access my WhatsApp number.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary-soft-fg hover:underline dark:text-primary"
              >
                <WhatsAppLogo size={16} />
                Contact support
              </a>{" "}
              from another number and we&apos;ll verify you manually.
            </p>
            <button
              type="button"
              onClick={() => setPhone(null)}
              className="mt-2 h-10 text-small font-medium text-fg-muted hover:text-fg"
            >
              Use a different number
            </button>
          </>
        )}
      </main>
    </div>
  );
}
