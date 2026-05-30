"use client";

import React, { useState, useEffect } from "react";
import { Bell, BellRing, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveSubscription } from "@/lib/actions/push";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PushNotificationRegisterProps {
  role: "ADMIN" | "GUEST";
  guestId?: string;
  className?: string;
}

// Mengubah string base64 VAPID key ke format Uint8Array untuk PushManager
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushNotificationRegister({
  role,
  guestId,
  className,
}: PushNotificationRegisterProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supported = "serviceWorker" in navigator && "PushManager" in window;
    setIsSupported(supported);
    if (supported) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, []);

  const handleSubscribe = async () => {
    if (!isSupported) {
      toast.error("Perangkat/browser Anda tidak mendukung Notifikasi Push.");
      return;
    }

    setLoading(true);
    try {
      // 1. Minta izin notifikasi OS (Opt-in klik tombol)
      const perm = await Notification.requestPermission();
      setPermission(perm);

      if (perm !== "granted") {
        toast.error("Izin notifikasi ditolak oleh pengguna.");
        setLoading(false);
        return;
      }

      // 2. Registrasi Service Worker lokal (sw.js)
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      // 3. Daftarkan perangkat ke Push Service Browser (Google/Apple)
      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicVapidKey) {
        throw new Error("Kunci publik VAPID tidak ditemukan di environment variable.");
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      });

      // 4. Kirim endpoint token & key enkripsi ke database Supabase
      const userAgent = navigator.userAgent;
      const res = await saveSubscription(
        JSON.parse(JSON.stringify(subscription)),
        role,
        guestId,
        userAgent
      );

      if (res.success) {
        toast.success("Notifikasi Push berhasil diaktifkan di perangkat ini! 🔔");
      } else {
        throw new Error(res.error || "Gagal mendaftarkan perangkat di server.");
      }
    } catch (error: any) {
      console.error("Gagal melakukan registrasi push:", error);
      toast.error(error.message || "Terjadi kesalahan saat mengaktifkan notifikasi.");
    } finally {
      setLoading(false);
    }
  };

  // Sembunyikan tombol jika browser/perangkat tidak mendukung push api (seperti Safari iOS biasa tanpa PWA)
  if (permission === "unsupported") {
    return null;
  }

  // Jika izin sudah diberikan sebelumnya
  if (permission === "granted") {
    return (
      <div className="flex items-center gap-2.5 text-emerald-500 font-sans text-xs bg-emerald-500/10 rounded-full px-4.5 py-3 w-fit border border-emerald-500/20 shadow-sm mx-auto">
        <BellRing className="h-4 w-4 animate-pulse shrink-0" />
        <span className="font-bold tracking-wide">Notifikasi Aktif di Perangkat Ini</span>
      </div>
    );
  }

  return (
    <div className={className}>
      <Button
        onClick={handleSubscribe}
        disabled={loading}
        size="lg"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Mengaktifkan Notifikasi...</span>
          </>
        ) : (
          <>
            <Bell className="h-4.5 w-4.5" />
            <span>
              {role === "ADMIN"
                ? "AKTIFKAN NOTIFIKASI RSVP ADMIN"
                : "AKTIFKAN PENGINGAT"}
            </span>
          </>
        )}
      </Button>

      {permission === "denied" && (
        <p className="text-[10px] text-rose-500 font-sans mt-2.5 text-center leading-relaxed font-semibold">
          Izin notifikasi terblokir di browser Anda. Silakan klik ikon gembok di URL bar browser Anda untuk memberikan izin notifikasi.
        </p>
      )}
    </div>
  );
}
