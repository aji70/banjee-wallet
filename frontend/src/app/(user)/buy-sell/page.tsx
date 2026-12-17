import type { Metadata } from "next";
import { Suspense } from "react";
import BuySellClient from "./buy-sell-client";

export const metadata: Metadata = { title: "Buy & sell USDC" };

export default function BuySellPage() {
  return (
    <Suspense fallback={null}>
      <BuySellClient />
    </Suspense>
  );
}
