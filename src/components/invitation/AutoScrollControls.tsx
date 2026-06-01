"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Pause } from "lucide-react";

interface AutoScrollControlsProps {
  isAutoScrolling: boolean;
  setIsAutoScrolling: (v: boolean) => void;
}

export function AutoScrollControls({
  isAutoScrolling,
  setIsAutoScrolling,
}: AutoScrollControlsProps) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setIsAutoScrolling(!isAutoScrolling);
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      aria-label={isAutoScrolling ? "Pause Auto Scroll" : "Play Auto Scroll"}
      className="fixed bottom-[156px] right-6 sm:bottom-[84px] sm:right-6 z-40 h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer shrink-0"
    >
      {isAutoScrolling ? (
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Pause className="h-5 w-5" />
          <span className="absolute -inset-1 rounded-full bg-primary/30 opacity-75 animate-ping -z-10" />
        </span>
      ) : (
        <span className="relative flex h-5 w-5 items-center justify-center">
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </span>
      )}
    </button>
  );
}
