self.addEventListener("push", (e) => {
  let d = { title: "⏰ Task time reached", body: "A task is due now", url: "/" };
  try { d = { ...d, ...e.data.json() }; } catch {}
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, icon: "/icon.png", badge: "/icon.png",
    data: { url: d.url }, vibrate: [200, 100, 200],
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || "/"));
});