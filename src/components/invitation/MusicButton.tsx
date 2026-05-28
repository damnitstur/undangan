import React from "react";
import { Volume2, VolumeX } from "lucide-react";

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
}

export function MusicButton({ isPlaying, toggleMusic }: MusicButtonProps) {
  return (
    <button
      onClick={toggleMusic}
      aria-label={isPlaying ? "Mute Music" : "Play Music"}
      className="fixed bottom-24 right-6 sm:bottom-6 sm:right-6 z-40 h-12 w-12 rounded-full bg-rose-500/90 hover:bg-rose-600 text-white flex items-center justify-center shadow-lg hover:shadow-rose-400/40 hover:scale-105 active:scale-95 transition-all duration-300 backdrop-blur-sm border border-white/20"
    >
      {isPlaying ? (
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Volume2 className="h-5 w-5 animate-spin" style={{ animationDuration: "6s" }} />
          <span className="absolute -inset-1 rounded-full bg-rose-450 opacity-75 animate-ping -z-10" />
        </span>
      ) : (
        <VolumeX className="h-5 w-5" />
      )}
    </button>
  );
}
