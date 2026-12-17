"use client";

import { useState } from "react";
import { Download, PlusSquare, Share, X } from "lucide-react";
import { BrandMark } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";
import { IconTile, ListRow } from "@/components/ui/list";
import { Modal } from "@/components/ui/modal";
import { promptInstall, useInstallStatus } from "@/lib/install";

const DISMISS_KEY = "banjee.install-card-dismissed";

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/** Starts installation: the browser's dialog where there is one, the Share-menu steps on iOS. */
function useInstall() {
  const status = useInstallStatus();
  const [iosHelp, setIosHelp] = useState(false);
  const install = () => {
    if (status === "prompt") void promptInstall();
    else if (status === "ios") setIosHelp(true);
  };
  const help = <IosInstallSteps open={iosHelp} onClose={() => setIosHelp(false)} />;
  return { canInstall: status === "prompt" || status === "ios", install, help };
}

/** Dashboard card. Hidden once installed, when the browser can't install, or once dismissed. */
export function InstallAppCard() {
  const { canInstall, install, help } = useInstall();
  const [dismissed, setDismissed] = useState(readDismissed);

  if (!canInstall || dismissed) return help;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Not remembered this time; the card simply returns next visit.
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 rounded-panel bg-surface py-3 pl-4 pr-2">
        <BrandMark className="size-10 shrink-0 rounded-xl text-heading" />
        <div className="min-w-0 flex-1">
          <p className="text-small font-medium text-fg">Get the BANJEE app</p>
          <p className="text-small text-fg-muted">Open your wallet from your home screen.</p>
        </div>
        <Button size="sm" onClick={install}>
          Install
        </Button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Not now"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {help}
    </>
  );
}

/** Account-screen row: always there (until installed), even after the card is dismissed. */
export function InstallAppRow() {
  const { canInstall, install, help } = useInstall();
  if (!canInstall) return help;
  return (
    <>
      <ListRow
        onClick={install}
        leading={
          <IconTile>
            <Download />
          </IconTile>
        }
        title="Install the BANJEE app"
        subtitle="Add your wallet to your home screen"
        chevron
      />
      {help}
    </>
  );
}

function IosInstallSteps({ open, onClose }: { open: boolean; onClose: () => void }) {
  const steps = [
    {
      Icon: Share,
      text: (
        <>
          Tap <span className="font-medium text-fg">Share</span> in Safari&apos;s toolbar.
        </>
      ),
    },
    {
      Icon: PlusSquare,
      text: (
        <>
          Choose <span className="font-medium text-fg">Add to Home Screen</span>, then{" "}
          <span className="font-medium text-fg">Add</span>.
        </>
      ),
    },
  ];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Install BANJEE"
      description="Add BANJEE to your home screen and it opens like any other app."
    >
      <ol className="mt-4 space-y-3">
        {steps.map(({ Icon, text }, i) => (
          <li key={i} className="flex items-center gap-3 rounded-panel bg-surface px-4 py-3">
            <span className="text-small font-medium tabular-nums text-fg-muted">{i + 1}</span>
            <Icon className="size-5 shrink-0 text-primary-soft-fg dark:text-primary" aria-hidden />
            <p className="text-body text-fg-muted">{text}</p>
          </li>
        ))}
      </ol>
      <Button size="lg" className="mt-5 w-full" onClick={onClose}>
        Got it
      </Button>
    </Modal>
  );
}
