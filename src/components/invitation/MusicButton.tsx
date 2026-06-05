import React, { useState, useEffect } from "react";
import { Volume2, VolumeX, RotateCcw, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import animConfig from "@/data/animation-config.json";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const MB_RING1_I  = { scale: 1, opacity: 0.5 } as const;
const MB_RING2_I  = { scale: 1, opacity: 0.35 } as const;
const MB_RING_A1  = { scale: 1.8, opacity: 0 } as const;
const MB_RING_A2  = { scale: 2.5, opacity: 0 } as const;
const MB_RING_EXIT = { opacity: 0 } as const;
const MB_T55      = { duration: 0.55, ease: "easeOut" } as const;
const MB_T55D1    = { duration: 0.55, ease: "easeOut", delay: 0.1 } as const;
const MB_SCALE_A  = { scale: [1, 1.18, 1] };
const MB_T30      = { duration: 0.3, ease: "easeOut" } as const;

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
  restartMusic?: () => void;
}

const BEAT_MS = (60 / animConfig.audio.bpm) * 1000; // ~529ms at 113.994 BPM

const TriggerButton = React.forwardRef<
  HTMLDivElement,
  { isPlaying: boolean } & React.HTMLAttributes<HTMLDivElement>
>(({ isPlaying, ...props }, ref) => {
  // Local tick inside TriggerButton — drives ripple/pulse animations
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => setTick((t) => t + 1), BEAT_MS);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center"
      {...props}
    >
      {/* Ripple Rings — on beat */}
      <AnimatePresence>
        {isPlaying && (
          <>
            <motion.div
              key={`ring1-${tick}`}
              initial={MB_RING1_I}
              animate={MB_RING_A1}
              exit={MB_RING_EXIT}
              transition={MB_T55}
              className="absolute inset-0 rounded-full bg-primary/20 pointer-events-none -z-10"
              style={{ width: "48px", height: "48px" }}
            />
            <motion.div
              key={`ring2-${tick}`}
              initial={MB_RING2_I}
              animate={MB_RING_A2}
              exit={MB_RING_EXIT}
              transition={MB_T55D1}
              className="absolute inset-0 rounded-full bg-primary/10 pointer-events-none -z-10"
              style={{ width: "48px", height: "48px" }}
            />
          </>
        )}
      </AnimatePresence>

      <Button
        aria-label="Music controls"
        variant="secondary"
        size="icon"
        className="h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300 relative"
      >
        {isPlaying ? (
          <motion.span
            key={tick}
            animate={MB_SCALE_A}
            transition={MB_T30}
            className="relative flex h-5 w-5 items-center justify-center"
          >
            <Volume2 className="h-5 w-5 animate-spin" style={{ animationDuration: "8s" }} />
          </motion.span>
        ) : (
          <VolumeX className="h-5 w-5" />
        )}
      </Button>
    </div>
  );
});

TriggerButton.displayName = "TriggerButton";

export function MusicButton({
  isPlaying,
  toggleMusic,
  restartMusic = () => {},
}: MusicButtonProps) {
  return (
    <div className="fixed bottom-24 right-6 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <TriggerButton isPlaying={isPlaying} />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="top"
          align="end"
          sideOffset={10}
          className="w-auto bg-background/95 backdrop-blur-sm border border-border rounded-2xl shadow-xl p-1.5 min-w-[150px]"
        >
          {/* Play / Pause */}
          <DropdownMenuItem
            onClick={toggleMusic}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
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
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Restart */}
          <DropdownMenuItem
            onClick={restartMusic}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-primary shrink-0" />
            <span>Dari Awal</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
