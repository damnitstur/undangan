import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
}

export function MusicButton({ isPlaying, toggleMusic }: MusicButtonProps) {
  return (
    <Button
      onClick={toggleMusic}
      aria-label={isPlaying ? "Mute Music" : "Play Music"}
      variant="secondary"
      size="icon"
      className="fixed bottom-[100px] right-6 sm:bottom-6 sm:right-6 z-40 h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300"
    >
      {isPlaying ? (
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Volume2 className="h-5 w-5 animate-spin" style={{ animationDuration: "6s" }} />
          <span className="absolute -inset-1 rounded-full bg-primary/30 opacity-75 animate-ping -z-10" />
        </span>
      ) : (
        <VolumeX className="h-5 w-5" />
      )}
    </Button>
  );
}
