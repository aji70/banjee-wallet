import type { Metadata } from "next";
import { Suspense } from "react";
import ReceiveClient from "./receive-client";

export const metadata: Metadata = { title: "Receive" };

export default function ReceivePage() {
  return (
    <Suspense fallback={null}>
      <ReceiveClient />
    </Suspense>
  );
}
