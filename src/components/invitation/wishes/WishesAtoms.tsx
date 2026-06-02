"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAvatarGradient, getInitials, formatLikes } from "./wishes.utils";

// ─── Avatar ──────────────────────────────────────────────────────────────────

export function Avatar({
  name,
  size = "md",
  hasStory = false,
}: {
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
  hasStory?: boolean;
}) {
  const gradient = getAvatarGradient(name);
  const dim = {
    xs: "w-6 h-6 text-[8px]",
    sm: "w-8 h-8 text-[10px]",
    md: "w-9 h-9 text-xs",
    lg: "w-11 h-11 text-sm",
  }[size];

  return (
    <div
      className={cn(
        "rounded-full p-[2px] shrink-0",
        hasStory
          ? "bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600"
          : "bg-transparent"
      )}
    >
      <div
        className={cn(
          "rounded-full bg-gradient-to-br flex items-center justify-center font-extrabold text-white select-none",
          gradient,
          dim,
          hasStory && "ring-1 ring-background"
        )}
      >
        {getInitials(name)}
      </div>
    </div>
  );
}

// ─── Heart Button with animation ─────────────────────────────────────────────

export function HeartBtn({
  isLiked,
  count,
  onClick,
}: {
  isLiked: boolean;
  count: number;
  onClick: () => void;
}) {
  const [pop, setPop] = useState(false);
  const handle = () => {
    setPop(true);
    onClick();
    setTimeout(() => setPop(false), 350);
  };

  return (
    <button onClick={handle} className="flex items-center gap-1.5 group cursor-pointer select-none">
      <Heart
        className={cn(
          "h-[22px] w-[22px] transition-all duration-150",
          isLiked ? "fill-rose-500 text-rose-500" : "text-foreground",
          pop && "scale-[1.35]"
        )}
        strokeWidth={isLiked ? 0 : 2.2}
      />
      <span className={cn("text-xs font-semibold font-sans", isLiked ? "text-rose-500" : "text-foreground/70")}>
        {formatLikes(count)}
      </span>
    </button>
  );
}
