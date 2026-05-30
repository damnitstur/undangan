"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Bell, Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import LiquidGlass from "liquid-glass-react";
import { saveSubscription } from "@/lib/actions/push";

interface HeroSectionProps {
  guest?: any;
  settings: any;
  invitation?: any;
  timeLeft?: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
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

export function HeroSection({ guest, settings }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState(0); // 0: Akad, 1: Resepsi
  const [alarm1Active, setAlarm1Active] = useState(false);
  const [alarm2Active, setAlarm2Active] = useState(false);
  const [calendarActive, setCalendarActive] = useState(false);

  // Cek apakah permission sudah disetujui sebelumnya, jika ya aktifkan toggle secara visual
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setAlarm1Active(true);
      setCalendarActive(true);
    }
  }, []);

  // Helper untuk melakukan pendaftaran Web Push
  const triggerPushSubscription = async (onSuccess: () => void, onError: () => void) => {
    if (!("serviceWorker" in navigator && "PushManager" in window)) {
      toast.error("Perangkat/browser Anda tidak mendukung Notifikasi Push.");
      onError();
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        toast.error("Izin notifikasi ditolak oleh pengguna.");
        onError();
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicVapidKey) {
        throw new Error("Kunci publik VAPID tidak ditemukan.");
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      });

      const userAgent = navigator.userAgent;
      const res = await saveSubscription(
        JSON.parse(JSON.stringify(subscription)),
        "GUEST",
        guest?.id,
        userAgent
      );

      if (res.success) {
        toast.success("Pengingat diaktifkan! 🔔");
        onSuccess();
      } else {
        throw new Error(res.error || "Gagal menyimpan subscription.");
      }
    } catch (error: any) {
      console.error("Gagal mengaktifkan push:", error);
      toast.error(error.message || "Gagal mengaktifkan pengingat notifikasi.");
      onError();
    }
  };

  const handleToggleAlarm1 = async () => {
    if (!alarm1Active) {
      await triggerPushSubscription(
        () => setAlarm1Active(true),
        () => setAlarm1Active(false)
      );
    } else {
      setAlarm1Active(false);
      toast.success("Pengingat Akad dinonaktifkan.");
    }
  };

  const handleToggleAlarm2 = async () => {
    if (!alarm2Active) {
      await triggerPushSubscription(
        () => setAlarm2Active(true),
        () => setAlarm2Active(false)
      );
    } else {
      setAlarm2Active(false);
      toast.success("Pengingat Resepsi dinonaktifkan.");
    }
  };

  const handleToggleCalendar = async () => {
    if (!calendarActive) {
      await triggerPushSubscription(
        () => setCalendarActive(true),
        () => setCalendarActive(false)
      );
    } else {
      setCalendarActive(false);
      toast.success("Pengingat Kalender dinonaktifkan.");
    }
  };

  // Day list scrolling and snapping logic
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const scrollToSelected = (behavior: ScrollBehavior = "smooth") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const selectedElement = container.children[3] as HTMLElement;
    if (!selectedElement) return;

    const targetScrollTop =
      selectedElement.offsetTop +
      selectedElement.offsetHeight / 2 -
      container.offsetHeight / 2;

    container.scrollTo({ top: targetScrollTop, behavior });
  };

  const handleScroll = () => {
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => scrollToSelected("smooth"), 600);
  };

  React.useEffect(() => {
    const timer = setTimeout(() => scrollToSelected("instant" as ScrollBehavior), 150);
    return () => {
      clearTimeout(timer);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [activeTab]);

  React.useEffect(() => {
    const handleResize = () => scrollToSelected("instant" as ScrollBehavior);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const events = settings.events || [];
  const activeEvent = events[activeTab] || events[0] || {
    title: "Akad Nikah",
    startTime: "08:00",
    endTime: "09:00",
    date: new Date(),
  };

  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/fdbf49cbf3214553286e0d106d7740d6.jpg";

  const eventDateObj = new Date(activeEvent.date);
  const eventMonthYear = eventDateObj
    .toLocaleDateString("id-ID", { month: "long", year: "numeric" })
    .toUpperCase();
  const indonesianDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  const dayWheel = Array.from({ length: 7 }, (_, i) => {
    const offset = i - 3;
    const targetDate = new Date(eventDateObj);
    targetDate.setDate(eventDateObj.getDate() + offset);
    return indonesianDays[targetDate.getDay()];
  });

  const handleRememberMe = () => {
    toast.success("Pengingat berhasil diaktifkan!", {
      icon: <Bell className="h-4 w-4 text-primary fill-primary" />,
      description: `Acara: ${activeEvent.title} - ${eventMonthYear}`,
    });
  };

  return (
    <section
      id="event"
      className="min-h-svh relative flex flex-col items-center justify-between text-center px-4 py-6 text-foreground overflow-hidden"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          sizes="100vw"
          className="object-cover grayscale"
        />
        <div className="absolute inset-0 bg-black/55" />
      </div>
      <div />
      <div className="inline-flex items-center mt-2.5 bg-white/15 backdrop-blur-sm rounded-full p-1 relative z-10">
        <button
          onClick={() => setActiveTab(0)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-colors duration-300 cursor-pointer relative",
            activeTab === 0
              ? "bg-primary text-foreground font-bold"
              : "text-foreground/60 hover:text-foreground"
          )}
        >
          <span>Akad</span>
        </button>
        <button
          onClick={() => setActiveTab(1)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-colors duration-300 cursor-pointer relative",
            activeTab === 1
              ? "bg-primary text-foreground font-bold"
              : "text-foreground/60 hover:text-foreground"
          )}
        >
          <span>Resepsi</span>
        </button>
      </div>

      {/* Cards grid */}
      <div className="w-full text-left mt-6 max-w-md space-y-4">
        <h3 className="text-xl uppercase font-extrabold tracking-widest text-foreground block">
          {eventMonthYear}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-4">
            <div className="relative w-full h-[130px]">
              <LiquidGlass
                cornerRadius={24}
                padding="0"
                mode="standard"
                elasticity={0}
                style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer bg-white/10 rounded-[24px]"
              >
                <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                  <div className="flex justify-end w-full">
                    <button
                      type="button"
                      onClick={handleToggleAlarm1}
                      className={cn(
                        "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                        alarm1Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                      )}
                    >
                      <span
                        className={cn(
                          "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                          alarm1Active
                            ? "bg-background translate-x-3.5 scale-100"
                            : "bg-foreground translate-x-0 scale-90"
                        )}
                      />
                    </button>
                  </div>
                  <div className="mt-1 text-left space-y-1">
                    <span className="text-2xl font-bold font-sans tracking-tight text-foreground block">
                      {activeEvent.startTime || "08:00"}
                    </span>
                    <span className="text-xs text-foreground/60 font-semibold tracking-wide block">
                      {activeTab === 0 ? "Akad" : "Resepsi"}
                    </span>
                  </div>
                </div>
              </LiquidGlass>
            </div>

            {/* Card 2: End time */}
            <div className="relative w-full h-[130px]">
              <LiquidGlass
                cornerRadius={24}
                padding="0"
                mode="standard"
                elasticity={0}
                style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer bg-white/10 rounded-[24px]"
              >
                <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                  <div className="flex justify-end w-full">
                    <button
                      type="button"
                      onClick={handleToggleAlarm2}
                      className={cn(
                        "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                        alarm2Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                      )}
                    >
                      <span
                        className={cn(
                          "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                          alarm2Active
                            ? "bg-background translate-x-3.5 scale-100"
                            : "bg-foreground translate-x-0 scale-90"
                        )}
                      />
                    </button>
                  </div>
                  <div className="mt-1 text-left space-y-1">
                    <span className="text-2xl font-bold font-sans tracking-tight text-foreground block">
                      {activeEvent.endTime || "09:00"}
                    </span>
                    <span className="text-xs text-foreground/60 font-semibold tracking-wide block">
                      {activeTab === 0 ? "Akad" : "Resepsi"}
                    </span>
                  </div>
                </div>
              </LiquidGlass>
            </div>
          </div>

          {/* Column 2: Day Wheel */}
          <div className="relative w-full h-[274px]">
            <LiquidGlass
              cornerRadius={24}
              padding="0"
              mode="standard"
              elasticity={0}
              style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
              className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none bg-white/10 rounded-[24px]"
            >
              <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                <div className="flex justify-between items-start">
                  <Calendar className="h-4.5 w-4.5 text-foreground/80" />
                  <button
                    type="button"
                    onClick={handleToggleCalendar}
                    className={cn(
                      "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                      calendarActive ? "bg-primary-foreground" : "bg-primary-foreground/20"
                    )}
                  >
                    <span
                      className={cn(
                        "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                        calendarActive
                          ? "bg-background translate-x-3.5 scale-100"
                          : "bg-foreground translate-x-0 scale-90"
                      )}
                    />
                  </button>
                </div>

                <div className="relative flex-1 overflow-hidden w-full mt-2">
                  <div
                    ref={scrollContainerRef}
                    onScroll={handleScroll}
                    className="h-full overflow-y-auto snap-y snap-mandatory scrollbar-none flex flex-col space-y-2 text-xl text-foreground/40 font-semibold select-none"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {dayWheel.map((day, idx) => {
                      const isSelected = idx === 3;
                      if (isSelected) {
                        return (
                          <div
                            key={idx}
                            className="bg-primary text-foreground flex justify-between items-center px-3 py-1 rounded-xl font-bold shadow-md snap-center shrink-0 mx-1"
                          >
                            <span>{day}</span>
                            <Check className="h-4 w-4 stroke-[3]" />
                          </div>
                        );
                      }
                      return (
                        <div
                          key={idx}
                          className="px-3 py-1 snap-center shrink-0 flex items-center justify-start text-foreground/40"
                        >
                          {day}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </LiquidGlass>
          </div>
        </div>
      </div>
      <div className="w-full flex justify-center mt-6">
        <Button
          onClick={handleRememberMe}
          className="relative overflow-hidden bg-primary hover:bg-primary/95 text-foreground font-bold py-3.5 px-8 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-97 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider cursor-pointer h-auto"
        >
          <Bell className="h-4 w-4" />
          <span>REMEMBER ME</span>
        </Button>
      </div>
      <div className="w-full text-left max-w-md mt-6 mb-4">
        <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-none">
          The Long
        </h1>
        <h1 className="text-6xl font-bold tracking-tighter leading-none">
          Story Short
        </h1>
      </div>
    </section>
  );
}
