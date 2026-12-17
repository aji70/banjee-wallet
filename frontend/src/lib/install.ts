"use client";

import { useSyncExternalStore } from "react";

/**
 * "Add BANJEE to your home screen" support.
 *
 * Chrome, Edge and Samsung Internet fire `beforeinstallprompt` once per page
 * load, often before React has mounted, so the listener is attached when this
 * module is first evaluated (it's imported by the root providers) and the event
 * is kept for later. Safari never fires it; on iPhone and iPad the app is added
 * from the Share menu, so we show those steps instead.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * - `installed`: running as the installed app, or just installed.
 * - `prompt`: the browser can show its install dialog.
 * - `ios`: Safari on iOS/iPadOS; install from Share → Add to Home Screen.
 * - `unavailable`: nothing we can offer (unsupported browser, or already installed).
 */
export type InstallStatus = "installed" | "prompt" | "ios" | "unavailable";

let deferred: InstallPromptEvent | null = null;
let justInstalled = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    // Keep the browser's mini-infobar from appearing; we offer install in context.
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    justInstalled = true;
    notify();
  });
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch support gives it away.
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function getStatus(): InstallStatus {
  if (justInstalled || isStandalone()) return "installed";
  if (deferred) return "prompt";
  if (isIos()) return "ios";
  return "unavailable";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Opens the browser's install dialog. Resolves true if the person accepted. */
export async function promptInstall(): Promise<boolean> {
  const event = deferred;
  if (!event) return false;
  // The event can only be used once.
  deferred = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  notify();
  return outcome === "accepted";
}

export function useInstallStatus(): InstallStatus {
  // The server can't know, so it renders nothing install-related.
  return useSyncExternalStore(subscribe, getStatus, () => "unavailable");
}
