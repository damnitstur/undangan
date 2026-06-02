/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import staticText from "@/data/static-content.json";
import { parseBeatMs, parseBarBeat } from "@/lib/beat-utils";
import type { RefObject } from "react";

interface HeroIntroSectionProps {
  settings: any;
  onAllDone?: () => void;
  isPlaying?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  isAutoScrolling?: boolean;
  resetKey?: number;
  /** Sub-beat precision anchor — reads audioTimeRef.current at render time. */
  audioTimeRef?: RefObject<number>;
}

// ── Typewriter hook ────────────────────────────────────────────────────────────
// Resets when trigger goes false OR when resetSignal changes.
function useTypewriter(
  text: string,
  speed = 75,
  startDelay = 0,
  trigger = false,
  isPaused = false,
  resetSignal = 0,
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone]           = useState(false);
  const isPausedRef = useRef(isPaused);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  useEffect(() => {
    // Reset state
    setDisplayed("");
    setDone(false);
    if (!trigger) return;

    let i = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeout = setTimeout(() => {
      intervalId = setInterval(() => {
        if (isPausedRef.current) return; // freeze when paused
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(intervalId!);
          setDone(true);
        }
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(timeout);
      if (intervalId !== null) clearInterval(intervalId);
    };
  }, [trigger, resetSignal]); // resetSignal forces full restart

  return { displayed, done };
}

// Blinking cursor glyph
function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

// ── HeroIntroSection ───────────────────────────────────────────────────────────
export const HeroIntroSection = React.memo(function HeroIntroSection({
  settings,
  onAllDone,
  isPlaying  = false,
  beatCount  = 0,
  detectedBpm = 103.334,
  isAutoScrolling = false,
  resetKey   = 0,
  audioTimeRef,
}: HeroIntroSectionProps) {
  const bgImage    = settings.galleries?.[0]?.imageUrl || staticText.invitation.heroIntro.fallbackImage;
  const groomName  = settings.groom?.nickname  || "Pria";
  const brideName  = settings.bride?.nickname  || "Nita";
  const coupleName = `${groomName} & ${brideName}`;

  // Config (cast as any — shape evolves with JSON edits)
  const cfg      = animConfig.sections.heroIntro as any;
  const heroText = staticText.invitation.heroIntro;
  const BPM         = animConfig.audio.bpm;
  const BEAT_OFFSET = (animConfig.audio as Record<string, unknown>).beatOffset as number ?? 0;
  const TS          = animConfig.audio.timeSignature[0]; // beats per bar (4 for 4/4)
  const SPB         = 60 / BPM;                          // seconds per beat

  const sectionRef = useRef<HTMLElement>(null);

  // ── "Has music ever played?" flag ─────────────────────────────────────────
  const hasEverPlayedRef = useRef(false);
  useEffect(() => { if (isPlaying) hasEverPlayedRef.current = true; }, [isPlaying]);
  const musicPaused = hasEverPlayedRef.current && !isPlaying;

  // ── Bar:Beat shorthand ─────────────────────────────────────────────────────
  // Converts "2:3" → beats from song's bar-1-beat-1.
  // beatOffset converts that to absolute audio time elsewhere.
  const BB = (val: string | number) => parseBarBeat(val, TS);

  // ── Fallback local-beat counter (pre-play / no-audio mode) ────────────────
  // Only runs when music has NEVER started. Provides a monotonic beat count
  // so animations play even without audio.
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);

  useEffect(() => {
    if (isPlaying || hasEverPlayedRef.current) return; // audio handles timing
    localBeatRef.current = 0;
    setLocalBeat(0);
    const totalFallbackBeats = BB(cfg.totalBars) + 6;
    const timer = setInterval(() => {
      localBeatRef.current += 1;
      setLocalBeat(localBeatRef.current);
      if (localBeatRef.current >= totalFallbackBeats) clearInterval(timer);
    }, SPB * 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // ── onAllDone latch ────────────────────────────────────────────────────────
  const onAllDoneCalledRef = useRef(false);

  // ── Reset on resetKey ──────────────────────────────────────────────────────
  // Called from restartAutoScroll() — even when section is not in view.
  useEffect(() => {
    if (!resetKey) return;
    onAllDoneCalledRef.current = false;
    localBeatRef.current = 0;
    setLocalBeat(0);
  }, [resetKey]);

  // ── audioBeat: float beats elapsed since bar-1 beat-1 of the song ─────────
  // Negative before beatOffset → triggers held until first beat.
  // Re-evaluated on every render (beatCount/localBeat state causes re-renders).
  const audioBeat =
    isPlaying && audioTimeRef?.current !== undefined
      ? (audioTimeRef.current - BEAT_OFFSET) / SPB
      : localBeat;

  // ── Typewriter triggers ────────────────────────────────────────────────────
  const labelTrigger   = audioBeat >= BB(cfg.elements.label.show);
  const nameTrigger    = audioBeat >= BB(cfg.elements.name.show);
  const taglineTrigger = audioBeat >= BB(cfg.elements.words.tagline.show);

  const label = useTypewriter(
    heroText.label,
    parseBeatMs(cfg.elements.label.charSpeed, BPM),
    0,
    labelTrigger,
    musicPaused,
    resetKey,
  );
  const name = useTypewriter(
    coupleName,
    parseBeatMs(cfg.elements.name.charSpeed, BPM),
    0,
    nameTrigger,
    musicPaused,
    resetKey,
  );
  const tagline = useTypewriter(
    heroText.tagline,
    parseBeatMs(cfg.elements.words.tagline.charSpeed, BPM),
    0,
    taglineTrigger,
    musicPaused,
    resetKey,
  );

  // ── Visual derived state ───────────────────────────────────────────────────
  // Overlays + slide transition trigger when name typewriter finishes
  const topDone = name.done;

  // ── Word reveal helper ─────────────────────────────────────────────────────
  const wordDurationSec = parseBeatMs(cfg.elements.words.transitionDuration, BPM) / 1000;
  const wordReveal = (showBB: string | number) => ({
    initial:    { opacity: 0, y: 28 },
    animate:    audioBeat >= BB(showBB) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const },
  });

  // ── Fire onAllDone when audio crosses totalBars threshold ──────────────────
  const totalBeats = BB(cfg.totalBars);
  useEffect(() => {
    if (!onAllDoneCalledRef.current && audioBeat >= totalBeats) {
      onAllDoneCalledRef.current = true;
      onAllDone?.();
    }
  }, [beatCount, localBeat]); // re-check every beat

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <section
      id="hero"
      ref={sectionRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center px-4 text-foreground overflow-hidden snap-start snap-always"
    >
      {/* ── Background + overlays ──────────────────────────────────────────── */}
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        {/* Base overlay: black → dim when name typing completes */}
        <motion.div
          initial={{ backgroundColor: "rgba(0, 0, 0, 1.0)" }}
          animate={{
            backgroundColor: topDone
              ? "rgba(0, 0, 0, 0.45)"
              : "rgba(0, 0, 0, 1.0)",
          }}
          transition={{ duration: 1.16, ease: "easeInOut" }} // 2 beats
          className="absolute inset-0 z-0"
        />

        {/* Typing overlay: heavy dark veil that fades once name is done */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: topDone ? 0 : 1 }}
          transition={{ duration: 1.74, ease: "easeInOut" }} // 3 beats
          className="absolute inset-0 bg-black/88 z-10 pointer-events-none"
        />
      </div>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.58, ease: "easeInOut" }} // 1 beat fade-in
        className="w-full h-full flex flex-col items-center justify-between flex-1 relative z-20 pointer-events-none"
      >
        {/* Top block: starts centered, slides to top when name is done */}
        <motion.div
          initial={{ y: "38vh" }}
          animate={{ y: topDone ? 0 : "38vh" }}
          transition={{ duration: 0.58, ease: "easeOut" }} // 1 beat slide
          className="mt-6 pointer-events-auto"
        >
          {/* Label: "The Wedding of" */}
          <span className="font-mono text-sm tracking-wider text-foreground/70 block min-h-[1.25rem]">
            {label.displayed}
            {!label.done && <Cursor />}
          </span>

          {/* Couple name */}
          <h2 className="font-serif text-3xl tracking-[0.3em] uppercase text-foreground drop-shadow-md min-h-[2.5rem]">
            {name.displayed}
            {label.done && !name.done && <Cursor />}
          </h2>
        </motion.div>

        <div className="flex-1" />

        {/* Bottom: "a new chapter begins" + tagline — each word on its own beat */}
        <div className="w-full text-left max-w-md space-y-0.5 mb-36 pointer-events-auto">

          {/* "a new" — two words on adjacent beats */}
          <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-none overflow-hidden">
            <motion.span
              {...wordReveal(cfg.elements.words.a.show)}
              className="inline-block mr-3"
            >
              {cfg.elements.words.a.text}
            </motion.span>
            <motion.span
              {...wordReveal(cfg.elements.words.new.show)}
              className="inline-block"
            >
              {cfg.elements.words.new.text}
            </motion.span>
          </h1>

          {/* "chapter" */}
          <motion.h1
            {...wordReveal(cfg.elements.words.chapter.show)}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            {cfg.elements.words.chapter.text}
          </motion.h1>

          {/* "begins" */}
          <motion.h1
            {...wordReveal(cfg.elements.words.begins.show)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-none"
          >
            {cfg.elements.words.begins.text}
          </motion.h1>

          {/* Tagline: slides in at its beat, then types inside */}
          <motion.p
            {...wordReveal(cfg.elements.words.tagline.show)}
            className="text-foreground/70 border-l-4 border-foreground/70 pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2"
          >
            {tagline.displayed}
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
});
