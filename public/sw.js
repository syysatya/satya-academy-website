// Phone/desktop alerts for Satya Academy (cloudflare/reminders.ts). The alert itself carries nothing: on each one,
// read the newest 🔔 for whoever is logged in on this device and show it. Tapping it opens its page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  e.waitUntil(fetch("/api/notifications", { credentials: "include" }).then((r) => r.ok ? r.json() : null).catch(() => null).then((d) => {
    const n = d && d.notifications && d.notifications[0];
    return self.registration.showNotification(n ? n.title : "Satya Academy", {
      body: n ? n.body : "You have a new notification.", icon: "/favicon-192.png", badge: "/favicon-48.png",
      tag: n ? "sa-" + n.id : "sa", data: { link: (n && n.link) || "/" }
    });
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.link || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url === url && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
