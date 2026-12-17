import { AppProviders } from "@/components/shared/app-providers";

/** The admin sign-in page uses toasts from the app runtime. */
export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return <AppProviders>{children}</AppProviders>;
}
