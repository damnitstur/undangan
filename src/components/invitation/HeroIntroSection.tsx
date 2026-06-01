/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import Image from "next/image";

interface HeroIntroSectionProps {
  settings: any;
  onAllDone?: () => void;
  isPlaying?: boolean;
  beatCount?: number;
  detectedBpmRef?: React.RefObject<number>;
}

function useTypewriter(text: string, speed = 75, startDelay = 80, trigger = false) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!trigger) {
      setDisplayed("");
      setDone(false);
      return;
    }
    let i = 0;
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
        }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [trigger]);

  return { displayed, done };
}

function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

export function HeroIntroSection({
  settings,
  onAllDone,
  isPlaying = false,
  beatCount = 0,
  detectedBpmRef,
}: HeroIntroSectionProps) {
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/d5ca4b67089b4808b6c79535a67aae03.jpg";
  const groomName = settings.groom?.nickname || "Pria";
  const brideName = settings.bride?.nickname || "Nita";
  const coupleName = `${groomName} & ${brideName}`;

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  // ── BPM-driven animation gate ────────────────────────────────────────────
  // Track the beatCount value at the moment audio starts playing.
  // Animations are gated: they will NOT start until audio plays AND
  // at least 1 full bar (4 beats) has elapsed since playback began.
  const startBeatRef = useRef<number | null>(null);
  const [animationReady, setAnimationReady] = useState(false);

  useEffect(() => {
    if (isPlaying && startBeatRef.current === null) {
      startBeatRef.current = beatCount;
    }
    if (!isPlaying) {
      // Reset reference only — don't clear animationReady.
      // Once unlocked for this session it stays unlocked so
      // pausing/unpausing music doesn't freeze animations mid-reveal.
      startBeatRef.current = null;
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || startBeatRef.current === null || animationReady) return;
    const beatsElapsed = beatCount - startBeatRef.current;
    if (beatsElapsed >= 4) {
      // 1 bar (4 beats) has elapsed — unlock animations
      setAnimationReady(true);
    }
  }, [beatCount, isPlaying, animationReady]);

  // ── Sync BPM ref → state (safe: no ref reads during render) ────────────
  // detectedBpmRef is a mutable ref; we sync its value into state on every
  // beat tick so components can read it during render without lint errors.
  const [detectedBpm, setDetectedBpm] = useState(103.334);
  useEffect(() => {
    if (detectedBpmRef?.current && detectedBpmRef.current > 0) {
      setDetectedBpm(detectedBpmRef.current);
    }
  }, [beatCount]); // re-read on every beat update

  // ── Derive per-beat timing from synced BPM state ──────────────────────────
  const beatMs = (60 / detectedBpm) * 1000;
  const eighthBeatMs = beatMs / 8;   // 1/8 beat — smooth char speed
  const halfBeatMs   = beatMs / 2;   // 1/2 beat delay between phrases

  // canAnimate: section in view AND (audio gate open OR music is off).
  // When music is off, animations start immediately on section enter — no beat gate.
  const canAnimate = isInView && (animationReady || !isPlaying);

  const label = useTypewriter("The wedding of", eighthBeatMs, 0, canAnimate);
  const name = useTypewriter(coupleName, eighthBeatMs, beatMs, label.done);
  const topDone = label.done && name.done;

  const [showBottom, setShowBottom] = useState(false);

  useEffect(() => {
    if (!isInView) {
      setShowBottom(false);
    }
  }, [isInView]);

  // ── Local beat counter for the bottom word-per-beat reveal ────────────────
  // Tracks how many beats have elapsed since showBottom became true.
  // Beat 1 → "a", Beat 2 → "new", Beat 3 → "chapter", Beat 4 → "begins"
  const showBottomBeatRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);

  useEffect(() => {
    if (showBottom && showBottomBeatRef.current === null) {
      showBottomBeatRef.current = beatCount;
    }
    if (!showBottom) {
      showBottomBeatRef.current = null;
      setLocalBeat(0);
    }
  }, [showBottom]);

  // Music-on path: advance localBeat whenever beatCount changes
  useEffect(() => {
    if (!showBottom || showBottomBeatRef.current === null) return;
    setLocalBeat(beatCount - showBottomBeatRef.current);
  }, [beatCount, showBottom]);

  // Music-off fallback: advance localBeat via timer (beatCount won't increment)
  useEffect(() => {
    if (isPlaying || !showBottom) return; // music path handles it when playing
    let count = 0;
    const intervalMs = (60 / detectedBpm) * 1000;
    const timer = setInterval(() => {
      count++;
      setLocalBeat(prev => Math.max(prev, count)); // never go backwards
      if (count >= 6) clearInterval(timer);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [showBottom, isPlaying]);

  // Tagline still typed, but gated on localBeat >= 4 ("begins" already visible)
  const tagline = useTypewriter("a story years in the making", eighthBeatMs, 0, localBeat >= 4);

  // Fire onAllDone ONCE — never resets, even if user scrolls back up.
  // Prevents auto-scroll from re-triggering on return visits to this section.
  const onAllDoneCalledRef = useRef(false);
  useEffect(() => {
    if (tagline.done && !onAllDoneCalledRef.current) {
      onAllDoneCalledRef.current = true;
      onAllDone?.();
    }
  }, [tagline.done]);

  const beatDurationSec = 60 / detectedBpm;
  const halfBeatSec = beatDurationSec / 2; // snappy reveal duration per word
  const wordReveal = (minBeat: number) => ({
    initial: { opacity: 0, y: 28 },
    animate: (localBeat >= minBeat) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: halfBeatSec, ease: [0.22, 1, 0.36, 1] as const },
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

          {/* Beat 1 → "a" │ Beat 2 → "new"  (same line, one beat apart) */}
          <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-8 overflow-hidden">
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(localBeat >= 1) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: halfBeatSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block mr-3"
            >
              a
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(localBeat >= 2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: halfBeatSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block"
            >
              new
            </motion.span>
          </h1>

          {/* Beat 3 → "chapter" */}
          <motion.h1
            {...wordReveal(3)}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            chapter
          </motion.h1>

          {/* Beat 4 → "begins" */}
          <motion.h1
            {...wordReveal(4)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-none"
          >
            begins
          </motion.h1>

          {/* Tagline: container slides in at beat 4, text types inside it */}
          <motion.p
            {...wordReveal(4)}
            className="text-foreground/70 border-l-4 border-foreground/70 pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2"
          >
            {tagline.displayed}
          </motion.p>
        </div>
      </motion.div>


    </section>
  );
}

