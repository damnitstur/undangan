/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef, useMemo, RefObject } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { StableGoogleMap } from "./StableMap";
import { motion, useInView, AnimatePresence } from "motion/react";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";

interface LocationSectionProps {
  settings: any;
  invitation: any;
  bgOverride?: string;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  audioTimeRef?: RefObject<number>;
  /** Anchor time captured at scroll-start moment — eliminates scroll-animation delay. */
  sectionSnapAudioTimeRef?: RefObject<number>;
  animationsDisabled?: boolean;
}

function useTypewriter(
  text: string,
  speed = 65,
  startDelay = 0,
  trigger = false,
  paused = false,
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const latchedRef = useRef(false);

  useEffect(() => {
    if (!trigger) {
      if (!latchedRef.current) {
        setDisplayed("");
        setDone(false);
      }
      return;
    }
    latchedRef.current = true;
    if (done) return;
    let i = displayed.length;
    if (i >= text.length) { setDone(true); return; }
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        if (paused) return;
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(interval); setDone(true); }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [trigger, paused]);

  return { displayed, done };
}

function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

export const LocationSection = React.memo(function LocationSection({
  settings,
  invitation,
  bgOverride,
  onRegisterPause,
  onSectionComplete,
  isPlaying = false,
  isAutoScrolling = false,
  beatCount = 0,
  detectedBpm = 103.334,
  audioTimeRef,
  sectionSnapAudioTimeRef,
  animationsDisabled = false,
}: LocationSectionProps) {
  const mainEvent = settings.events?.[0];

  const venue = useMemo(() => {
    return mainEvent?.venue || {
      name: "Gedung Pernikahan",
      address: "Cijujung, Sukaraja, Bogor Regency, West Java, Indonesia",
      mapsUrl: "https://maps.google.com",
    };
  }, [mainEvent?.venue]);

  const bgImage =
    bgOverride ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { once: false, amount: 0.3 });

  const cfg = animConfig.sections.location as any;
  const spb = 60 / detectedBpm;
  const TS = animConfig.audio.timeSignature[0] as number;
  const BB = (val: string | number) => parseBarBeat(val, TS);

  // ── Master clock: audioTimeRef-based beatsDiff ─────────────────────────
  const sectionEntryAudioTimeRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);
  const localTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isSectionInView) {
      if (sectionEntryAudioTimeRef.current === null) {
        // Prefer snap anchor (set before scroll starts) over live audio time (set after scroll ends)
        const snapTime = sectionSnapAudioTimeRef?.current;
        sectionEntryAudioTimeRef.current =
          (snapTime !== undefined && snapTime >= 0 ? snapTime : audioTimeRef?.current) ?? null;
        localBeatRef.current = 0;
        setLocalBeat(0);
        if (localTimerRef.current) clearInterval(localTimerRef.current);
        localTimerRef.current = setInterval(() => {
          localBeatRef.current++;
          setLocalBeat(localBeatRef.current);
        }, spb * 1000);
      }
    } else {
      sectionEntryAudioTimeRef.current = null;
      if (localTimerRef.current) {
        clearInterval(localTimerRef.current);
        localTimerRef.current = null;
      }
      localBeatRef.current = 0;
      setLocalBeat(0);
    }
    return () => {
      if (localTimerRef.current) clearInterval(localTimerRef.current);
    };
  }, [isSectionInView]);

  const beatsDiff =
    isPlaying && audioTimeRef && sectionEntryAudioTimeRef.current !== null
      ? audioBeatsDiff(audioTimeRef, sectionEntryAudioTimeRef.current, detectedBpm)
      : localBeat;

  const cardVisible = (show: string | number) =>
    isSectionInView && (animationsDisabled || beatsDiff >= BB(show));

  // Section-driven completion: call onSectionComplete when totalBars beats have elapsed.
  const sectionCompletedRef = useRef(false);
  useEffect(() => {
    if (!isSectionInView) { sectionCompletedRef.current = false; return; }
    if (isAutoScrolling && !sectionCompletedRef.current && beatsDiff >= BB(cfg.totalBars)) {
      sectionCompletedRef.current = true;
      onSectionComplete?.();
    }
  }, [beatsDiff, isSectionInView, isAutoScrolling]);

  // ── Lyric overlay ──────────────────────────────────────────────────────
  // Active lyric is whichever line's [startBeat, endBeat) range contains beatsDiff
  // Only shown during auto-scroll — beat timing is meaningless during manual browsing
  const activeLyric = isSectionInView && isAutoScrolling
    ? (cfg.lyrics.find((l: any) => beatsDiff >= BB(l.show) && beatsDiff < BB(l.hide)) ?? null)
    : null;

  // ── Typewriters — beat-gated ───────────────────────────────────────────
  const headerType = useTypewriter(
    "Location",
    parseBeatMs(cfg.elements.header.charSpeed, detectedBpm),
    0,
    cardVisible(cfg.elements.header.show),
  );
  const quoteText =
    "Setiap perjalanan memiliki cerita. Hari ini, kami ingin berbagi salah satu cerita terindah kami bersama orang-orang yang berarti.";
  const quoteType = useTypewriter(
    quoteText,
    parseBeatMs(cfg.elements.quote.charSpeed, detectedBpm),
    0,
    cardVisible(cfg.elements.quote.show),
  );
  const btnType = useTypewriter(
    "Lihat di google maps",
    parseBeatMs(cfg.elements.button.charSpeed, detectedBpm),
    0,
    headerType.done,
  );


  const springCfg = { type: "spring" as const, stiffness: 80, damping: 20 };

  const headerText = animationsDisabled ? "Location" : headerType.displayed;
  const btnText = animationsDisabled ? "Lihat di google maps" : btnType.displayed;
  const quoteDisplayed = animationsDisabled ? quoteText : quoteType.displayed;
  const quoteDone = animationsDisabled || quoteType.done;

  return (
    <section
      id="acara"
      ref={sectionRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center text-white overflow-hidden snap-start snap-always w-full"
    >
      {/* ── Lyric overlay (absolute, full-section, bottom-anchored) ─────── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none flex w-full max-w-xs">
        <AnimatePresence mode="wait">
          {activeLyric && (
            <motion.p
              key={activeLyric.text}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.32, ease: "easeInOut" }}
              className="text-white/45 text-3xl font bold capitalize leading-relax text-right"
            >
              {activeLyric.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* ── 1. Map block (top half) ──────────────────────────────────────── */}
      <div className="bg-primary flex-1 flex flex-col justify-center items-center py-6 px-6 w-full z-10">
        <div className="w-full max-w-md space-y-4">

          {/* Header */}
          <motion.div
            className="flex items-center gap-3 justify-left"
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 16 }}
            animate={cardVisible(cfg.elements.header.show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: animationsDisabled ? 0 : 0.58, ease: "easeOut" }}
          >
            <motion.span
              animate={isPlaying ? { scale: [1, 1.15, 1] } : { scale: 1 }}
              transition={{ duration: animationsDisabled ? 0 : 0.35, ease: "easeOut" }}
              key={isPlaying ? beatCount : "static"}
            >
              <MapPin className="h-5 w-5 text-white stroke-[2]" />
            </motion.span>
            <h3 className="text-xl  font-bold text-white tracking-wide font-sans min-h-[1.75rem] flex items-center">
              <span>
                {headerText}
                {!animationsDisabled && isSectionInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </motion.div>

          {/* Google Maps iframe — slides in at beat 1 */}
          <motion.div
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 24 }}
            animate={cardVisible(cfg.elements.map.show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={animationsDisabled ? { duration: 0 } : springCfg}
            className="w-full"
          >
            <StableGoogleMap
              address={venue.address || "Cijujung, Sukaraja, Bogor Regency"}
              className="relative aspect-[1.75] w-full overflow-hidden rounded-3xl border border-border bg-card/10 shadow-xl"
            />
          </motion.div>

          {/* Button — follows map, slight stagger */}
          <motion.div
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 15 }}
            animate={cardVisible(cfg.elements.map.show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={animationsDisabled ? { duration: 0 } : { ...springCfg, delay: 0.18 }}
            className="flex justify-center"
          >
            <Button
              asChild
              className="font-bold rounded-full bg-primary-foreground text-primary cursor-pointer px-6 py-2.5 h-auto text-xs"
            >
              <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
                <MapPin className="h-3.5 w-3.5 text-primary fill-none" />
                <span>
                  {btnText}
                  {!animationsDisabled && isSectionInView && headerType.done && !btnType.done && <Cursor />}
                </span>
              </a>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* ── 2. Quote block (bottom half) with background image ──────────── */}
      <div className="relative flex-1 flex flex-col justify-center items-center py-6 px-6 w-full overflow-hidden z-10">
        {/* Backdrop */}
        <div className="absolute inset-0 -z-10 select-none overflow-hidden">
          <Image
            src={bgImage}
            alt="Wedding Backdrop"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-card/65 z-0" />
        </div>

        <div className="space-y-4 pb-2 w-full max-w-md z-10">
          {/* Quote — fades in at beat 3 */}
          <motion.p
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 14 }}
            animate={cardVisible(cfg.elements.quote.show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: animationsDisabled ? 0 : 0.58, ease: "easeOut" }}
            className="text-white/95 font-serif italic text-xs sm:text-sm leading-relaxed px-4 min-h-[4.5rem] text-left"
          >
            &ldquo;{quoteDisplayed}
            {!animationsDisabled && isSectionInView && !quoteType.done && <Cursor />}&rdquo;
          </motion.p>

          {/* Couple divider — appears after quote done */}
          <motion.div
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 12 }}
            animate={quoteDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: animationsDisabled ? 0 : 0.58, ease: "easeOut" }}
            className="flex items-center justify-between gap-4 text-[10px] font-serif w-full max-w-xs mx-auto text-white/50"
          >
            <span className="flex-1 border-b border-dotted border-white/20 h-1" />
            <span className="uppercase tracking-[0.2em] text-[9px] text-white/80 font-bold">
              {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
            </span>
            <span className="flex-1 border-b border-dotted border-white/20 h-1" />
          </motion.div>
        </div>
      </div>
    </section>
  );
});
