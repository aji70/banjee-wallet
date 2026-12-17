"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { ListGroup, ListRow } from "@/components/ui/list";
import { CurrencyLogo } from "@/components/ui/brand-image";
import { BankTransferFlow } from "@/components/user/flows/bank-transfer-flow";
import { UsdcSendFlow } from "@/components/user/flows/usdc-send-flow";

export default function SendClient() {
  const router = useRouter();
  const params = useSearchParams();
  const asset = params.get("asset");
  const to = params.get("to") ?? undefined;
  const choose = (next: "ngn" | "usdc") => router.push(`/send?asset=${next}`);
  const exitToChooser = () => router.replace("/send");

  // A recipient in the link (e.g. from WhatsApp) means USDC.
  if (asset === "usdc" || (to && asset !== "ngn")) {
    return <UsdcSendFlow initialTo={to} onExit={exitToChooser} />;
  }
  if (asset === "ngn") {
    return <BankTransferFlow onExit={exitToChooser} />;
  }

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Send" back="/dashboard" />
      <ListGroup label="What do you want to send?">
        <ListRow
          onClick={() => choose("ngn")}
          leading={<CurrencyLogo currency="ngn" size={40} />}
          title="Naira to a bank account"
          subtitle="From Naira or USDC · usually arrives in minutes"
          chevron
        />
        <ListRow
          onClick={() => choose("usdc")}
          leading={<CurrencyLogo currency="usdc" size={40} />}
          title="USDC to a person or wallet"
          subtitle="Username, phone or wallet address"
          chevron
        />
      </ListGroup>

    </div>
  );
}
