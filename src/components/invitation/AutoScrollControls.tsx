"use client";

import { ChevronDown, Pause, Play, RotateCcw, Square } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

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
      className="fixed bottom-[136px] right-6 sm:bottom-16 sm:right-6 z-40 flex flex-col items-end gap-2"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <TooltipProvider>
        <DropdownMenu>
          <Tooltip open={showScrollBlocked}>
            <DropdownMenuTrigger asChild>
              <TooltipTrigger asChild>
                {/* Main button */}
                <Button
                  aria-label="Auto scroll controls"
                  size="icon"
                  className="rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 relative shrink-0"
                >
                  {isPlaying ? (
                    <span className="relative flex h-5 w-5 items-center justify-center">
                      <Pause className="h-5 w-5" />
                      <span className="absolute -inset-1 rounded-full bg-primary/30 opacity-75 animate-ping -z-10" />
                    </span>
                  ) : isStopped ? (
                    <span className="relative flex h-5 w-5 items-center justify-center">
                      <Square className="h-4 w-4 text-primary-foreground" />
                    </span>
                  ) : (
                    <span className="relative flex h-5 w-5 items-center justify-center">
                      <ChevronDown className="h-5 w-5 animate-bounce" />
                    </span>
                  )}
                </Button>
              </TooltipTrigger>
            </DropdownMenuTrigger>
            <TooltipContent side="left" className="text-xs font-medium">
              Non-aktifkan dulu auto scrollnya
            </TooltipContent>
          </Tooltip>

          <DropdownMenuContent
            side="top"
            align="end"
            sideOffset={10}
            className="w-auto bg-transparent backdrop-blur-xs min-w-[160px]"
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
      </TooltipProvider>
    </div>
  );
}
