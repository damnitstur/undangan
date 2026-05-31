"use client";

import React, { useEffect } from "react";
import { ChevronUp } from "lucide-react";
import { motion } from "motion/react";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: () => void;
}

export function WelcomeScreen({ guest, onOpen }: WelcomeScreenProps) {
  // Listen for scroll / swipe triggers to automatically open the invitation
  useEffect(() => {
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
  }, [onOpen]);

  return (
    <motion.div
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.8, bottom: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.y < -50) { // Dragged up by more than 50px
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

      {/* Centered circular Starts button at the bottom */}
      <motion.div
        className="w-full flex justify-center pb-8"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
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
    </motion.div>
  );
}
