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
  
  let targetUrl = event.notification.data?.url || "/";

  // Konversi hash relative ("#wishes") menjadi root-relative ("/#wishes") agar ter-resolve dengan benar ke origin
  if (targetUrl.startsWith("#")) {
    targetUrl = "/" + targetUrl;
  }
  
  // Jika URL tidak absolute (tidak dimulai dengan http/https), resolve terhadap origin web
  if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
    targetUrl = new URL(targetUrl, self.location.origin).href;
  }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      const targetUrlObj = new URL(targetUrl);
      const targetHash = targetUrlObj.hash; // e.g., "#wishes"
      
      if (targetHash) {
        const targetUrlWithoutHash = targetUrl.split("#")[0];
        
        // Cari tab terbuka yang sesuai halaman target atau tab undangan aktif
        for (let i = 0; i < windowClients.length; i++) {
          const client = windowClients[i];
          const clientUrlWithoutHash = client.url.split("#")[0];
          
          // Jika tab yang aktif cocok dengan URL target, ATAU tab tersebut adalah halaman undangan (/invitation/slug)
          // dan target notifikasi kita adalah root wishes hash, fokus dan lompat ke bagian wishes di halaman tersebut.
          const isSamePage = clientUrlWithoutHash === targetUrlWithoutHash;
          const isInvitationPage = client.url.includes("/invitation/") && targetUrlWithoutHash === self.location.origin + "/";
          
          if ((isSamePage || isInvitationPage) && "focus" in client) {
            client.focus();
            if ("navigate" in client) {
              return client.navigate(clientUrlWithoutHash + targetHash);
            }
            return;
          }
        }
      }

      // Jika tidak ada pencocokan hash pintar, cari pencocokan URL eksak standar
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === targetUrl && "focus" in client) {
          return client.focus();
        }
      }

      // Jika tidak ada tab terbuka yang cocok, buka tab baru
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
