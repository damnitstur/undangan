import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  iconClassName?: string;
  className?: string;
  fillIcon?: boolean;
}

export function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  iconClassName,
  className,
  fillIcon = false,
}: SectionHeaderProps) {
  return (
    <div className={cn("text-center space-y-3", className)}>
      <div className="relative inline-block group">
        <Icon
          className={cn(
            "h-8 w-8 text-rose-500 mx-auto transition-transform duration-500 group-hover:scale-110",
            fillIcon && "fill-rose-500",
            iconClassName
          )}
        />
        <div className="absolute -inset-2 bg-pink-100/40 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
      </div>
      <h3 className="text-2xl font-bold text-rose-950 font-serif tracking-wide">{title}</h3>
      {subtitle && (
        <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto leading-relaxed font-light">
          {subtitle}
        </p>
      )}
    </div>
  );
}
