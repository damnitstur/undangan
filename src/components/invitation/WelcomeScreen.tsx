/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { SquarePlay, Heart, Sun, Moon } from "lucide-react";
import { motion } from "motion/react";
import type { MotionMode } from "@/types/motion";
import { Button } from "@/components/ui/button";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: (mode: MotionMode) => void;
  loadProgress: number;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

// Module-level constants — stable references, tidak dibuat ulang tiap render
const WS_DIV1_I = { y: 0, opacity: 1 } as const;
const WS_DIV1_E = { y: "-100svh", opacity: 0.9 } as const;
const WS_DIV1_T = { duration: 0.85, ease: [0.76, 0, 0.24, 1] } as const;

const WS_SPAN_I = { opacity: 0, y: 20 } as const;
const WS_SPAN_A = { opacity: 1, y: 0 } as const;
const WS_SPAN_T = { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 } as const;

const WS_H1_I = { opacity: 0, y: 24 } as const;
const WS_H1_A = { opacity: 1, y: 0 } as const;
const WS_H1_T = { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.38 } as const;

const WS_DIV2_I = { opacity: 0, y: 15 } as const;
const WS_DIV2_A = { opacity: 1, y: 0 } as const;
const WS_DIV2_T = { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 } as const;

const WS_PROGRESS_I = { width: 0 } as const;
const WS_PROGRESS_T = { duration: 0.3, ease: "easeOut" } as const;

