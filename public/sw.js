/*
 * Keeps the installed app working on a weak connection.
 * - Pages: from the network, or the last saved copy, or the offline page.
 * - Built files (their names change with every build): saved copy first.
 * - Pictures: saved copy at once, refreshed in the background.
 * Raise VERSION to throw away everything saved on people's devices.
 */
const VERSION = "tuzo-1";
const PAGES = `${VERSION}-pages`;
const FILES = `${VERSION}-files`;
const LIMIT = { [PAGES]: 40, [FILES]: 250 };

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(FILES)
      .then((cache) =>
        cache.addAll([
          "/offline.html",
          "/app/icon-192.png",
          "/brand/logo-gold.png",
          "/brand/logo-dark.png",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function save(name, request, response) {
  if (response.status !== 200 || response.redirected) return;
  const cache = await caches.open(name);
  await cache.put(request, response);
  const keys = await cache.keys();
  const old = keys.filter((key) => new URL(key.url).pathname !== "/offline.html");
  await Promise.all(
    old.slice(0, Math.max(0, old.length - LIMIT[name])).map((key) => cache.delete(key)),
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          event.waitUntil(save(PAGES, request, response.clone()));
          return response;
        })
        .catch(
          async () =>
            (await caches.match(request, { ignoreSearch: true })) ??
            (await caches.match("/offline.html")),
        ),
    );
    return;
  }

  const built = url.pathname.startsWith("/assets/");
  if (!built && !/^\/(app|brand|flags|images|nominees)\//.test(url.pathname)) return;
  event.respondWith(
    caches.match(request).then((saved) => {
      if (saved && built) return saved;
      const fresh = fetch(request).then((response) => {
        event.waitUntil(save(FILES, request, response.clone()));
        return response;
      });
      if (!saved) return fresh;
      event.waitUntil(fresh.catch(() => undefined));
      return saved;
    }),
  );
});
