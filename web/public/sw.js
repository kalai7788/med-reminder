const cacheName = "mt-static-v1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const response = await fetch("/", { cache: "no-store" });
      const html = await response.clone().text();
      await cache.addAll([
        "/mark.svg",
        ...Array.from(
          html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
          (m) => m[1],
        ),
      ]);
      await cache.put("/", response);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    !/^\/(assets\/|mark.svg$|$)/.test(u.pathname)
  )
    return;
  e.respondWith(fetch(e.request).catch(() => caches.match(u.pathname)));
});
self.addEventListener("push", (e) =>
  e.waitUntil(
    self.registration.showNotification("MediTrack", {
      body: e.data?.text() || "Check your schedule",
      icon: "/mark.svg",
    }),
  ),
);
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow("/"));
});
