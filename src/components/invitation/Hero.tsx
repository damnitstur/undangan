/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/exhaustive-deps, react-hooks/refs, react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import staticText from "@/data/static-content.json";
import { parseBeatMs, parseBarBeat } from "@/lib/beat-utils";
import type { RefObject } from "react";
import { cn } from "@/lib/utils";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const H_OVERLAY_INITIAL = { opacity: 1 } as const;
const H_OVERLAY2_INITIAL_EN = { opacity: 0 } as const;
const H_OVERLAY2_INITIAL_DIS = { opacity: 1 } as const;
const H_FADE_INITIAL_EN = { opacity: 0 } as const;
const H_FADE_INITIAL_DIS = { opacity: 1 } as const;
const H_FADE_ANIMATE = { opacity: 1 } as const;
const H_T58_EN = { duration: 0.58, ease: "easeInOut" } as const;
const H_T_DIS = { duration: 0 } as const;
const H_T116_EN = { duration: 1.16, ease: "easeInOut" } as const;
const H_T174_EN = { duration: 1.74, ease: "easeInOut" } as const;

interface HeroProps {
  settings: any;
  bgOverride?: string;
  onAllDone?: () => void;
  isPlaying?: boolean;
  detectedBpm?: number;
  isAutoScrolling?: boolean;
  resetKey?: number;
  audioTimeRef?: RefObject<number>;
  animationsDisabled?: boolean;
}

