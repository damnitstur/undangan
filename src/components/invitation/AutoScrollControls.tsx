"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, Pause, Play, RotateCcw, Square } from "lucide-react";

interface AutoScrollControlsProps {
  isAutoScrolling: boolean;
  autoScrollStopped: boolean;
  setIsAutoScrolling: (v: boolean) => void;
  stopAutoScroll: () => void;
  restartAutoScroll: () => void;
}

export function AutoScrollControls({
  isAutoScrolling,
  autoScrollStopped,
  setIsAutoScrolling,
  stopAutoScroll,
  restartAutoScroll,
}: AutoScrollControlsProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const close = () => setOpen(false);

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen((v) => !v);
  };

  // ── Dropdown states ──────────────────────────────────────────────────────
  // Playing    → Jeda | Stop | Dari Awal
  // Paused     → Lanjutkan | Stop | Dari Awal
  // Stopped    → Dari Awal (only — no resume possible)

  const isPlaying = isAutoScrolling;
  const isPaused = !isAutoScrolling && !autoScrollStopped;
  const isStopped = autoScrollStopped;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-[156px] right-6 sm:bottom-[84px] sm:right-6 z-40 flex flex-col items-end gap-2"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="as-dropdown"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex flex-col gap-1 bg-background/95 backdrop-blur-sm border border-border rounded-2xl shadow-xl p-2 min-w-[160px]"
          >
            {/* Jeda / Lanjutkan — hidden when stopped */}
            {!isStopped && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsAutoScrolling(!isAutoScrolling);
                    close();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary/10 text-sm font-medium text-foreground transition-colors text-left w-full"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 text-primary shrink-0" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 text-primary shrink-0" />
                      <span>Lanjutkan</span>
                    </>
                  )}
                </button>

                <div className="h-px bg-border mx-1" />
              </>
            )}

            {/* Stop — hidden when already stopped */}
            {!isStopped && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    stopAutoScroll();
                    close();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-destructive/10 text-sm font-medium text-destructive transition-colors text-left w-full"
                >
                  <Square className="h-4 w-4 shrink-0" />
                  <span>Stop</span>
                </button>

                <div className="h-px bg-border mx-1" />
              </>
            )}

            {/* Dari Awal — always visible */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                restartAutoScroll();
                close();
              }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary/10 text-sm font-medium text-foreground transition-colors text-left w-full"
            >
              <RotateCcw className="h-4 w-4 text-primary shrink-0" />
              <span>Dari Awal</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main button */}
      <button
        onClick={handleButtonClick}
        aria-label="Auto scroll controls"
        aria-expanded={open}
        className="h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer shrink-0"
      >
        {isPlaying ? (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <Pause className="h-5 w-5" />
            <span className="absolute -inset-1 rounded-full bg-primary/30 opacity-75 animate-ping -z-10" />
          </span>
        ) : isStopped ? (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <Square className="h-4 w-4 text-destructive/70" />
          </span>
        ) : (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <ChevronDown className="h-5 w-5 animate-bounce" />
          </span>
        )}
      </button>
    </div>
  );
}
