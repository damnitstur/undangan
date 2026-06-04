/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { Music, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { MotionMode } from "@/types/motion";
import { Button } from "@/components/ui/button";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: (mode: MotionMode) => void;
  loadProgress: number;
}

export function WelcomeScreen({ guest, onOpen, loadProgress }: WelcomeScreenProps) {
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    const testLatency = async () => {
      try {
        const start = performance.now();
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


  return (
    <motion.div
      initial={{ y: 0, opacity: 1 }}
      exit={{ y: "-100svh", opacity: 0.9 }}
      transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-50 bg-card max-w-md flex flex-col p-4 justify-center text-left select-none touch-none">
      <div className="flex flex-col justify-center  max-w-sm space-y-2.5 pointer-events-none">
        <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="text-2xl sm:text-3xl font-sans tracking-wide font-semibold block leading-tight"
        >
          Welcome, <span className="text-primary">{guest?.name || "Tur"}</span>
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.38 }}
          className="text-4xl sm:text-5xl font-sans font-bold tracking-tight leading-tight"
        >
          A special day, thoughtfully shared.
        </motion.h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
        className="w-full flex flex-col gap-3 font-sans text-xs py-6 mt-6"
      >
        <div className="flex justify-between items-center">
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
              : "text-muted-foreground"
              }`}
          >
            {latency !== null ? `${latency} ms` : "testing..."}
          </span>
        </div>

        {latency !== null && (
          <div className="text-xs bg-foreground/5 px-2.5 py-1.5 rounded-lg border border-border flex items-center gap-1.5">
            <span>
              {latency < 100
                ? "Excellent network speed"
                : latency < 300
                  ? "Stable connection"
                  : "Slow connection"}
            </span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span>Audio Preload</span>
            <span className="font-mono font-bold">{loadProgress}%</span>
          </div>
          {/* Progress bar wrapper */}
          <div className="w-full h-1.5 bg-foreground/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${loadProgress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
            />
          </div>
        </div>
      </motion.div>

      <div className="w-full flex flex-col items-center gap-3 pb-10">
        {loadProgress >= 100 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3 w-full"
          >
            {/* Buka dengan Animasi */}
            <Button
              onClick={() => {
                localStorage.setItem("motion-mode", "full");
                onOpen("full");
              }}
              className="w-full h-12"
            >
              <Music className="h-4.5 w-4.5 shrink-0" />
              <span>Open with Animation</span>
            </Button>

            {/* Buka Tanpa Animasi */}
            <Button
              onClick={() => {
                localStorage.setItem("motion-mode", "off");
                onOpen("off");
              }}
              variant="outline"
              className="w-full h-12"
            >
              <Zap className="h-4.5 w-4.5 shrink-0" />
              <span>Open without Animation</span>
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
