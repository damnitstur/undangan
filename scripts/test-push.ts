import { PrismaClient } from "@prisma/client";
import webpush from "web-push";
import dotenv from "dotenv";

// Load env vars
dotenv.config();

const prisma = new PrismaClient();

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:damnitstur@gmail.com";

if (!vapidPublicKey || !vapidPrivateKey) {
  console.error("VAPID Keys not found in .env file! Please check your environment configurations.");
  process.exit(1);
}

webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

async function main() {
  console.log("Fetching push subscriptions from database...");
  const subs = await prisma.pushSubscription.findMany({
    include: {
      guest: true
    }
  });

  if (subs.length === 0) {
    console.log("\n❌ No subscriptions found in the database.");
    console.log("💡 Tip: Open the website (Admin or Guest view), and click the 'Aktifkan Notifikasi' button first!\n");
    return;
  }

  console.log(`\nFound ${subs.length} active subscription(s). Sending test push notifications...\n`);

  const payload = {
    title: "Test Notifikasi Native! 🚀",
    body: "Halo! Ini adalah notifikasi pengujian manual dari server lokal development Anda. Berhasil berjalan!",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    url: "/",
  };

  for (const sub of subs) {
    try {
      const recipient = sub.role === "ADMIN" ? "Admin" : (sub.guest?.name || "Tamu");
      console.log(`Sending to [${recipient}] (${sub.endpoint.substring(0, 45)}...)`);
      
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify(payload)
      );
      
      console.log("✅ SUCCESS! Notification sent successfully.");
    } catch (err: any) {
      console.error(`❌ FAILED to send to subscription: ${err.message}`);
      
      if (err.statusCode === 404 || err.statusCode === 410) {
        console.log(`🧹 Cleaning up expired subscription: ${sub.endpoint}`);
        await prisma.pushSubscription.delete({ where: { id: sub.id } });
      }
    }
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
