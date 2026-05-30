import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPushNotification } from "@/lib/actions/push";
import weddingData from "@/data/wedding-data.json";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // 1. Validasi Izin Akses Cron (Vercel Cron Header atau Authorization Secret)
  const authHeader = request.headers.get("authorization");
  const isVercelCron = request.headers.get("x-vercel-cron") === "true";
  const cronSecret = process.env.CRON_SECRET;

  const isAuthorized = 
    isVercelCron || 
    (cronSecret && authHeader === `Bearer ${cronSecret}`) ||
    process.env.NODE_ENV === "development"; // Izinkan di localhost untuk testing

  if (!isAuthorized) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    // 2. Baca tanggal acara Akad/Resepsi dari JSON data utama
    const mainEvent = weddingData.events?.[0];
    if (!mainEvent?.date) {
      return NextResponse.json({ success: true, message: "Tidak ada tanggal acara yang terkonfigurasi." });
    }

    const eventDate = new Date(mainEvent.date);
    const today = new Date();
    
    // Set jam ke 00:00 untuk perbandingan hari yang akurat
    const date1 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const date2 = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    
    const diffTime = date2.getTime() - date1.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    console.log(`Pemeriksaan pengingat H-1: Hari tersisa = ${diffDays}`);

    // Kita hanya memicu notifikasi jika tersisa tepat 1 hari (H-1) sebelum acara dilangsungkan
    if (diffDays !== 1) {
      return NextResponse.json({ 
        success: true, 
        message: `Bukan H-1 (Hari tersisa: ${diffDays} hari). Notifikasi pengingat dilewati.` 
      });
    }

    // 3. Cari semua subscription milik perangkat Tamu (GUEST)
    const subscriptions = await prisma.pushSubscription.findMany({
      where: {
        role: "GUEST",
        guestId: { not: null },
      },
      include: {
        guest: true,
      }
    });

    if (subscriptions.length === 0) {
      return NextResponse.json({ success: true, message: "Tidak ada perangkat tamu yang berlangganan notifikasi." });
    }

    // 4. Susun muatan payload pengingat Akad & Resepsi
    const timeString = mainEvent.startTime || "08.00 WIB";
    const venueName = mainEvent.venue?.name || "Lokasi Acara";
    
    const payload = {
      title: "Besok Hari Bahagia Kami! 💍",
      body: `Halo! Kami ingin mengingatkan bahwa acara pernikahan kami akan dilangsungkan besok mulai pukul ${timeString} di ${venueName}. Sampai jumpa!`,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      url: "/#event", // Arahkan ke event section saat diklik
    };

    // 5. Kirim notifikasi push ke seluruh tamu secara paralel
    const results = await Promise.all(
      subscriptions.map((sub) =>
        sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          payload
        ).then(async (res) => {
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

    return NextResponse.json({
      success: true,
      message: `Notifikasi pengingat H-1 berhasil dikirim ke perangkat tamu.`,
      stats: {
        total: subscriptions.length,
        sent: successCount,
        failed: subscriptions.length - successCount
      }
    });

  } catch (error: any) {
    console.error("Gagal menjalankan cron job pengingat:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Cron Server Error" },
      { status: 500 }
    );
  }
}
