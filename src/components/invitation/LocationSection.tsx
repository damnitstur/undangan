/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, react-hooks/refs */
"use client";

import React, { useState, useEffect, useRef, useMemo, RefObject } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { StableGoogleMap } from "./StableMap";
import { motion, useInView, AnimatePresence } from "motion/react";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const LS_SPRING = { type: "spring" as const, stiffness: 80, damping: 20 };
const LS_SPRING_D18 = { type: "spring" as const, stiffness: 80, damping: 20, delay: 0.18 };
const LS_T0 = { duration: 0 } as const;
const LS_T35 = { duration: 0.35, ease: "easeOut" } as const;
const LS_T58 = { duration: 0.58, ease: "easeOut" } as const;
const LS_VISIBLE = { opacity: 1, y: 0 } as const;
const LS_HIDDEN_Y16 = { opacity: 0, y: 16 } as const;
const LS_HIDDEN_Y24 = { opacity: 0, y: 24 } as const;
const LS_HIDDEN_Y15 = { opacity: 0, y: 15 } as const;
const LS_HIDDEN_Y14 = { opacity: 0, y: 14 } as const;
const LS_SCALE_1 = { scale: 1 } as const;
const LS_SCALE_PULSE = { scale: [1, 1.15, 1] };

interface LocationSectionProps {
  settings: any;
  invitation: any;
  bgOverride?: string;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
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


  const springCfg = LS_SPRING; // alias, stiffness 80 damping 20

  const headerText = animationsDisabled ? "Location" : headerType.displayed;
  const btnText = animationsDisabled ? "Lihat di google maps" : btnType.displayed;
  const quoteDisplayed = animationsDisabled ? quoteText : quoteType.displayed;
  const quoteDone = animationsDisabled || quoteType.done;

  return (
    <section
      id="acara"
      ref={sectionRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center overflow-hidden snap-start snap-always w-full"
    >
      {/* ── Lyric overlay (absolute, full-section, bottom-anchored) ─────── */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full px-6 text-center">
        <AnimatePresence mode="wait">
          {activeLyric && (
            <motion.p
              key={activeLyric.text}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.32, ease: "easeInOut" }}
              className="text-2xl text-center leading-none tracking-tight bg-primary/75  inline-block font-bold text-white text-shadow-[0_0.5px_0_var(--primary)]"
            >
              {activeLyric.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center py-4 px-6 w-full z-10">
        <div className="w-full max-w-md space-y-4">

          <motion.div
            className="flex items-center gap-3 justify-left pb-2.5"
            initial={animationsDisabled ? LS_VISIBLE : LS_HIDDEN_Y16}
            animate={cardVisible(cfg.elements.header.show) ? LS_VISIBLE : LS_HIDDEN_Y16}
            transition={animationsDisabled ? LS_T0 : LS_T58}
          >
            <motion.span
              animate={isPlaying ? LS_SCALE_PULSE : LS_SCALE_1}
              transition={animationsDisabled ? LS_T0 : LS_T35}
              key={isPlaying ? localBeat : "static"}
            >
              <MapPin className="h-5 w-5 fill-green-600" />
            </motion.span>
            <h3 className="text-sm uppercase font-bold tracking-wide font-sans min-h-[1.75rem] flex items-center">
              <span>
                {headerText}
                {!animationsDisabled && isSectionInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </motion.div>

          {/* Venue Name & Address Info */}
          <motion.div
            initial={animationsDisabled ? LS_VISIBLE : LS_HIDDEN_Y16}
            animate={cardVisible(cfg.elements.header.show) ? LS_VISIBLE : LS_HIDDEN_Y16}
            transition={animationsDisabled ? LS_T0 : LS_T58}
            className="text-left space-y-1 pl-4 border-l-4 border-green-600"
          >
            <h4 className="text-sm font-bold text-foreground">
              {venue.name}
            </h4>
            <p className="text-xs text-foreground/75 leading-relaxed font-sans">
              {venue.address}
            </p>
          </motion.div>

          {/* Google Maps iframe — slides in at beat 1 */}
          <motion.div
            initial={animationsDisabled ? LS_VISIBLE : LS_HIDDEN_Y24}
            animate={cardVisible(cfg.elements.map.show) ? LS_VISIBLE : LS_HIDDEN_Y24}
            transition={animationsDisabled ? LS_T0 : LS_SPRING}
            className="w-full"
          >
            <StableGoogleMap
              address={venue.address || "Cijujung, Sukaraja, Bogor Regency"}
              className="relative aspect-[1.75] w-full overflow-hidden rounded"
            />
          </motion.div>

          {/* Button — follows map, slight stagger */}
          <motion.div
            initial={animationsDisabled ? LS_VISIBLE : LS_HIDDEN_Y15}
            animate={cardVisible(cfg.elements.map.show) ? LS_VISIBLE : LS_HIDDEN_Y15}
            transition={animationsDisabled ? LS_T0 : LS_SPRING_D18}
            className="flex justify-center"
          >
            <Button
              asChild
              variant="outline"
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
      <div className="relative flex-1 flex flex-col items-center py-6 px-6 w-full overflow-hidden z-10">
        {/* Backdrop */}
        <div className="absolute inset-0 -z-10 select-none overflow-hidden">
          <Image
            src={bgImage}
            alt="Wedding Backdrop"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-card/65 z-0" />
        </div>

        <div className="flex h-full w-full max-w-md py-10 z-10">
          {/* Quote — fades in at beat 3 */}
          <motion.p
            initial={animationsDisabled ? LS_VISIBLE : LS_HIDDEN_Y14}
            animate={cardVisible(cfg.elements.quote.show) ? LS_VISIBLE : LS_HIDDEN_Y14}
            transition={animationsDisabled ? LS_T0 : LS_T58}
            className="text-muted-foreground text-sm italic text-left leading-none"
          >
            &ldquo;{quoteDisplayed}
            {!animationsDisabled && isSectionInView && !quoteType.done && <Cursor />}&rdquo;
          </motion.p>
        </div>
      </div>
    </section>
  );
});
