import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
  beatCount?: number;
}

export function MusicButton({ isPlaying, toggleMusic, beatCount = 0 }: MusicButtonProps) {
  return (
    <div className="fixed bottom-24 right-6 sm:bottom-6 sm:right-6 z-40 flex items-center justify-center">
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
        onClick={toggleMusic}
        aria-label={isPlaying ? "Mute Music" : "Play Music"}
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
  );
}

