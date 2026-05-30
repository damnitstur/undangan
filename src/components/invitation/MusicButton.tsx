import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import LiquidGlass from "liquid-glass-react";

interface MusicButtonProps {
  isPlaying: boolean;
  toggleMusic: () => void;
}

export function MusicButton({ isPlaying, toggleMusic }: MusicButtonProps) {
  return (
    <LiquidGlass
      cornerRadius={32}
      padding="0"
      mode="standard"
      elasticity={0}
      style={{ position: 'fixed', top: '80%', left: '90%', zIndex: 50 }}
      className="bg-primary-foreground/10 rounded-[32px]"
    >
      <Button
        onClick={toggleMusic}
        aria-label={isPlaying ? "Mute Music" : "Play Music"}
        variant="secondary"
        size="icon"
        className="h-12 w-12 rounded-full shadow-lg bg-primary-foreground/10 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300"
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
    </LiquidGlass>
  );
}
