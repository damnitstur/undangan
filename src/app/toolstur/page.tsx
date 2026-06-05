"use client";

import React, { useState } from "react";
import { useAudioBeatDetector } from "@/hooks/useAudioBeatDetector";
import { DebugMetronome } from "@/components/invitation/DebugMetronome";
import { MusicButton } from "@/components/invitation/MusicButton";

function AudioDetector({ musicUrl }: { musicUrl: string }) {
  const {
    beatCount,
    isPlaying,
    freqRef,
    bpmRef,
    bpmConfRef,
    toggleMusic,
  } = useAudioBeatDetector({
    musicUrl,
    loop: true,
    enableBeatCountState: true,
  });

  return (
    <>
      {/* Debug Metronome on the top-left */}
      <DebugMetronome
        beatCount={beatCount}
        isPlaying={isPlaying}
        isPaused={false}
        isAutoScrolling={false}
        currentSectionId=""
        sectionElapsed={0}
        freqRef={freqRef}
        bpmRef={bpmRef}
        bpmConfRef={bpmConfRef}
      />

      {/* Play/Pause Button on the bottom-right */}
      <MusicButton
        isPlaying={isPlaying}
        toggleMusic={toggleMusic}
      />
    </>
  );
}

export default function ToolsTurPage() {
  const [inputUrl, setInputUrl] = useState(
    "/audio-proxy/untitled.mp3"
  );
  const [activeUrl, setActiveUrl] = useState(
    "/audio-proxy/untitled.mp3"
  );

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      setActiveUrl(inputUrl.trim());
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="z-10 max-w-lg w-full bg-neutral-900/60 backdrop-blur-md border border-neutral-800 p-8 rounded-2xl shadow-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-green-400 flex items-center gap-2">
            <span>🎵</span> Audio BPM Detector
          </h1>
          <p className="text-neutral-400 text-sm">
            Halaman uji coba untuk mendeteksi frekuensi dan BPM dari audio URL secara real-time.
          </p>
        </div>

        <form onSubmit={handleApplyUrl} className="flex flex-col gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Audio Source URL
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="flex-1 px-4 py-2 text-sm bg-neutral-950 border border-neutral-800 focus:border-green-500/50 focus:ring-1 focus:ring-green-500/30 rounded-lg outline-none transition-all text-neutral-300 font-mono"
              placeholder="Paste audio URL here..."
            />
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-500 active:scale-95 text-white font-medium text-sm rounded-lg transition-all"
            >
              Apply
            </button>
          </div>
        </form>

        <div className="border-t border-neutral-800 pt-4 flex flex-col gap-2 text-xs text-neutral-500 font-mono">
          <div>
            <span className="text-neutral-400">Current URL:</span>
            <div className="break-all text-neutral-400 mt-1 select-all bg-neutral-950 p-2 rounded border border-neutral-800/50">
              {activeUrl}
            </div>
          </div>
          <p className="mt-2 text-neutral-500 italic">
            * Tekan tombol bulat di sudut kanan bawah untuk mulai memutar/mendengar musik.
          </p>
          <p className="text-neutral-500 italic">
            * Indikator metronome dan frekuensi mendetail dapat dilihat di panel kiri atas.
          </p>
        </div>
      </div>

      {/* Render the detector keyed by the active URL to reset context when changed */}
      <AudioDetector key={activeUrl} musicUrl={activeUrl} />
    </main>
  );
}
