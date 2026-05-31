"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Pause } from "lucide-react";

interface AutoScrollControlsProps {
  isAutoScrolling: boolean;
  setIsAutoScrolling: (v: boolean) => void;
  scrollSpeed: number;
  setScrollSpeed: (v: number) => void;
  showSpeedPill: boolean;
  setShowSpeedPill: (v: boolean) => void;
}

export function AutoScrollControls({
  isAutoScrolling,
  setIsAutoScrolling,
  scrollSpeed,
  setScrollSpeed,
  showSpeedPill,
  setShowSpeedPill,
}: AutoScrollControlsProps) {
  const speedLabel = scrollSpeed === 2.6 ? "3x" : scrollSpeed === 1.6 ? "2x" : "1x";

  return (
    <>
      {/* Speed Options Pill — Slides up from above the speed badge */}
      <AnimatePresence>
        {isAutoScrolling && showSpeedPill && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="fixed bottom-[264px] right-6 sm:bottom-[192px] sm:right-6 z-40 flex flex-col items-center w-12 bg-white/5 border border-primary/25 rounded-3xl py-2 gap-1 shadow-lg backdrop-blur-sm overflow-hidden"
          >
            {([
              { label: "3x", val: 2.6 },
              { label: "2x", val: 1.6 },
              { label: "1x", val: 0.85 },
            ] as const).map(({ label, val }) => (
              <button
                key={label}
                onClick={(e) => {
                  e.stopPropagation();
                  setScrollSpeed(val);
                  setShowSpeedPill(false);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 font-black text-[10px] cursor-pointer ${scrollSpeed === val
                  ? "bg-primary text-foreground"
                  : "hover:bg-white/10 text-foreground/80"
                  }`}
              >
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Speed Badge — Only visible when actively scrolling */}
      {isAutoScrolling && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowSpeedPill(!showSpeedPill);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="fixed bottom-[216px] right-[30px] sm:bottom-[144px] sm:right-[30px] z-40 h-9 w-9 rounded-full shadow-md bg-primary text-foreground font-black text-[10px] border border-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer"
          title="Change Scroll Speed"
        >
          {speedLabel}
        </button>
      )}

      {/* Auto-Scroll Play/Pause Button */}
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
    </>
  );
}
