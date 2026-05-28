import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffects?: boolean;
}

export function GlassCard({ children, className, hoverEffects = true }: GlassCardProps) {
  return (
    <div
      className={cn(
        "bg-white/60 backdrop-blur-sm border border-pink-50/50 rounded-3xl shadow-sm transition-all duration-350",
        hoverEffects && "hover:shadow-md hover:border-pink-100/50 hover:bg-white/70 hover:scale-[1.01]",
        className
      )}
    >
      {children}
    </div>
  );
}
