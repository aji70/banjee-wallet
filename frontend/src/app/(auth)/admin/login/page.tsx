"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api-client";
import { adminLoginSchema } from "@/lib/validation";
import { useAuthStore } from "@/store/auth";
import { USE_MOCKS } from "@/lib/constants";

type Form = z.infer<typeof adminLoginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);
  const form = useForm<Form>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { phone: "", pin: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setLoading(true);
    try {
      const res = await api.adminLogin(values.phone, values.pin);
      setSession({
        user: res.user,
        accessToken: res.tokens.accessToken,
        refreshToken: res.tokens.refreshToken,
      });
      toast.success("Admin session started");
      router.replace("/admin/dashboard");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B141A] px-4">
      <Card className="w-full max-w-md border-white/10 bg-[#111B21] p-6 text-white">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] font-bold">
            Z
          </span>
          <div>
            <h1 className="text-xl font-bold">BANJEE Admin</h1>
            <p className="text-sm text-white/50">
              Phone + WhatsApp transfer PIN
            </p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="08060332714"
            className="border-white/10 bg-[#0B141A] text-white"
            error={form.formState.errors.phone?.message}
            {...form.register("phone")}
          />
          <Input
            label="Transfer PIN"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            maxLength={6}
            className="border-white/10 bg-[#0B141A] text-white"
            error={form.formState.errors.pin?.message}
            {...form.register("pin")}
          />
          <Button type="submit" className="w-full" loading={loading}>
            Sign in
          </Button>
        </form>
        {USE_MOCKS && (
          <p className="mt-3 text-center text-xs text-white/40">
            Demo: allowlisted phone + 4–6 digit PIN
          </p>
        )}
        <p className="mt-4 text-center text-sm text-white/40">
          <Link href="/login" className="hover:text-[#25D366]">
            ← User portal
          </Link>
        </p>
      </Card>
    </div>
  );
}