function useTypewriter(
  text: string,
  speed = 75,
  startDelay = 0,
  trigger = false,
  isPaused = false,
  resetSignal = 0,
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const isPausedRef = useRef(isPaused);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    if (!trigger) return;
    let i = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeout = setTimeout(() => {
      intervalId = setInterval(() => {
        if (isPausedRef.current) return;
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
  }, [trigger, resetSignal]);
  return { displayed, done };
}function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

interface TypewriterTextProps {
  text: string;
  speed?: number;
  startDelay?: number;
  trigger?: boolean;
  isPaused?: boolean;
  resetSignal?: number;
  animationsDisabled?: boolean;
  showCursor?: boolean;
  className?: string;
  onDone?: () => void;
}

const TypewriterText = React.memo(function TypewriterText({
  text,
  speed = 75,
  startDelay = 0,
  trigger = false,
  isPaused = false,
  resetSignal = 0,
  animationsDisabled = false,
  showCursor = true,
  className,
  onDone,
}: TypewriterTextProps) {
  const { displayed, done } = useTypewriter(
    text,
    speed,
    startDelay,
    trigger,
    isPaused,
    resetSignal
  );

  useEffect(() => {
    if (done) onDone?.();
  }, [done, onDone]);

  if (animationsDisabled) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {displayed}
      {showCursor && !done && <Cursor />}
    </span>
  );
});

export const Hero = React.memo(function Hero({
  settings,
  onAllDone,
  isPlaying = false,
  detectedBpm = 103.334,
  isAutoScrolling = false,
  resetKey = 0,
  audioTimeRef,
  animationsDisabled = false,
  bgOverride,
}: HeroProps) {
  const bgImage = bgOverride || settings.galleries?.[0]?.imageUrl || staticText.invitation.heroIntro.fallbackImage;

  // ── Semua variabel & hooks HARUS di atas early return (Rules of Hooks) ──
  const groomName = settings.groom?.nickname || "Pria";
  const brideName = settings.bride?.nickname || "Nita";
  const coupleName = `${groomName} & ${brideName}`;
  const cfg = animConfig.sections.hero as any;
  const heroText = staticText.invitation.heroIntro;
  const BPM = animConfig.audio.bpm;
  const BEAT_OFFSET = (animConfig.audio as Record<string, unknown>).beatOffset as number ?? 0;
  const TS = animConfig.audio.timeSignature[0];
  const SPB = 60 / BPM;
  const BB = (val: string | number) => parseBarBeat(val, TS);

  const sectionRef = useRef<HTMLElement>(null);
  const hasEverPlayedRef = useRef(false);
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);
  const onAllDoneCalledRef = useRef(false);

  const [labelDone, setLabelDone] = useState(false);
  const [nameDone, setNameDone] = useState(false);

  useEffect(() => { if (isPlaying) hasEverPlayedRef.current = true; }, [isPlaying]);

  const musicPaused = hasEverPlayedRef.current && !isPlaying;

  useEffect(() => {
    // Always run a local interval as a re-render trigger so audioBeat (from audioTimeRef ref)
    // is re-evaluated each beat, regardless of whether beatCount prop is provided.
    localBeatRef.current = 0;
    setLocalBeat(0);
    const totalFallbackBeats = BB(cfg.totalBars) + 6;
    const timer = setInterval(() => {
      localBeatRef.current += 1;
      setLocalBeat(localBeatRef.current);
      if (!isPlaying && localBeatRef.current >= totalFallbackBeats) clearInterval(timer);
    }, SPB * 1000);
    return () => clearInterval(timer);
  }, [isPlaying, resetKey]);

  useEffect(() => {
    if (!resetKey) return;
    onAllDoneCalledRef.current = false;
    localBeatRef.current = 0;
    setLocalBeat(0);
    setLabelDone(false);
    setNameDone(false);
  }, [resetKey]);

  const audioBeat =
    isPlaying && audioTimeRef?.current !== undefined
      ? (audioTimeRef.current - BEAT_OFFSET) / SPB
      : localBeat;

  const labelTrigger = audioBeat >= BB(cfg.elements.label.show);
  const nameTrigger = audioBeat >= BB(cfg.elements.name.show);
  const taglineTrigger = audioBeat >= BB(cfg.elements.words.tagline.show);

  const showBorder1 = animationsDisabled || audioBeat >= BB(cfg.elements.words.a.show);
  const showBorder4 = animationsDisabled || taglineTrigger;

  const topDone = animationsDisabled || nameDone;
  const wordDurationSec = parseBeatMs(cfg.elements.words.transitionDuration, BPM) / 1000;

  // wordReveal via useMemo agar object referensi stabil antar render
  // Hanya berubah saat audioBeat atau animationsDisabled berubah
  const wordReveal = useMemo(() => {
    if (animationsDisabled) {
      const staticProps = {
        initial: { opacity: 1, y: 0 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0 },
      };
      return (_showBB: string | number) => staticProps;
    }
    const hiddenState = { opacity: 0, y: 28 } as const;
    const visibleState = { opacity: 1, y: 0 } as const;
    const t = { duration: wordDurationSec, ease: [0.22, 1, 0.36, 1] as const };
    return (showBB: string | number) => ({
      initial: hiddenState,
      animate: audioBeat >= BB(showBB) ? visibleState : hiddenState,
      transition: t,
    });
    // audioBeat berubah per-beat (integer) — cukup granular untuk animasi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioBeat, animationsDisabled, wordDurationSec]);

  const totalBeats = BB(cfg.totalBars);

  // onAllDone: panggil saat intro selesai, atau langsung jika animationsDisabled
  useEffect(() => {
    console.log("[Hero] onAllDone check:", {
      animationsDisabled,
      onAllDoneCalled: onAllDoneCalledRef.current,
      audioBeat,
      totalBeats,
      localBeat,
      resetKey
    });
    if (animationsDisabled && !onAllDoneCalledRef.current) {
      onAllDoneCalledRef.current = true;
      onAllDone?.();
      return;
    }
    if (!animationsDisabled && !onAllDoneCalledRef.current && audioBeat >= totalBeats) {
      console.log("[Hero] onAllDone triggered!");
      onAllDoneCalledRef.current = true;
      onAllDone?.();
    }
  }, [localBeat, animationsDisabled]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="h-full min-h-svh relative max-w-md flex flex-col items-center justify-between text-center overflow-hidden snap-start snap-always"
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

        <motion.div
          initial={H_OVERLAY_INITIAL}
          animate={{ opacity: topDone ? 0.6 : 1 }}
          transition={animationsDisabled ? H_T_DIS : H_T116_EN}
          className="absolute inset-0 z-0 bg-card"
        />
        <motion.div
          initial={animationsDisabled ? H_OVERLAY2_INITIAL_DIS : H_OVERLAY2_INITIAL_EN}
          animate={{ opacity: topDone ? 0 : 1 }}
          transition={animationsDisabled ? H_T_DIS : H_T174_EN}
          className="absolute inset-0 bg-card/88 z-10 pointer-events-none"
        />
      </div>
      <motion.div
        initial={animationsDisabled ? H_FADE_INITIAL_DIS : H_FADE_INITIAL_EN}
        animate={H_FADE_ANIMATE}
        transition={animationsDisabled ? H_T_DIS : H_T58_EN}
        className="w-full h-full flex flex-col items-center justify-between flex-1 relative z-20 pointer-events-none"
      >
        <motion.div
          initial={animationsDisabled ? { y: 0 } : { y: "38vh" }}
          animate={{ y: topDone ? 0 : "38vh" }}
          transition={{ duration: animationsDisabled ? 0 : 0.58, ease: "easeOut" }}
          className="mt-6 pointer-events-auto"
        >
          <span className="font-mono text-sm tracking-wider block min-h-[1.25rem]">
            <TypewriterText
              text={heroText.label}
              speed={parseBeatMs(cfg.elements.label.charSpeed, BPM)}
              trigger={labelTrigger}
              isPaused={musicPaused}
              resetSignal={resetKey}
              animationsDisabled={animationsDisabled}
              onDone={() => setLabelDone(true)}
            />
          </span>
          <h1 className="font-serif text-3xl tracking-[0.3em] uppercase min-h-[2.5rem]">
            <TypewriterText
              text={coupleName}
              speed={parseBeatMs(cfg.elements.name.charSpeed, BPM)}
              trigger={labelDone && nameTrigger}
              isPaused={musicPaused}
              resetSignal={resetKey}
              animationsDisabled={animationsDisabled}
              onDone={() => setNameDone(true)}
            />
          </h1>
        </motion.div>
        <div className="flex-1" />
        <div className="w-full text-left font-black  max-w-md block mb-36 pointer-events-auto">
          <h1 className={cn(
            "text-6xl px-4 tracking-tighter border-b leading-none overflow-hidden transition-colors duration-500",
            showBorder1 ? "border-border" : "border-transparent"
          )}>
            <motion.span
              {...wordReveal(cfg.elements.words.a.show)}
              className="inline-block mr-3 "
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
          <motion.h1
            {...wordReveal(cfg.elements.words.chapter.show)}
            className="text-6xl px-4  tracking-tighter text-primary border-b leading-none"
          >
            {cfg.elements.words.chapter.text}
          </motion.h1>
          <motion.h1
            {...wordReveal(cfg.elements.words.begins.show)}
            className="text-6xl px-4  border-b tracking-tighter leading-none"
          >
            {cfg.elements.words.begins.text}
          </motion.h1>
          <div className={cn(
            "px-6 border-b transition-colors duration-500",
            showBorder4 ? "border-border" : "border-transparent"
          )}>
            <motion.p
              {...wordReveal(cfg.elements.words.tagline.show)}
              className="border-l-4 border-primary text-primary pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2"
            >
              <TypewriterText
                text={heroText.tagline}
                speed={parseBeatMs(cfg.elements.words.tagline.charSpeed, BPM)}
                trigger={taglineTrigger}
                isPaused={musicPaused}
                resetSignal={resetKey}
                animationsDisabled={animationsDisabled}
                showCursor={false}
              />
            </motion.p>
          </div>
        </div>
      </motion.div>
    </section >
  );
});
