"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { AtSign } from "lucide-react";
import { FundingAccountPanel } from "@/components/user/funding-account";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { WhatsAppLogo, CurrencyLogo, NetworkLogo, UsdcOnNetwork } from "@/components/ui/brand-image";
import { CopyButton } from "@/components/ui/copy-button";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { useWallets } from "@/hooks/use-api";
import { friendlyError } from "@/lib/errors";
import { groupAddress } from "@/lib/format";
import { networkLabel } from "@/lib/recipient";
import { whatsappLink } from "@/lib/whatsapp";
import { useAuthStore } from "@/store/auth";
import type { Network } from "@/types";

type Asset = "ngn" | "usdc";

export default function ReceiveClient() {
  const router = useRouter();
  const params = useSearchParams();
  const asset: Asset = params.get("asset") === "usdc" ? "usdc" : "ngn";
  const requestedNetwork = params.get("network");

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    router.replace(`/receive?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Receive" back="/dashboard" />

      <Segmented
        label="What do you want to receive?"
        value={asset}
        onChange={(v) => setParam({ asset: v, network: null })}
        options={[
          { value: "ngn", label: "Naira", icon: <CurrencyLogo currency="ngn" size={18} /> },
          { value: "usdc", label: "USDC", icon: <CurrencyLogo currency="usdc" size={18} /> },
        ]}
        className="mb-5"
      />

      {asset === "ngn" ? (
        <div className="space-y-4">
          <FundingAccountPanel />
          <p className="px-1 text-small text-fg-muted">
            Money sent to this account is added to your Naira balance, usually within a few
            minutes. You&apos;ll see it in Activity.
          </p>
        </div>
      ) : (
        <UsdcReceive
          network={requestedNetwork === "celo" ? "celo" : requestedNetwork === "stellar" ? "stellar" : null}
          onNetworkChange={(n) => setParam({ network: n })}
        />
      )}
    </div>
  );
}

function UsdcReceive({
  network: requested,
  onNetworkChange,
}: {
  network: Network | null;
  onNetworkChange: (n: Network) => void;
}) {
  const username = useAuthStore((s) => s.user?.username);
  const { data: wallets, isPending, isError, error, refetch } = useWallets();

  if (isPending) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-panel bg-surface p-6" role="status" aria-label="Loading wallet">
        <Skeleton className="size-44" />
        <Skeleton className="h-4 w-56" />
      </div>
    );
  }

  if (isError) {
    return (
      <Notice
        tone="error"
        title="We couldn't load your wallet address"
        action={
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      >
        {friendlyError(error, "load")}
      </Notice>
    );
  }

  if (!wallets?.length) {
    return (
      <div className="rounded-panel bg-surface">
        <EmptyState
          illustration={<CurrencyLogo currency="usdc" size={56} />}
          title="No USDC wallet linked yet"
          description="Check your balance once in WhatsApp. Your wallet address will show here right after."
          action={
            <a
              href={whatsappLink("balance")}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <WhatsAppLogo size={16} />
                Open WhatsApp
            </a>
          }
        />
      </div>
    );
  }

  const available = wallets.map((w) => w.type);
  const network: Network = requested && available.includes(requested) ? requested : available[0]!;
  const wallet = wallets.find((w) => w.type === network)!;
  const label = networkLabel(network);

  return (
    <div className="space-y-4">
      {available.length > 1 && (
        <Segmented
          label="Network"
          size="sm"
          value={network}
          onChange={onNetworkChange}
          options={available.map((n) => ({
            value: n,
            label: networkLabel(n),
            icon: <NetworkLogo network={n} size={16} />,
          }))}
        />
      )}

      <section aria-label={`Your ${label} USDC address`} className="rounded-panel bg-surface p-5">
        <div className="mx-auto w-fit rounded-control bg-white p-3">
          <QRCodeSVG
            value={wallet.address}
            size={176}
            marginSize={0}
            title={`QR code for your ${label} address`}
          />
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-small text-fg-muted">
          <UsdcOnNetwork network={network} size={22} />
          Your {label} address
        </p>
        <p className="mx-auto mt-1 max-w-[17rem] text-center font-mono text-small leading-6 text-fg">
          {groupAddress(wallet.address)}
        </p>

        <CopyButton
          value={wallet.address}
          label="Copy address"
          copiedMessage="Address copied"
          variant="primary"
          size="md"
          className="mt-4 w-full"
        />
      </section>

      <Notice tone="warning" title={`Only send USDC on ${label}`}>
        Sending another token, or using a different network, can lose the funds permanently.
      </Notice>

      {username && (
        <div className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3.5">
          <AtSign className="size-[18px] shrink-0 text-fg-muted" aria-hidden />
          <p className="min-w-0 flex-1 text-small text-fg-muted">
            From a BANJEE user? Share your username{" "}
            <span className="font-medium text-fg">@{username}</span>
          </p>
          <CopyButton iconOnly value={`@${username}`} label="Copy username" copiedMessage="Username copied" />
        </div>
      )}
    </div>
  );
}
