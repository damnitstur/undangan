"use server";

import { prisma } from "@/lib/prisma";
import webpush from "web-push";

// Inisialisasi Kunci VAPID untuk Web Push
const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:damnitstur@gmail.com";

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    vapidSubject,
    vapidPublicKey,
    vapidPrivateKey
  );
} else {
  console.warn("VAPID Keys not fully set in environment variables");
}

// ─── SAVE SUBSCRIPTION ───────────────────────────────────────────────────────

export async function saveSubscription(
  sub: { endpoint: string; keys: { p256dh: string; auth: string } },
  role: "ADMIN" | "GUEST" = "GUEST",
  guestId?: string,
  userAgent?: string
) {
  if (!sub || !sub.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
    return { success: false, error: "Subscription data incomplete" };
  }

  try {
    const subscription = await prisma.pushSubscription.upsert({
      where: {
        endpoint: sub.endpoint,
      },
      update: {
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
        role: role,
        isAdmin: role === "ADMIN",
        guestId: guestId || null,
        userAgent: userAgent || null,
        lastUsedAt: new Date(),
      },
      create: {
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
        role: role,
        isAdmin: role === "ADMIN",
        guestId: guestId || null,
        userAgent: userAgent || null,
        lastUsedAt: new Date(),
      },
    });

    return { success: true, data: subscription };
  } catch (error) {
    console.error("Failed to save push subscription:", error);
    return { success: false, error: "Gagal menyimpan subscription" };
  }
}

// ─── SEND NOTIFICATION (WITH EXPIRED CLEANUP) ────────────────────────────────

export async function sendPushNotification(
  subscription: { endpoint: string; p256dh: string; auth: string },
  payload: { title: string; body: string; icon?: string; badge?: string; url?: string }
) {
  try {
    const sub = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh,
        auth: subscription.auth,
      },
    };

    await webpush.sendNotification(sub, JSON.stringify(payload));
    return { success: true };
  } catch (error: any) {
    console.error("Failed to send push notification:", error);

    // Hapus otomatis token yang sudah mati/expired (Status 404 atau 410)
    if (error.statusCode === 404 || error.statusCode === 410) {
      console.log(`Menghapus push subscription expired dari database: ${subscription.endpoint}`);
      try {
        await prisma.pushSubscription.delete({
          where: { endpoint: subscription.endpoint },
        });
      } catch (delError) {
        console.error("Failed to delete expired subscription:", delError);
      }
    }

    return { success: false, error: error.message || "Failed to send push" };
  }
}

// ─── TRIGGER: NOTIFIKASI ADMIN (RSVP) ────────────────────────────────────────

export async function notifyAdminsOfRSVP(guestName: string, status: string) {
  try {
    const admins = await prisma.pushSubscription.findMany({
      where: {
        OR: [
          { role: "ADMIN" },
          { isAdmin: true }
        ]
      }
    });

    if (admins.length === 0) return { success: true, count: 0 };

    const statusText = status === "HADIR" ? "Akan Hadir" : "Berhalangan Hadir";
    const payload = {
      title: "Ada RSVP Baru! 💌",
      body: `${guestName} mengonfirmasi: ${statusText}`,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      url: "/invitation/admin", // Buka halaman admin saat notifikasi diklik
    };

    const results = await Promise.all(
      admins.map((admin) =>
        sendPushNotification(
          { endpoint: admin.endpoint, p256dh: admin.p256dh, auth: admin.auth },
          payload
        ).then(async (res) => {
          if (res.success) {
            await prisma.pushSubscription.update({
              where: { id: admin.id },
              data: { lastUsedAt: new Date() },
            });
          }
          return res;
        })
      )
    );

    const successCount = results.filter((r) => r.success).length;
    return { success: true, total: admins.length, sent: successCount };
  } catch (error) {
    console.error("Failed to notify admins of RSVP:", error);
    return { success: false, error };
  }
}

// ─── TRIGGER: NOTIFIKASI BALASAN TAMU (WISH REPLY) ──────────────────────────

export async function notifyGuestOfReply(guestId: string, replyName: string, message: string) {
  console.log(`[Push Notification] notifyGuestOfReply dipicu untuk guestId: ${guestId}`);
  try {
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { guestId },
    });

    console.log(`[Push Notification] Ditemukan ${subscriptions.length} subscription untuk guestId: ${guestId}`);
    if (subscriptions.length === 0) {
      console.log(`[Push Notification] Batal kirim notifikasi karena tidak ada subscription aktif untuk guestId: ${guestId}`);
      return { success: true, count: 0 };
    }

    // Ambil slug tamu untuk URL notifikasi
    const guest = await prisma.guest.findUnique({
      where: { id: guestId },
      select: { slug: true },
    });

    const notifUrl = guest
      ? `/invitation/wish/${guest.slug}?t=${guestId}`
      : `/invitation`;

    const payload = {
      title: "Ucapan Kamu Dibalas! 💌",
      body: `${replyName}: "${message.substring(0, 50)}${message.length > 50 ? "..." : ""}"`,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      url: notifUrl, // Buka halaman wish tamu langsung, sudah terverifikasi
    };

    const results = await Promise.all(
      subscriptions.map((sub) =>
        sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          payload
        ).then(async (res) => {
          console.log(`[Push Notification] Hasil kirim ke endpoint ${sub.endpoint.substring(0, 45)}...:`, res);
          if (res.success) {
            await prisma.pushSubscription.update({
              where: { id: sub.id },
              data: { lastUsedAt: new Date() },
            });
          }
          return res;
        })
      )
    );

    const successCount = results.filter((r) => r.success).length;
    return { success: true, total: subscriptions.length, sent: successCount };
  } catch (error) {
    console.error("Failed to notify guest of reply:", error);
    return { success: false, error };
  }
}
