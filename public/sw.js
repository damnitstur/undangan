self.addEventListener("push", (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body || "Ada pembaruan dari undangan pernikahan!",
      icon: data.icon || "/favicon.ico",
      badge: data.badge || "/favicon.ico",
      data: {
        url: data.url || "/"
      },
      vibrate: [100, 50, 100],
      actions: [
        { action: "open", title: "Buka Undangan" }
      ]
    };

    event.waitUntil(
      self.registration.showNotification(data.title || "Undangan Pernikahan", options)
    );
  } catch (error) {
    console.error("Error processing push event in service worker:", error);
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
