"use client";

import { ChevronDown, Pause, Play, RotateCcw, Square } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AutoScrollControlsProps {
  isAutoScrolling: boolean;
  autoScrollStopped: boolean;
  setIsAutoScrolling: (v: boolean) => void;
  stopAutoScroll: () => void;
  restartAutoScroll: () => void;
  showScrollBlocked?: boolean;
}

export function AutoScrollControls({
  isAutoScrolling,
  autoScrollStopped,
  setIsAutoScrolling,
  stopAutoScroll,
  restartAutoScroll,
  showScrollBlocked = false,
}: AutoScrollControlsProps) {
  const isPlaying = isAutoScrolling;
  const isPaused = !isAutoScrolling && !autoScrollStopped;
  const isStopped = autoScrollStopped;

  return (
    <div
      className="fixed bottom-[156px] right-6 sm:bottom-[84px] sm:right-6 z-40 flex flex-col items-end gap-2"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="relative flex items-center gap-2">
            {/* Tooltip: scroll blocked */}
            <div
              style={{
                opacity: showScrollBlocked ? 1 : 0,
                transform: showScrollBlocked ? "translateX(0)" : "translateX(8px)",
                transition: "opacity 0.22s ease, transform 0.22s ease",
                pointerEvents: "none",
                whiteSpace: "nowrap",
              }}
              className="flex items-center gap-1"
            >
              <div className="bg-black/75 backdrop-blur-sm text-white/90 text-xs px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
                non-aktifkan dulu auto scrollnya
              </div>
              <div style={{
                width: 0, height: 0,
                borderTop: "5px solid transparent",
                borderBottom: "5px solid transparent",
                borderLeft: "6px solid rgba(0,0,0,0.75)",
              }} />
            </div>

            {/* Main button */}
            <button
              aria-label="Auto scroll controls"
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
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="top"
          align="end"
          sideOffset={10}
          className="bg-background/95 backdrop-blur-sm border border-border rounded-2xl shadow-xl p-1.5 min-w-[160px]"
        >
          {/* Jeda / Lanjutkan — hidden when stopped */}
          {!isStopped && (
            <>
              <DropdownMenuItem
                onClick={() => setIsAutoScrolling(!isAutoScrolling)}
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

              {/* Stop */}
              <DropdownMenuItem
                onClick={stopAutoScroll}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive focus:text-destructive cursor-pointer"
              >
                <Square className="h-4 w-4 shrink-0" />
                <span>Stop</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
            </>
          )}

          {/* Dari Awal — always visible */}
          <DropdownMenuItem
            onClick={restartAutoScroll}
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
