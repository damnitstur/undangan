import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
  restartMusic?: () => void;
  beatCount?: number;
}

export function MusicButton({
  isPlaying,
  toggleMusic,
  restartMusic = () => {},
  beatCount = 0,
}: MusicButtonProps) {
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

  const handleToggle = () => {
    toggleMusic();
    setOpen(false);
  };

  const handleRestart = () => {
    restartMusic();
    setOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-24 right-6 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2"
    >
      {/* Dropdown menu — appears above the button */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="dropdown"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex flex-col gap-1 bg-background/95 backdrop-blur-sm border border-border rounded-2xl shadow-xl p-2 min-w-[150px]"
          >
            {/* Play / Pause */}
            <button
              onClick={handleToggle}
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

            {/* Divider */}
            <div className="h-px bg-border mx-1" />

            {/* Restart */}
            <button
              onClick={handleRestart}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary/10 text-sm font-medium text-foreground transition-colors text-left w-full"
            >
              <RotateCcw className="h-4 w-4 text-primary shrink-0" />
              <span>Dari Awal</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main floating button */}
      <div className="relative flex items-center justify-center">
        {/* Ripple Rings */}
        <AnimatePresence>
          {isPlaying && (
            <>
              <motion.div
                key={`ring1-${beatCount}`}
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute inset-0 rounded-full bg-primary/20 pointer-events-none -z-10"
                style={{ width: "48px", height: "48px" }}
              />
              <motion.div
                key={`ring2-${beatCount}`}
                initial={{ scale: 1, opacity: 0.35 }}
                animate={{ scale: 2.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
                className="absolute inset-0 rounded-full bg-primary/10 pointer-events-none -z-10"
                style={{ width: "48px", height: "48px" }}
              />
            </>
          )}
        </AnimatePresence>

        <Button
          onClick={() => setOpen((v) => !v)}
          aria-label="Music controls"
          aria-expanded={open}
          variant="secondary"
          size="icon"
          className="h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300 relative"
        >
          {isPlaying ? (
            <motion.span
              key={beatCount}
              animate={{ scale: [1, 1.18, 1] }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative flex h-5 w-5 items-center justify-center"
            >
              <Volume2 className="h-5 w-5 animate-spin" style={{ animationDuration: "8s" }} />
            </motion.span>
          ) : (
            <VolumeX className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}
