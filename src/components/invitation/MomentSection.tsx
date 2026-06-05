/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef, useMemo, RefObject } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { motion, AnimatePresence, useInView } from "motion/react";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const MS_T0         = { duration: 0 } as const;
const MS_T28        = { duration: 0.28, ease: "easeOut" } as const;
const MS_T50        = { duration: 0.5, ease: "easeOut" } as const;
const MS_T08_LIN    = { duration: 0.08, ease: "linear" } as const;
const MS_VISIBLE    = { opacity: 1, y: 0 } as const;
const MS_HIDDEN_Y18 = { opacity: 0, y: 18 } as const;
const MS_HIDDEN_Y8  = { opacity: 0, y: 8 } as const;
const MS_HIDDEN_YN10 = { opacity: 0, y: -10 } as const;
const MS_WIDTH_0    = { width: "0%" } as const;

// ── Transition variants — cycle per photo index ─────────────────────────────
// Each entry: how the photo slides IN (initial) and OUT (exit)
const PHOTO_VARIANTS: Array<{
  initial: Record<string, string | number>;
  animate: Record<string, string | number>;
  exit: Record<string, string | number>;
}> = [
    // 0 — slide from right
    { initial: { x: "100%", opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: "-20%", opacity: 0 } },
    // 1 — crossfade
    { initial: { opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { opacity: 0 } },
    // 2 — slide from left
    { initial: { x: "-100%", opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: "20%", opacity: 0 } },
    // 3 — crossfade
    { initial: { opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { opacity: 0 } },
    // 4 — slide from bottom (dramatic)
    { initial: { y: "60%", opacity: 0 }, animate: { x: 0, y: 0, opacity: 1 }, exit: { y: "-15%", opacity: 0 } },
    // 5 — crossfade
    { initial: { opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { opacity: 0 } },
    // 6 — zoom-in (last photo)
    { initial: { scale: 1.14, opacity: 0 }, animate: { scale: 1, x: 0, opacity: 1 }, exit: { scale: 0.92, opacity: 0 } },
  ];

const FALLBACK_PHOTOS = [
  { id: "f1", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800", title: "" },
  { id: "f2", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800", title: "" },
  { id: "f3", imageUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800", title: "" },
  { id: "f4", imageUrl: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=800", title: "" },
  { id: "f5", imageUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800", title: "" },
  { id: "f6", imageUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800", title: "" },
  { id: "f7", imageUrl: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800", title: "" },
];

interface MomentSectionProps {
  settings: any;
  invitation: any;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  detectedBpm?: number;
  audioTimeRef?: RefObject<number>;
  sectionSnapAudioTimeRef?: RefObject<number>;
  animationsDisabled?: boolean;
}

function Cursor() {
  return <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse" />;
}

export const MomentSection = React.memo(function MomentSection({
  settings,
  invitation,
  onRegisterPause,
  onSectionComplete,
  isPlaying = false,
  isAutoScrolling = false,
  detectedBpm = 103.334,
  audioTimeRef,
  sectionSnapAudioTimeRef,
  animationsDisabled = false,
}: MomentSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { once: false, amount: 0.15 });
  const cfg = animConfig.sections.moment as any;
  const spb = 60 / detectedBpm;
  const TS = animConfig.audio.timeSignature[0] as number;
  const BB = (val: string | number) => parseBarBeat(val, TS);

  // ── Photos ────────────────────────────────────────────────────────────────
  const photos = useMemo(() => {
    const g = (settings.galleries ?? []).filter((p: any) => p?.imageUrl);
    const filled = g.length >= 7 ? g.slice(0, 7) : [...g, ...FALLBACK_PHOTOS.slice(g.length, 7)];
    return filled;
  }, [settings.galleries]);

  // momentPause: total beats for this section — drives beatsPerPhoto rhythm.
  // Reads from cfg.totalBars (B:B notation) so it stays in sync with the beat clock.
  const momentPause = BB(cfg.totalBars) ?? 28;
  const beatsPerPhoto = Math.max(1, Math.floor(momentPause / photos.length));

  // ── Master clock — same pattern as BrideGroomSection ─────────────────────
  const sectionEntryAudioTimeRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);
  const localTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isSectionInView) {
      if (sectionEntryAudioTimeRef.current === null) {
        const snapTime = sectionSnapAudioTimeRef?.current;
        sectionEntryAudioTimeRef.current =
          (snapTime !== undefined && snapTime >= 0 ? snapTime : audioTimeRef?.current) ?? 0;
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
      if (localTimerRef.current) { clearInterval(localTimerRef.current); localTimerRef.current = null; }
      localBeatRef.current = 0;
      setLocalBeat(0);
    }
    return () => { if (localTimerRef.current) clearInterval(localTimerRef.current); };
  }, [isSectionInView]);

  const beatsDiff =
    isPlaying && audioTimeRef && sectionEntryAudioTimeRef.current !== null
      ? audioBeatsDiff(audioTimeRef, sectionEntryAudioTimeRef.current, detectedBpm)
      : localBeat;

  // Section-driven completion: call onSectionComplete when totalBars beats have elapsed.
  const sectionCompletedRef = useRef(false);
  useEffect(() => {
    if (!isSectionInView) { sectionCompletedRef.current = false; return; }
    if (isAutoScrolling && !sectionCompletedRef.current && beatsDiff >= BB(cfg.totalBars)) {
      sectionCompletedRef.current = true;
      onSectionComplete?.();
    }
  }, [beatsDiff, isSectionInView, isAutoScrolling]);

  // ── Photo index & Ken Burns progress ──────────────────────────────────────
  // When animationsDisabled: always show first photo (index 0) without slideshow
  const rawIdx = animationsDisabled ? 0 : Math.floor(beatsDiff / beatsPerPhoto);
  const photoIdx = Math.min(rawIdx, photos.length - 1);
  const beatWithin = animationsDisabled ? 0 : Math.max(0, beatsDiff - photoIdx * beatsPerPhoto);
  const photoProgress = Math.min(beatWithin / beatsPerPhoto, 1); // 0..1

  // Ken Burns: slow scale + subtle horizontal pan per photo — config-driven
  const kenScale = 1 + photoProgress * (cfg.photo.kenburns.scale as number);
  const kenX = (photoIdx % 2 === 0 ? 1 : -1) * photoProgress * (cfg.photo.kenburns.pan as number);

  const currentPhoto = photos[photoIdx] as any;
  const variant = PHOTO_VARIANTS[photoIdx % PHOTO_VARIANTS.length];

  // ── Header typewriter ─────────────────────────────────────────────────────
  const [headerText, setHeaderText] = useState("");
  const [headerDone, setHeaderDone] = useState(false);
  const [headerStarted, setHeaderStarted] = useState(false);

  useEffect(() => {
    // When animationsDisabled: immediately set full text without typewriter
    if (animationsDisabled) {
      setHeaderText(cfg.elements.header.text as string);
      setHeaderDone(true);
      setHeaderStarted(true);
      return;
    }
    if (beatsDiff >= BB(cfg.elements.header.show) && !headerStarted) setHeaderStarted(true);
  }, [beatsDiff, animationsDisabled]);

  useEffect(() => {
    if (!headerStarted || headerDone) return;
    const fullText = cfg.elements.header.text as string;
    const charSpd = parseBeatMs(cfg.elements.header.charSpeed, detectedBpm);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setHeaderText(fullText.slice(0, i));
      if (i >= fullText.length) { clearInterval(interval); setHeaderDone(true); }
    }, charSpd);
    return () => clearInterval(interval);
  }, [headerStarted]);

  // Pause auto-scroll while header types
  useEffect(() => {
    onRegisterPause?.("moment-section", headerStarted && !headerDone);
    return () => onRegisterPause?.("moment-section", false);
  }, [headerStarted, headerDone]);

  // ── Lyrics overlay (auto-scroll only) ───────────────────────────────────
  type LyricLine = { text: string; show: string; hide: string };
  const lyricsArr = (cfg as any).lyrics as LyricLine[] | undefined;
  const activeLyric = isAutoScrolling && isSectionInView && (lyricsArr?.length ?? 0) > 0
    ? (lyricsArr!.find(l => beatsDiff >= BB(l.show) && beatsDiff < BB(l.hide)) ?? null)
    : null;

  return (
    <section
      ref={sectionRef}
      id="moment"
      className="h-full min-h-svh relative flex flex-col justify-between py-10 px-6 overflow-hidden snap-start snap-always w-full"
    >
      {/* ── Full-screen photo slideshow ───────────────────────────────────── */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-card">
        <AnimatePresence mode="sync">
          <motion.div
            key={photoIdx}
            className="absolute inset-0"
            initial={variant.initial}
            animate={variant.animate}
            exit={variant.exit}
            transition={{ duration: cfg.photo.transition.duration as number, ease: [0.4, 0, 0.2, 1] as const }}
          >
            {/* Ken Burns wrapper — scale + pan over photo duration */}
            <div
              className="absolute inset-0"
              style={{
                transform: `scale(${kenScale}) translateX(${kenX}%)`,
                transition: `transform ${spb * 0.9}s linear`,
                willChange: "transform",
              }}
            >
              <Image
                src={currentPhoto?.imageUrl ?? FALLBACK_PHOTOS[0].imageUrl}
                alt={currentPhoto?.title || "Wedding Moment"}
                fill
                priority={photoIdx === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>

            {/* Cinematic vignette — dark top & bottom */}
            <div className="absolute inset-0 bg-gradient-to-b from-card/65 via-transparent to-card/80 pointer-events-none" />
          </motion.div>
        </AnimatePresence>
      </div>
      {/* ── Lyric overlay — center screen, auto-scroll only ───────────── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none w-full px-8 text-center">
        <AnimatePresence mode="wait">
          {activeLyric && (
            <motion.p
              key={activeLyric.text}
              initial={MS_HIDDEN_Y18}
              animate={MS_VISIBLE}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: cfg.lyric.transition.duration as number, ease: "easeInOut" }}
              className="text-foreground/45 text-3xl font-light capitalize drop-shadow-lg"
            >
              {activeLyric.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <motion.div
        className="relative z-10 flex items-center gap-2.5"
        initial={animationsDisabled ? MS_VISIBLE : MS_HIDDEN_YN10}
        animate={(animationsDisabled || isSectionInView) ? MS_VISIBLE : MS_HIDDEN_YN10}
        transition={animationsDisabled ? MS_T0 : MS_T50}
      >
        <Camera className="h-5 w-5 text-foreground/60 stroke-[2] shrink-0" />
        <h3 className="text-xl font-bold tracking-wide font-sans">
          {headerText}
          {!animationsDisabled && headerStarted && !headerDone && <Cursor />}
        </h3>
      </motion.div>

      {/* ── Bottom: photo counter + progress bars ────────────────────────────── */}
      <div className="absolute top-7.5 right-4 z-10 space-y-3">
        {/* Photo number */}
        <AnimatePresence mode="wait">
          <motion.p
            key={photoIdx}
            initial={MS_HIDDEN_Y8}
            animate={MS_VISIBLE}
            exit={{ opacity: 0, y: -6 }}
            transition={MS_T28}
            className="text-xs font-extrabold tracking-[0.25em] uppercase text-foreground/40 font-sans select-none"
          >
            {String(photoIdx + 1).padStart(2, "0")}&nbsp;/&nbsp;{String(photos.length).padStart(2, "0")}
          </motion.p>
        </AnimatePresence>

        {/* Progress bars — one per photo */}
        <div className="flex items-end gap-1.5">
          {photos.map((_: any, i: number) => {
            const isPast = i < photoIdx;
            const isCurrent = i === photoIdx;
            return (
              <div
                key={i}
                className={`relative h-[3px] rounded-full overflow-hidden transition-all duration-300 ${isCurrent ? "w-9" : "w-2"} ${isPast ? "bg-foreground/55" : "bg-foreground/15"}`}
              >
                {isCurrent && (
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-foreground rounded-full"
                    initial={MS_WIDTH_0}
                    animate={{ width: `${photoProgress * 100}%` }}
                    transition={MS_T08_LIN}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
