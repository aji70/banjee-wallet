/*
 * BANJEE service worker.
 *
 * - App shell: network-first navigations, falling back to the last cached copy,
 *   then to /offline. Page HTML is static (no customer data is rendered on the server).
 * - Build assets (/_next/static): cache-first. File names are content-hashed.
 * - Icons, fonts, manifest: stale-while-revalidate.
 * - API calls are never intercepted or cached. They go to a different origin,
 *   carry credentials and return financial data.
 *
 * Bump VERSION to force old caches out on deploy.
 */
const VERSION = "v1";
const SHELL_CACHE = `banjee-shell-${VERSION}`;
const STATIC_CACHE = `banjee-static-${VERSION}`;
const OFFLINE_URL = "/offline";
/** Hashed build files from older deploys pile up; keep the most recent ones. */
const STATIC_LIMIT = 200;
const PRECACHE = [OFFLINE_URL, "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(PRECACHE);
      // Also cache the offline page's CSS and JS so it renders styled without a network.
      try {
        const html = await (await fetch(OFFLINE_URL, { cache: "no-store" })).text();
        const assets = [...html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]);
        const staticCache = await caches.open(STATIC_CACHE);
        await staticCache.addAll([...new Set(assets)]);
      } catch {
        // Best effort — the offline page still works unstyled.
      }
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, STATIC_CACHE]);
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("banjee-") && !keep.has(n)).map((n) => caches.delete(n)));
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Next.js data/HMR endpoints and route handlers stay network-only.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/webpack-hmr")) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest" ||
    /\.(?:png|svg|ico|woff2?)$/.test(url.pathname)
  ) {
    event.respondWith(staleWhileRevalidate(request));
  }
});

async function handleNavigation(event) {
  const cache = await caches.open(SHELL_CACHE);
  // Cache by path only, so ?source=pwa and similar don't fragment the cache.
  const key = new URL(event.request.url).pathname;
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(event.request));
    if (response.ok && response.type === "basic") {
      await cache.put(key, response.clone());
    }
    return response;
  } catch {
    return (await cache.match(key)) || (await cache.match(OFFLINE_URL)) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    void trim(cache, STATIC_LIMIT);
  }
  return response;
}

async function trim(cache, limit) {
  const keys = await cache.keys();
  // Cache keys are returned in insertion order — drop the oldest.
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map((k) => cache.delete(k)));
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}
