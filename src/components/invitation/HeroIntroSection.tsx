/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import staticText from "@/data/static-content.json";
import { parseBeatMs, parseBeat, getBeatPosition, audioBeatsDiff } from "@/lib/beat-utils";
import type { RefObject } from "react";

interface HeroIntroSectionProps {
  settings: any;
  onAllDone?: () => void;
  isPlaying?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  isAutoScrolling?: boolean;
  resetKey?: number;
  /** Sub-beat precision anchor. Optional — falls back to integer beatCount diff. */
  audioTimeRef?: RefObject<number>;
}

function useTypewriter(text: string, speed = 75, startDelay = 80, trigger = false, isPaused = false) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  // Use a ref so the interval closure sees the latest isPaused without restarting the effect
  const isPausedRef = useRef(isPaused);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  useEffect(() => {
    if (!trigger) {
      setDisplayed("");
      setDone(false);
      return;
    }
    let i = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeout = setTimeout(() => {
      intervalId = setInterval(() => {
        if (isPausedRef.current) return; // freeze in place — don't advance characters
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
  }, [trigger]);

  return { displayed, done };
}

function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

export const HeroIntroSection = React.memo(function HeroIntroSection({
  settings,
  onAllDone,
  isPlaying = false,
  beatCount = 0,
  detectedBpm = 103.334,
  isAutoScrolling = false,
  resetKey = 0,
  audioTimeRef,
}: HeroIntroSectionProps) {
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    staticText.invitation.heroIntro.fallbackImage;
  const groomName = settings.groom?.nickname || "Pria";
  const brideName = settings.bride?.nickname || "Nita";
  const coupleName = `${groomName} & ${brideName}`;
  const cfg = animConfig.sections.heroIntro;
  const heroText = staticText.invitation.heroIntro;
  const BPM = animConfig.audio.bpm;
  const BEAT_OFFSET = (animConfig.audio as Record<string, unknown>).beatOffset as number ?? 0;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });
  const beatCountRef = useRef(beatCount);
  useEffect(() => { beatCountRef.current = beatCount; }, [beatCount]);
  type LoopPhase = "idle" | "waiting" | "resetting";
  const [loopPhase, setLoopPhase] = useState<LoopPhase>("idle");
  const loopWaitBeatRef = useRef(0);
  useEffect(() => {
    if (!resetKey) return;
    if (!isInView) return;
    setShowBottom(false);
    setLoopPhase("resetting");
    const t = setTimeout(() => setLoopPhase("idle"), 80);
    return () => clearTimeout(t);
  }, [resetKey]);

  // Track whether music was ever played — distinguishes "paused" from "never started"
  const hasEverPlayedRef = useRef(false);
  useEffect(() => {
    if (isPlaying) hasEverPlayedRef.current = true;
  }, [isPlaying]);
  // musicPaused: music WAS playing at some point, and is now stopped → freeze animations
  const musicPaused = hasEverPlayedRef.current && !isPlaying;

  // canAnimate is a LATCH:
  // - SET when: in view + not resetting + (music playing OR music never started)
  // - RESET only when: out of view OR section resetting
  // - Music pause does NOT reset it — prevents typewriter from clearing on pause
  const [canAnimate, setCanAnimate] = useState(false);
  useEffect(() => {
    if (isInView && loopPhase !== "resetting" && (isPlaying || !hasEverPlayedRef.current)) {
      setCanAnimate(true);
    }
  }, [isInView, loopPhase, isPlaying]);
  useEffect(() => {
    if (!isInView || loopPhase === "resetting") {
      setCanAnimate(false);
    }
  }, [isInView, loopPhase]);
  const label = useTypewriter(
    heroText.label,
    parseBeatMs(cfg.label.charSpeed, detectedBpm),
    parseBeatMs(cfg.label.startDelay, detectedBpm),
    canAnimate,
    musicPaused,
  );
  const name = useTypewriter(
    coupleName,
    parseBeatMs(cfg.name.charSpeed, detectedBpm),
    parseBeatMs(cfg.name.startDelay, detectedBpm),
    label.done,
    musicPaused,
  );
  const topDone = label.done && name.done;
  const [showBottom, setShowBottom] = useState(false);

  useEffect(() => {
    if (!isInView) {
      setShowBottom(false);
    }
  }, [isInView]);
  const showBottomBeatRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);
  // showBottomAudioTimeRef: audio.currentTime snapshot when bottom words started showing.
  // Used as anchor for audioBeatsDiff (sub-beat precision).
  const showBottomAudioTimeRef = useRef<number>(0);
  useEffect(() => {
    if (showBottom && showBottomBeatRef.current === null) {
      showBottomBeatRef.current = beatCount;
      showBottomAudioTimeRef.current = audioTimeRef?.current ?? 0; // capture audioTime anchor
    }
    if (!showBottom) {
      showBottomBeatRef.current = null;
      showBottomAudioTimeRef.current = 0;
      setLocalBeat(0);
    }
  }, [showBottom]);
  useEffect(() => {
    if (!showBottom || showBottomBeatRef.current === null) return;
    setLocalBeat(beatCount - showBottomBeatRef.current);
  }, [beatCount, showBottom]);
  useEffect(() => {
    // Fallback clock: only when music was NEVER started (pure no-audio browsing).
    // When music is paused after playing, localBeat stays frozen because beatCount stops.
    if (isPlaying || !showBottom || hasEverPlayedRef.current) return;
    let count = 0;
    const intervalMs = (60 / detectedBpm) * 1000;
    const timer = setInterval(() => {
      count++;
      setLocalBeat(prev => Math.max(prev, count));
      if (count >= 6) clearInterval(timer);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [showBottom, isPlaying]);
  // displayedBeatsDiff: float beats since bottom words started.
  // Prefer audioBeatsDiff (reads audioTimeRef.current at render time) for sub-beat precision.
  // Falls back to integer localBeat when paused or audioTimeRef unavailable.
  const displayedBeatsDiff =
    isPlaying && audioTimeRef && showBottomAudioTimeRef.current > 0
      ? audioBeatsDiff(audioTimeRef, showBottomAudioTimeRef.current, detectedBpm)
      : localBeat;

  const tagline = useTypewriter(
    heroText.tagline,
    parseBeatMs(cfg.tagline.charSpeed, detectedBpm),
    parseBeatMs(cfg.tagline.startDelay, detectedBpm),
    displayedBeatsDiff >= parseBeat(cfg.words.tagline.beat),
    musicPaused,
  );
  const onAllDoneCalledRef = useRef(false);
  useEffect(() => {
    if (tagline.done && !onAllDoneCalledRef.current) {
      onAllDoneCalledRef.current = true;
      onAllDone?.();
    }
  }, [tagline.done]);

  useEffect(() => {
    if (tagline.done && isPlaying && !isAutoScrolling && isInView && loopPhase === "idle") {
      loopWaitBeatRef.current = beatCountRef.current;
      setLoopPhase("waiting");
    }
  }, [tagline.done, isPlaying, isAutoScrolling, isInView, loopPhase]);

  useEffect(() => {
    if (loopPhase !== "waiting") return;
    const elapsed = beatCount - loopWaitBeatRef.current;
    if (elapsed >= 4) setLoopPhase("resetting");
  }, [beatCount, loopPhase]);
  useEffect(() => {
    if (loopPhase !== "resetting") return;
    setShowBottom(false);           // resets localBeat + tagline
    const t = setTimeout(() => setLoopPhase("idle"), 80); // brief gap for typewriters to clear
    return () => clearTimeout(t);
  }, [loopPhase]);

  const wordDurationSec = parseBeatMs(cfg.words.transitionDuration, detectedBpm) / 1000;
  const wordReveal = (minBeat: string | number) => ({
    initial: { opacity: 0, y: 28 },
    animate: (displayedBeatsDiff >= parseBeat(minBeat)) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center px-4 text-foreground overflow-hidden snap-start snap-always"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Base overlay: transitions from pure black to dark clear locked to 2 beat duration (1.16s) */}
        <motion.div
          initial={{ backgroundColor: "rgba(0, 0, 0, 1.0)" }}
          animate={{
            backgroundColor: (isInView && topDone) ? "rgba(0, 0, 0, 0.45)" : "rgba(0, 0, 0, 1.0)"
          }}
          transition={{ duration: 1.16, ease: "easeInOut" }}
          className="absolute inset-0 z-0"
        />
        {/* Intro typewriter overlay: fades out locked to 3 beat duration (1.74s) */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={topDone ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 1.74, ease: "easeInOut" }}
          className="absolute inset-0 bg-black/88 z-10 pointer-events-none"
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 1 : 0 }}
        transition={{ duration: 0.58, ease: "easeInOut" }} // 1 beat transition
        className="w-full h-full flex flex-col items-center justify-between flex-1 relative z-20 pointer-events-none"
      >
        <motion.div
          initial={{ y: "38vh" }}
          animate={{ y: (isInView && topDone) ? 0 : "38vh" }}
          transition={{ duration: 0.58, ease: "easeOut" }} // 1 beat slide
          onAnimationComplete={() => { if (topDone && isInView) setShowBottom(true); }}
          className="mt-6 pointer-events-auto"
        >
          {/* Main Couple Name remains static and peaceful (no blinking pulsing) */}
          <span className="font-mono text-sm tracking-wider text-foreground/70 block min-h-[1.25rem]">
            {label.displayed}
            {isInView && !label.done && <Cursor />}
          </span>
          <h2 className="font-serif text-3xl tracking-[0.3em] uppercase text-foreground drop-shadow-md min-h-[2.5rem]">
            {name.displayed}
            {label.done && !name.done && <Cursor />}
          </h2>
        </motion.div>

        <div className="flex-1" />

        <div className="w-full text-left max-w-md space-y-0.5 mb-36 pointer-events-auto">

          {/* Beat cfg.words.a.beat → "a" │ Beat cfg.words.new.beat → "new" */}
          <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-none overflow-hidden">
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(displayedBeatsDiff >= parseBeat(cfg.words.a.beat)) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block mr-3"
            >
              {cfg.words.a.text}
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(displayedBeatsDiff >= parseBeat(cfg.words.new.beat)) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block"
            >
              {cfg.words.new.text}
            </motion.span>
          </h1>

          {/* Beat cfg.words.chapter.beat → "chapter" */}
          <motion.h1
            {...wordReveal(cfg.words.chapter.beat)}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            {cfg.words.chapter.text}
          </motion.h1>

          {/* Beat cfg.words.begins.beat → "begins" */}
          <motion.h1
            {...wordReveal(cfg.words.begins.beat)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-none"
          >
            {cfg.words.begins.text}
          </motion.h1>

          {/* Tagline: slides in same beat as "begins", text types inside */}
          <motion.p
            {...wordReveal(cfg.words.begins.beat)}
            className="text-foreground/70 border-l-4 border-foreground/70 pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2"
          >
            {tagline.displayed}
          </motion.p>
        </div>
      </motion.div>


    </section>
  );
});

