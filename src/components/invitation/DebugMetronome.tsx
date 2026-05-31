"use client";

import React from "react";

interface DebugMetronomeProps {
  beatCount: number;
  isPlaying: boolean;
  isPaused: boolean;
  isAutoScrolling: boolean;
  currentSectionId: string;
  sectionElapsed: number;
  freqRef: React.RefObject<HTMLSpanElement | null>;
  bpmRef: React.RefObject<HTMLSpanElement | null>;
  bpmConfRef: React.RefObject<HTMLSpanElement | null>;
}

// [DEBUG ONLY] — Hapus komponen ini sebelum deploy ke production
export function DebugMetronome({
  beatCount,
  isPlaying,
  isPaused,
  isAutoScrolling,
  currentSectionId,
  sectionElapsed,
  freqRef,
  bpmRef,
  bpmConfRef,
}: DebugMetronomeProps) {
  return (
    <div className="fixed top-1/2 -translate-y-1/2 left-0 z-[99] pointer-events-none shadow-2xl flex flex-col items-start gap-1.5 select-none min-w-1/2 font-mono text-xs">
      <div className='block bg-white/5 backdrop-blur-sm px-2.5'>
        {/* Header */}
        <span className="text-green-500 font-bold text-[10px] tracking-widest uppercase">
          DEBUG METRONOME
        </span>

        {/* Beat grid 1–4 */}
        <div className="flex gap-3 text-xl font-black">
          {[1, 2, 3, 4].map((num) => {
            const barBeat = (beatCount % 4) + 1;
            const isActive = barBeat === num && isPlaying;
            return (
              <span
                key={num}
                className={`transition-all duration-100 ${isActive
                  ? "text-green-400 scale-110 drop-shadow-[0_0_10px_#22c55e]"
                  : "text-white/40 scale-100"
                  }`}
              >
                {num}
              </span>
            );
          })}
        </div>

        <div className="w-full border-t border-white/10 pt-1.5 flex flex-col gap-1">
          {/* Typing indicator */}
          {isPaused && (
            <span className="text-yellow-400 font-bold tracking-widest uppercase animate-pulse text-[10px]">
              typing…
            </span>
          )}

          {/* Playback state */}
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-green-400 animate-pulse" : "bg-red-500"}`} />
            <span className="text-white/60">{isPlaying ? "playing" : "paused"}</span>
          </div>

          {/* Frequency — updated via DOM ref by RAF loop */}
          <div className="flex gap-1.5">
            <span className="text-white/40">freq</span>
            <span ref={freqRef} className="text-cyan-400 tabular-nums">0 Hz (0%)</span>
          </div>

          {/* BPM — updated via DOM ref by RAF loop, re-estimated every 2s */}
          <div className="flex gap-1.5">
            <span className="text-white/40">bpm</span>
            <span ref={bpmRef} className="text-green-400 font-bold tabular-nums">
              detecting…
            </span>
          </div>

          {/* BPM confidence — good ✓ / ok / low / — */}
          <div className="flex gap-1.5">
            <span className="text-white/40">conf</span>
            <span ref={bpmConfRef} className="text-yellow-400 tabular-nums">—</span>
          </div>

          {/* Beat counter */}
          <div className="flex gap-1.5">
            <span className="text-white/40">beat</span>
            <span className="text-white tabular-nums">{beatCount}</span>
          </div>
        </div>

        {/* Section info — only when auto-scrolling */}
        {isAutoScrolling && (
          <div className="w-full border-t border-white/10 pt-1.5 flex flex-col gap-1">
            <div className="flex gap-1.5">
              <span className="text-white/40">section</span>
              <span className="text-white uppercase tracking-widest font-bold">
                {currentSectionId || "—"}
              </span>
            </div>
            <div className="flex gap-1.5">
              <span className="text-white/40">elapsed</span>
              <span className={`font-bold tabular-nums ${sectionElapsed >= 7000
                ? "text-red-400 animate-pulse"
                : "text-green-400"
                }`}>
                {Math.floor(sectionElapsed / 1000)}.{String(Math.floor((sectionElapsed % 1000) / 100))}s
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
