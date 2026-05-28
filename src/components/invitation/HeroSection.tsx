"use client";

import React, { useState } from "react";
import { Bell, Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface HeroSectionProps {
  settings: any;
  invitation: any;
  timeLeft: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
}

export function HeroSection({ settings, invitation, timeLeft }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState(0); // 0: Akad, 1: Resepsi
  const [alarm1Active, setAlarm1Active] = useState(true);
  const [alarm2Active, setAlarm2Active] = useState(false);
  const [calendarActive, setCalendarActive] = useState(true);

  // Get active event from settings
  const events = settings.events || [];
  const activeEvent = events[activeTab] || events[0] || {
    title: "Akad Nikah",
    startTime: "08:00",
    endTime: "09:00",
    date: new Date()
  };

  const bgImage = settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  // Format month and year for display (e.g. JUNI 2026)
  const eventDateObj = new Date(activeEvent.date);
  const eventMonthYear = eventDateObj.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric"
  }).toUpperCase();

  // Highlighted day name abbreviation
  const indonesianDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const eventDayName = indonesianDays[eventDateObj.getDay()];

  // Surrounding days list (mimicking the screenshot wheel)
  const dayWheel = ["Kam", "Jum", "Sab", "Min", "Kam", "Jum", "Sab"];

  const handleRememberMe = () => {
    toast.success("Pengingat berhasil diaktifkan! Anda akan menerima notifikasi calendar.", {
      icon: <Bell className="h-4 w-4 text-rose-500 fill-rose-500" />,
      description: `Acara: ${activeEvent.title} - ${eventMonthYear}`
    });
  };

  return (
    <section
      id="hero"
      className="min-h-screen relative flex flex-col items-center justify-between text-center px-4 py-12 text-white overflow-hidden"
    >
      {/* High-contrast grayscale background image with linear dark overlays */}
      <div
        className="absolute inset-0 bg-cover bg-center grayscale contrast-125 brightness-[0.4] -z-10"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.85)), url(${bgImage})`
        }}
      />

      {/* Top Wedding Couple Nicknames Header */}
      <div className="pt-8 space-y-1.5">
        <span className="font-serif text-sm tracking-wider text-stone-300 block">
          The wedding of
        </span>
        <h2 className="font-serif text-3xl font-bold tracking-[0.25em] uppercase text-white drop-shadow-md">
          {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
        </h2>
      </div>

      {/* Large Creative Typography Section (Left Aligned on Mobile) */}
      <div className="w-full max-w-xs text-left my-6 space-y-0.5">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-white leading-none">
          A NEW
        </h1>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-[#8b7355] leading-none">
          CHAPTER
        </h1>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-white leading-none">
          BEGINS
        </h1>
        <p className="text-stone-300 text-xs sm:text-sm font-medium tracking-wide pt-2">
          a story years in the making
        </p>
      </div>

      {/* Pill Toggle Tab Component (Akad / Resepsi) */}
      <div className="inline-flex items-center bg-black/45 border border-white/10 rounded-full p-1 backdrop-blur-md">
        <button
          onClick={() => setActiveTab(0)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-all duration-300 cursor-pointer",
            activeTab === 0
              ? "bg-white text-stone-900 shadow-md font-bold"
              : "text-white/60 hover:text-white"
          )}
        >
          Akad
        </button>
        <button
          onClick={() => setActiveTab(1)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-all duration-300 cursor-pointer",
            activeTab === 1
              ? "bg-white text-stone-900 shadow-md font-bold"
              : "text-white/60 hover:text-white"
          )}
        >
          Resepsi
        </button>
      </div>

      {/* Interactive Alarm & Calendar Card Layout */}
      <div className="w-full max-w-xs text-left mt-6 space-y-4">
        {/* Month and Year Header */}
        <h3 className="text-xs uppercase font-extrabold tracking-widest text-[#8b7355] block">
          {eventMonthYear}
        </h3>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-2 gap-4">

          {/* Column 1: Stacked Alarm Cards (Start & End Time) */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* Card 1: Start Time */}
            <div className="bg-white/10 border border-white/10 backdrop-blur-md rounded-3xl p-4 flex flex-col justify-between min-h-[85px] transition-all hover:bg-white/15">
              <div className="flex justify-between items-start">
                <span className="text-2xl font-bold font-sans tracking-tight text-white">
                  {activeEvent.startTime || "08:00"}
                </span>
                {/* Custom Toggle Switch 1 */}
                <button
                  type="button"
                  onClick={() => setAlarm1Active(!alarm1Active)}
                  className={cn(
                    "w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shadow-inner",
                    alarm1Active ? "bg-white" : "bg-white/20"
                  )}
                >
                  <span
                    className={cn(
                      "w-3.5 h-3.5 rounded-full shadow transition-transform",
                      alarm1Active ? "translate-x-3.5 bg-stone-900" : "translate-x-0 bg-white"
                    )}
                  />
                </button>
              </div>
              <span className="text-[10px] text-stone-400 font-semibold tracking-wide mt-2 block">
                {activeTab === 0 ? "Akad Alert" : "Resepsi Alert"}
              </span>
            </div>

            {/* Card 2: End Time */}
            <div className="bg-white/10 border border-white/10 backdrop-blur-md rounded-3xl p-4 flex flex-col justify-between min-h-[85px] transition-all hover:bg-white/15">
              <div className="flex justify-between items-start">
                <span className="text-2xl font-bold font-sans tracking-tight text-white">
                  {activeEvent.endTime || "09:00"}
                </span>
                {/* Custom Toggle Switch 2 */}
                <button
                  type="button"
                  onClick={() => setAlarm2Active(!alarm2Active)}
                  className={cn(
                    "w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shadow-inner",
                    alarm2Active ? "bg-white" : "bg-white/20"
                  )}
                >
                  <span
                    className={cn(
                      "w-3.5 h-3.5 rounded-full shadow transition-transform",
                      alarm2Active ? "translate-x-3.5 bg-stone-900" : "translate-x-0 bg-white"
                    )}
                  />
                </button>
              </div>
              <span className="text-[10px] text-stone-400 font-semibold tracking-wide mt-2 block">
                {activeTab === 0 ? "Akad Alert" : "Resepsi Alert"}
              </span>
            </div>
          </div>

          {/* Column 2: Day Wheel Selection Card */}
          <div className="bg-white/10 border border-white/10 backdrop-blur-md rounded-3xl p-4 flex flex-col justify-between min-h-[186px] transition-all hover:bg-white/15">
            <div className="flex justify-between items-start mb-2">
              <Calendar className="h-4.5 w-4.5 text-stone-300" />
              {/* Custom Toggle Switch 3 */}
              <button
                type="button"
                onClick={() => setCalendarActive(!calendarActive)}
                className={cn(
                  "w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shadow-inner",
                  calendarActive ? "bg-white" : "bg-white/20"
                )}
              >
                <span
                  className={cn(
                    "w-3.5 h-3.5 rounded-full shadow transition-transform",
                    calendarActive ? "translate-x-3.5 bg-stone-900" : "translate-x-0 bg-white"
                  )}
                />
              </button>
            </div>

            {/* Scrolling Day List wheel layout */}
            <div className="flex flex-col space-y-0.5 text-xs text-stone-400/60 font-semibold select-none">
              {dayWheel.map((day, idx) => {
                // If it is index 3 ("Min"), highlight it to match the screenshot Sunday wedding
                const isSelected = idx === 3;

                if (isSelected) {
                  return (
                    <div
                      key={idx}
                      className="bg-[#8b7355] text-white flex justify-between items-center px-2 py-0.5 rounded-lg text-xs font-bold shadow-sm"
                    >
                      <span>{day}</span>
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  );
                }

                return (
                  <span key={idx} className="px-2 py-0.5">
                    {day}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Pill Button "REMEMBER ME" */}
      <div className="w-full flex justify-center mt-6">
        <button
          onClick={handleRememberMe}
          className="bg-[#8b7355] hover:bg-[#725e46] text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-97 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span>REMEMBER ME</span>
        </button>
      </div>
    </section>
  );
}
