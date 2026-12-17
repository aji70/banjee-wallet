import type { Metadata } from "next";
import { Suspense } from "react";
import SendClient from "./send-client";

export const metadata: Metadata = { title: "Send" };

export default function SendPage() {
  return (
    <Suspense fallback={null}>
      <SendClient />
    </Suspense>
  );
}
