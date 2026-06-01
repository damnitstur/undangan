/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs } from "@/lib/beat-utils";

interface HeroIntroSectionProps {
  settings: any;
  onAllDone?: () => void;
  isPlaying?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  isAutoScrolling?: boolean;
  resetKey?: number;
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
    let intervalId: ReturnType<typeof setInterval> | null = null; // hoisted so cleanup can reach it
    const timeout = setTimeout(() => {
      intervalId = setInterval(() => {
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
      if (intervalId !== null) clearInterval(intervalId); // fix: also cancel in-flight interval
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
}: HeroIntroSectionProps) {
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/d5ca4b67089b4808b6c79535a67aae03.jpg";
  const groomName = settings.groom?.nickname || "Pria";
  const brideName = settings.bride?.nickname || "Nita";
  const coupleName = `${groomName} & ${brideName}`;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });
  const startBeatRef = useRef<number | null>(null);
  const [animationReady, setAnimationReady] = useState(false);

  useEffect(() => {
    if (isPlaying && startBeatRef.current === null) {
      startBeatRef.current = beatCount;
    }
    if (!isPlaying) {
      startBeatRef.current = null;
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || startBeatRef.current === null || animationReady) return;
    const beatsElapsed = beatCount - startBeatRef.current;
    if (beatsElapsed >= 4) {
      setAnimationReady(true);
    }
  }, [beatCount, isPlaying, animationReady]);

  const cfg = animConfig.sections.heroIntro;
  // beatCountRef: always holds latest beatCount without adding it to effect deps
  const beatCountRef = useRef(beatCount);
  useEffect(() => { beatCountRef.current = beatCount; }, [beatCount]);
  type LoopPhase = "idle" | "waiting" | "resetting";
  const [loopPhase, setLoopPhase] = useState<LoopPhase>("idle");
  const loopWaitBeatRef = useRef(0);

  // Unified reset: triggered by resetKey (nav click or music-on).
  // If this section is in view, restart animations from the top.
  useEffect(() => {
    if (!resetKey) return;       // ignore initial mount (resetKey === 0)
    if (!isInView) return;       // section not visible, nothing to reset
    setShowBottom(false);
    setLoopPhase("resetting");
    const t = setTimeout(() => setLoopPhase("idle"), 80);
    return () => clearTimeout(t);
  }, [resetKey]);

  const canAnimate = isInView && (animationReady || !isPlaying) && loopPhase !== "resetting";
  const label = useTypewriter(
    "The wedding of",
    parseBeatMs(cfg.label.charSpeed, detectedBpm),
    parseBeatMs(cfg.label.startDelay, detectedBpm),
    canAnimate,
  );
  const name = useTypewriter(
    coupleName,
    parseBeatMs(cfg.name.charSpeed, detectedBpm),
    parseBeatMs(cfg.name.startDelay, detectedBpm),
    label.done,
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
  useEffect(() => {
    if (showBottom && showBottomBeatRef.current === null) {
      showBottomBeatRef.current = beatCount;
    }
    if (!showBottom) {
      showBottomBeatRef.current = null;
      setLocalBeat(0);
    }
  }, [showBottom]);
  useEffect(() => {
    if (!showBottom || showBottomBeatRef.current === null) return;
    setLocalBeat(beatCount - showBottomBeatRef.current);
  }, [beatCount, showBottom]);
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

  // Tagline gated on "begins" beat (from config)
  const tagline = useTypewriter(
    "a story years in the making",
    parseBeatMs(cfg.tagline.charSpeed, detectedBpm),
    parseBeatMs(cfg.tagline.startDelay, detectedBpm),
    localBeat >= cfg.words.begins.beat,
  );

  // Fire onAllDone ONCE — never resets, even if user scrolls back up.
  // Prevents auto-scroll from re-triggering on return visits to this section.
  const onAllDoneCalledRef = useRef(false);
  useEffect(() => {
    if (tagline.done && !onAllDoneCalledRef.current) {
      onAllDoneCalledRef.current = true;
      onAllDone?.();
    }
  }, [tagline.done]);

  // ── Animation loop ─────────────────────────────────────────────────────────────────
  // Conditions: tagline done + audio playing + auto-scroll OFF + section in view
  // Phase: idle → waiting (1 bar = 4 beats) → resetting → idle

  // 1. Detect loop trigger — beatCount via ref so this effect doesn't fire every beat
  useEffect(() => {
    if (tagline.done && isPlaying && !isAutoScrolling && isInView && loopPhase === "idle") {
      loopWaitBeatRef.current = beatCountRef.current;
      setLoopPhase("waiting");
    }
  }, [tagline.done, isPlaying, isAutoScrolling, isInView, loopPhase]);

  // 2. Advance: waiting → resetting after 1 bar (4 beats)
  useEffect(() => {
    if (loopPhase !== "waiting") return;
    const elapsed = beatCount - loopWaitBeatRef.current;
    if (elapsed >= 4) setLoopPhase("resetting");
  }, [beatCount, loopPhase]);

  // 3. Execute reset: clear bottom section, then return to idle
  useEffect(() => {
    if (loopPhase !== "resetting") return;
    setShowBottom(false);           // resets localBeat + tagline
    const t = setTimeout(() => setLoopPhase("idle"), 80); // brief gap for typewriters to clear
    return () => clearTimeout(t);
  }, [loopPhase]);

  const wordDurationSec = parseBeatMs(cfg.words.transitionDuration, detectedBpm) / 1000;
  const wordReveal = (minBeat: number) => ({
    initial: { opacity: 0, y: 28 },
    animate: (localBeat >= minBeat) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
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
          <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-8 overflow-hidden">
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(localBeat >= cfg.words.a.beat) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block mr-3"
            >
              a
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 28 }}
              animate={(localBeat >= cfg.words.new.beat) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const }}
              className="inline-block"
            >
              new
            </motion.span>
          </h1>

          {/* Beat cfg.words.chapter.beat → "chapter" */}
          <motion.h1
            {...wordReveal(cfg.words.chapter.beat)}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            chapter
          </motion.h1>

          {/* Beat cfg.words.begins.beat → "begins" */}
          <motion.h1
            {...wordReveal(cfg.words.begins.beat)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-none"
          >
            begins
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

