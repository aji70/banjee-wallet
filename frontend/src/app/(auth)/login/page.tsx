import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to BANJEE Wallets with the phone number and PIN you use with BANJEE.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return <AuthScreen tab="login" />;
}
