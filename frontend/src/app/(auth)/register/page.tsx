import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a BANJEE Wallets account with your WhatsApp phone number.",
  alternates: { canonical: "/register" },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { ref } = await searchParams;
  const referralCode =
    typeof ref === "string" ? ref.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16) : undefined;
  return <AuthScreen tab="register" referralCode={referralCode || undefined} />;
}
