"use client";

import { useEffect, useState } from "react";

/**
 * Registers `/sw.js` in production and offers a reload when a new version has
 * installed. Skipped in development so cached bundles never mask edits.
 */
export function ServiceWorkerRegistrar() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    let reloading = false;
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        // Only prompt when replacing an existing worker, not on first install.
        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaiting(registration.waiting);
        }
        registration.addEventListener("updatefound", () => {
          const next = registration.installing;
          next?.addEventListener("statechange", () => {
            if (next.state === "installed" && navigator.serviceWorker.controller) {
              setWaiting(next);
            }
          });
        });
      })
      .catch(() => {
        // Registration failure only disables offline support; the app still works.
      });

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);

  if (!waiting) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[80] mx-auto flex max-w-sm items-center gap-3 rounded-panel bg-fg px-4 py-3 text-small text-bg animate-pop-in"
    >
      <span className="flex-1">A new version of BANJEE is ready.</span>
      <button
        type="button"
        onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}
        className="h-9 rounded-control bg-bg px-3 font-medium text-fg"
      >
        Update
      </button>
      <button
        type="button"
        onClick={() => setWaiting(null)}
        aria-label="Dismiss"
        className="h-9 px-1 text-bg/70 hover:text-bg"
      >
        Later
      </button>
    </div>
  );
}