const WS_DIV3_I = { opacity: 0, y: 16 } as const;
const WS_DIV3_A = { opacity: 1, y: 0 } as const;
const WS_DIV3_T = { duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

export function WelcomeScreen({
  guest,
  settings,
  invitation,
  onOpen,
  loadProgress,
  isDark = false,
  onToggleTheme = () => { },
}: WelcomeScreenProps) {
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
      initial={WS_DIV1_I}
      exit={WS_DIV1_E}
      transition={WS_DIV1_T}
      className="fixed inset-0 z-50 max-w-md grid justify-between grid-cols-[2rem_1px_minmax(var(--container-2xs),_1fr)_1px_2rem] grid-rows-[0.1fr_0.5fr_1fr_1fr_1fr_0.1fr] text-left select-none touch-none relative overflow-hidden"
    >
      <div className='col-[2/2] h-full row-[1/6] border-l w-full z-10 pointer-events-none' />
      <div className='col-[4/4] h-full row-[1/6] border-r w-full z-10 pointer-events-none' />
      <div className="flex items-center justify-between py-2 pl-[2.625rem] pr-[2.625rem] mx-[-2rem] row-[1/1] border-b col-[3/3] z-50">
        {/* Dark Mode Switcher */}
        <Button
          onClick={onToggleTheme}
          variant="ghost"
          size="icon"
          className="w-8 h-8 rounded-full border border-border text-foreground hover:bg-foreground/5 cursor-pointer relative z-50 pointer-events-auto"
          aria-label="Toggle dark mode"
          suppressHydrationWarning
        >
          {isDark ? (
            <Sun className="h-4 w-4 fill-foreground" suppressHydrationWarning />
          ) : (
            <Moon className="h-4 w-4 text-foreground fill-foreground" suppressHydrationWarning />
          )}
        </Button>

        {/* Connection status */}
        <div className="flex items-center gap-4">
          {latency !== null ? (
            <>
              <span className="text-[10px] text-foreground/50 font-semibold tracking-wider uppercase">
                {latency < 100
                  ? "Excellent Connection"
                  : latency < 300
                    ? "Stable Connection"
                    : "Slow Connection"}
              </span>
              <div className="flex items-center gap-1.5 text-[10px] text-foreground/60 font-mono font-bold bg-foreground/5 px-2.5 py-1 rounded-full border border-border">
                <span className={`w-1.5 h-1.5 rounded-full ${latency < 100
                  ? "bg-green-400"
                  : latency < 300
                    ? "bg-yellow-400"
                    : "bg-red-400"
                  }`} />
                <span>{latency} ms</span>
              </div>
            </>
          ) : (
            <span className="text-[10px] text-foreground/30 font-semibold tracking-wider uppercase animate-pulse">
              Checking connection...
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 flex relative pt-24 flex-col justify-center max-w-sm space-y-6 col-[3/3]">
        <div className="space-y-2.5">
          <motion.span
            initial={WS_SPAN_I}
            animate={WS_SPAN_A}
            transition={WS_SPAN_T}
            className="text-xl mx-[-2rem] pl-[2.625rem] sm:text-3xl border-b font-sans tracking-tight block leading-tight text-muted-foreground"
          >
            <span className='text-sm'>Welcome,</span><br /><span className="text-primary font-medium">{guest?.name || "Tur"}</span>
          </motion.span>

          <motion.h1
            initial={WS_H1_I}
            animate={WS_H1_A}
            transition={WS_H1_T}
            className="text-2xl border-b mx-[-2rem] pl-[2.625rem] font-sans font-extrabold tracking-tight leading-none text-muted-foreground"
          >
            A special day,<br />thoughtfully shared.
          </motion.h1>
        </div>

        {settings && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="pt-5  border-border flex flex-col gap-1.5 col-span-2"
          >
            <span className="text-[10px] mx-[-2rem] pl-[2.625rem] uppercase  font-bold tracking-widest text-muted-foreground">
              The Wedding of
            </span>
            <h2 className="text-2xl border-y mx-[-2rem] pl-[2.625rem] sm:text-3xl  text-foreground font-light tracking-wide flex items-center gap-2">
              <span className="font-semibold">{settings.groom?.nickname || "Pria"}</span><span className='text-primary border-x block px-2.5'>&</span>
              <span className="font-semibold">{settings.bride?.nickname || "Nita"}</span>
            </h2>
          </motion.div>
        )}
      </div>
      <div className="flex flex-col gap-6 pt-10 pb-4 px-12 col-[3/3] mx-[-2rem] pr-[2.625rem]">
        <motion.div
          initial={WS_DIV2_I}
          animate={WS_DIV2_A}
          transition={WS_DIV2_T}
          className="flex flex-col gap-2.5 font-sans text-xs"
        >
          <div className="flex justify-between items-center text-foreground/60 font-semibold uppercase tracking-wider text-[9px]">
            <span>Audio Preload</span>
            <span className="font-mono font-bold text-foreground">{loadProgress}%</span>
          </div>
          {/* Progress bar wrapper */}
          <div className="w-full h-1.5 bg-foreground/10 rounded-full overflow-hidden">
            <motion.div
              initial={WS_PROGRESS_I}
              animate={{ width: `${loadProgress}%` }}
              transition={WS_PROGRESS_T}
              className="h-full bg-green-500"
            />
          </div>
        </motion.div>
        <motion.div
          initial={WS_DIV3_I}
          animate={WS_DIV3_A}
          transition={WS_DIV3_T}
          className="grid grid-cols-1 gap-4"
        >

          <Button
            onClick={() => {
              localStorage.setItem("motion-mode", "full");
              onOpen("full");
            }}
            size="lg"
            className="w-full h-12 rounded cursor-pointer shadow-md active:scale-95 transition-all bg-primary text-primary-foreground hover:opacity-95 text-xs font-semibold"
          >
            {loadProgress < 100 ? (
              <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin mr-2" />
            ) : (
              <SquarePlay className="w-4 h-4 mr-2" />
            )}
            <span>{loadProgress < 100 ? `Loading (${loadProgress}%)` : "Animation On"}</span>
          </Button>
          <Button
            onClick={() => {
              localStorage.setItem("motion-mode", "off");
              onOpen("off");
            }}
            variant="outline"
            size="lg"
            className="w-full h-12 rounded cursor-pointer hover:bg-foreground/5 active:scale-95 transition-all text-xs font-semibold"
          >
            <span>Animation Off</span>
          </Button>
        </motion.div>
      </div>
      <div className='border-t mx-[-2rem] pr-[2.625rem]' />
      <div className='col-[1/1] relative h-full row-[1/6] w-full pointer-events-none'>
        <div className='tur w-full h-full absolute inset-0 -z-10'></div>
      </div>
      <div className='border-t w-full' />
      <div className='col-[5/5] relative h-full row-[1/6] w-full pointer-events-none'>
        <div className='tur w-full h-full absolute inset-0 -z-10'></div>
      </div>
    </motion.div>
  );
}
