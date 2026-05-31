/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { motion } from "motion/react";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: () => void;
  loadProgress: number;
}

export function WelcomeScreen({ guest, onOpen, loadProgress }: WelcomeScreenProps) {
  const [latency, setLatency] = useState<number | null>(null);

  // Connection latency test (runs periodically every 3 seconds)
  useEffect(() => {
    const testLatency = async () => {
      try {
        const start = performance.now();
        // Ping index/favicon with cache-buster to check server round-trip latency
        await fetch("/favicon.ico?cb=" + Date.now(), { method: "HEAD" });
        const end = performance.now();
        setLatency(Math.round(end - start));
      } catch (err) {
        console.warn("Latency test failed:", err);
      }
    };

    testLatency();
    const interval = setInterval(testLatency, 3000);

    return () => clearInterval(interval);
  }, []);

  // Listen for scroll / swipe triggers to automatically open the invitation
  useEffect(() => {
    if (latency === null) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        onOpen();
      }
    };

    let startY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!startY) return;
      const currentY = e.touches[0].clientY;
      const diff = startY - currentY;
      if (diff > 45) { // Swipe up by more than 45px
        onOpen();
        startY = 0;
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [onOpen, latency]);

  return (
    <motion.div
      drag={latency !== null ? "y" : false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.8, bottom: 0 }}
      onDragEnd={(_, info) => {
        if (latency !== null && info.offset.y < -50) { // Dragged up by more than 50px
          onOpen();
        }
      }}
      initial={{ y: 0, opacity: 1 }}
      exit={{ y: "-100svh", opacity: 0.9 }}

      transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-50 flex flex-col justify-between p-10 bg-primary text-white text-left select-none touch-pan-y"
    >
      {/* Top spacing / blank area */}
      <div className="flex-1 flex flex-col justify-center max-w-sm mt-16 space-y-4 pointer-events-none">
        {/* Guest Greeting line */}
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="text-2xl sm:text-3xl font-sans tracking-wide text-foreground font-semibold block leading-tight"
        >
          Welcome, {guest?.name || "Tur"}
        </motion.span>

        {/* Large premium title stacked below */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.38 }}
          className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-white leading-tight"
        >
          A special day, thoughtfully shared.
        </motion.h1>
      </div>

      {/* Connection & Preload status card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
        className="max-w-sm w-full mx-auto bg-card rounded-2xl p-4 flex flex-col gap-3 font-sans text-xs shadow-lg mb-6"
      >
        <div className="flex justify-between items-center text-white/60">
          <span className="flex items-center gap-1.5 font-medium">
            <span
              className={`w-2 h-2 rounded-full ${latency !== null
                ? latency < 100
                  ? "bg-green-400"
                  : latency < 300
                    ? "bg-yellow-400"
                    : "bg-red-400"
                : "bg-neutral-500 animate-pulse"
                }`}
            />
            Connection Latency
          </span>
          <span
            className={`font-mono font-bold ${latency !== null
              ? latency < 100
                ? "text-green-400"
                : latency < 300
                  ? "text-yellow-400"
                  : "text-red-400"
              : "text-white"
              }`}
          >
            {latency !== null ? `${latency} ms` : "testing..."}
          </span>
        </div>

        {latency !== null && (
          <div className="text-[10px] text-white/80 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5">
            <span>
              {latency < 100
                ? "Jaringanmu sangat bagus!"
                : latency < 300
                  ? "Koneksimu cukup stabil."
                  : "Jaringan lambat, pemuatan mungkin memakan waktu."}
            </span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-white/60">
            <span>Audio Preload</span>
            <span className="font-mono text-white font-bold">{loadProgress}%</span>
          </div>
          {/* Progress bar wrapper */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${loadProgress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
            />
          </div>
        </div>
      </motion.div>

      {/* Centering the Starts button at the bottom */}
      <div className="w-full h-32 flex justify-center items-center pb-8">
        {latency !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              onClick={onOpen}
              className="w-24 h-24 rounded-full bg-foreground text-background flex flex-col items-center justify-center gap-1.5 shadow-2xl transition-shadow cursor-pointer hover:shadow-black/25 active:scale-95 border-none outline-none z-10"
            >
              <ChevronUp className="h-6 w-6 text-background stroke-[3.5] animate-bounce" />
              <span className="text-xs uppercase font-extrabold tracking-wider font-sans leading-none">
                Starts
              </span>
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
