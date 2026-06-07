/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/refs */
"use client";

import React, { useState, useEffect, useRef, useCallback, RefObject } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { motion, useInView, AnimatePresence } from "motion/react";
import animConfig from "@/data/animation-config.json";
import { audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";

function Cursor() {
  return <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />;
}

interface StorySectionProps {
  settings: any;
  invitation: any;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  detectedBpm?: number;
  audioTimeRef?: RefObject<number>;
  sectionSnapAudioTimeRef?: RefObject<number>;
  animationsDisabled?: boolean;
}

interface StoryItemProps {
  story: any;
  index: number;
  totalStories: number;
  galleryImages: string[];
  isPlaying: boolean;
  isAutoScrolling: boolean;
  detectedBpm: number;
  audioTimeRef?: RefObject<number>;
  sectionSnapAudioTimeRef?: RefObject<number>;
  animationsDisabled: boolean;
  onSectionComplete?: () => void;
  onInViewChange?: (index: number, inView: boolean) => void;
}

// Module-level constants — stable references, tidak dibuat ulang tiap render
const SS_SUB_I_DISABLED = { opacity: 1, y: 0 } as const;
const SS_SUB_I_ENABLED = { opacity: 0, y: -10 } as const;
const SS_SUB_A_INVIEW = { opacity: 1, y: 0 } as const;
const SS_SUB_A_OUTVIEW = { opacity: 0, y: -10 } as const;
const SS_SUB_T_DISABLED = { duration: 0 } as const;
const SS_SUB_T_ENABLED = { duration: 0.5, ease: "easeOut" } as const;

const SS_CARD_I_DISABLED = { opacity: 1, y: 0 } as const;
const SS_CARD_I_ENABLED = { opacity: 0, y: 30 } as const;
const SS_CARD_A_VISIBLE = { opacity: 1, y: 0 } as const;
const SS_CARD_A_HIDDEN = { opacity: 0, y: 30 } as const;
const SS_CARD_T = { type: "spring", stiffness: 60, damping: 15 } as const;

const SS_LYRIC_I = { opacity: 0, y: 18 } as const;
const SS_LYRIC_A = { opacity: 1, y: 0 } as const;
const SS_LYRIC_E = { opacity: 0, y: -14 } as const;
const SS_LYRIC_T = { duration: 0.28, ease: "easeInOut" } as const;

const StoryItem = React.memo(function StoryItem({
  story,
  index,
  totalStories,
  galleryImages,
  isPlaying,
  isAutoScrolling,
  detectedBpm,
  audioTimeRef,
  sectionSnapAudioTimeRef,
  animationsDisabled,
  onSectionComplete,
  onInViewChange,
}: StoryItemProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { once: false, amount: 0.3 });

  const spb = 60 / detectedBpm;

  // 1 item duration is 4 bars (16 beats)
  const totalBeats = 16;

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

  // Notify parent of in-view changes (for global lyric beat clock)
  useEffect(() => {
    onInViewChange?.(index, isSectionInView);
  }, [isSectionInView, index]);

  const beatsDiff =
    isPlaying && audioTimeRef && sectionEntryAudioTimeRef.current !== null
      ? audioBeatsDiff(audioTimeRef, sectionEntryAudioTimeRef.current, detectedBpm)
      : localBeat;

  // Trigger completion
  const sectionCompletedRef = useRef(false);
  useEffect(() => {
    if (!isSectionInView) {
      sectionCompletedRef.current = false;
      return;
    }
    if (isAutoScrolling && !sectionCompletedRef.current && beatsDiff >= totalBeats) {
      sectionCompletedRef.current = true;
      onSectionComplete?.();
    }
  }, [beatsDiff, isSectionInView, isAutoScrolling]);

  // Use story.imageUrl or fallback to gallery images
  const imageUrl = story.imageUrl || galleryImages[index % galleryImages.length];

  const fmtDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("id-ID", { year: "numeric", month: "long" });
    } catch {
      return "";
    }
  };

  const cardVisible = (showBeat: number) =>
    isSectionInView && (animationsDisabled || beatsDiff >= showBeat);

  return (
    <section
      ref={sectionRef}
      id={index === 0 ? "story" : `story-${index}`}
      className="h-svh relative flex flex-col px-4 pt-6 max-w-md snap-start snap-always overflow-hidden w-full"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={story.title || "Story Background"}
            fill
            sizes="100vw"
            className="object-cover scale-105 blur-[0.05px]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-primary/30 to-card" />
        )}
        <div className="absolute inset-0 bg-card/75 z-0" />
      </div>
      <div className="w-full max-w-sm mx-auto flex z-10 min-h-svh">
        {/* Left Column: Heart icon and vertical timeline line */}
        <div className="flex flex-col border-y items-center shrink-0 max-w-max">
          <div className="h-5 flex items-center justify-center">
            <motion.div
              initial={animationsDisabled ? SS_SUB_I_DISABLED : SS_SUB_I_ENABLED}
              animate={isSectionInView ? SS_SUB_A_INVIEW : SS_SUB_A_OUTVIEW}
              transition={animationsDisabled ? SS_SUB_T_DISABLED : SS_SUB_T_ENABLED}
              className="flex items-center justify-center"
            >
              <Heart className="h-5 w-5 text-foreground fill-primary shrink-0" />
            </motion.div>
          </div>
          <div className="border w-[2px] flex-1" />
        </div>

        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="h-5 pl-4 flex items-center">
            <motion.div
              initial={animationsDisabled ? SS_SUB_I_DISABLED : SS_SUB_I_ENABLED}
              animate={isSectionInView ? SS_SUB_A_INVIEW : SS_SUB_A_OUTVIEW}
              transition={animationsDisabled ? SS_SUB_T_DISABLED : SS_SUB_T_ENABLED}
            >
              <h3 className="text-xs font-bold tracking-widest font-sans uppercase">
                {index === 0 ? "Our Story" : `Our Story · ${index + 1}/${totalStories}`}
              </h3>
            </motion.div>
          </div>

          <motion.div
            initial={animationsDisabled ? SS_CARD_I_DISABLED : SS_CARD_I_ENABLED}
            animate={cardVisible(2) ? SS_CARD_A_VISIBLE : SS_CARD_A_HIDDEN}
            transition={SS_CARD_T}
            className="relative w-full rounded-2xl h-[70svh] overflow-hidden flex flex-col justify-end mt-auto"
          >
            <div className="p-2.5 space-y-2 text-left w-full">
              {story.date && (
                <span className="text-xs font-bold tracking-widest uppercase text-primary mb-1 block">
                  {fmtDate(story.date)}
                </span>
              )}
              <h4 className="text-lg font-bold leading-tight tracking-tight">
                {story.title}
              </h4>
              <div className="max-h-[120px] max-w-[260px] story-scroll overflow-y-auto pr-1.5 select-text">
                <p className="text-xs sm:text-sm leading-relaxed font-normal whitespace-pre-line">
                  {story.description}
                </p>
              </div>
            </div>
          </motion.div>
          <div className='flex-1' />
        </div>
      </div>
    </section>
  );
});

export const StorySection = React.memo(function StorySection({
  settings,
  invitation,
  onSectionComplete,
  isPlaying = false,
  isAutoScrolling = false,
  detectedBpm = 113.994,
  audioTimeRef,
  sectionSnapAudioTimeRef,
  animationsDisabled = false,
}: StorySectionProps) {
  // Sort stories by order
  const stories: any[] = React.useMemo(() => {
    const raw = settings?.stories ?? [];
    return [...raw].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
  }, [settings?.stories]);

  // Gallery images for fallbacks
  const galleryImages = React.useMemo(() => {
    return settings?.galleries?.map((g: any) => g.imageUrl) || [];
  }, [settings?.galleries]);

  // ── Global lyric beat clock — shared across all story items ──────────────
  const TS = animConfig.audio.timeSignature[0] as number;
  const BB = (val: string | number) => parseBarBeat(val, TS);
  const spb = 60 / detectedBpm;

  const itemsInViewRef = useRef(new Set<number>());
  const [anyItemInView, setAnyItemInView] = useState(false);

  // Anchor set once when the first story item enters — persists across items
  const storyEntryAudioTimeRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);
  const localTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Helper: force-clear the lyric clock (called both from handleItemInView and isAutoScrolling guard)
  const clearLyricClock = useCallback(() => {
    itemsInViewRef.current.clear();
    storyEntryAudioTimeRef.current = null;
    if (localTimerRef.current) {
      clearInterval(localTimerRef.current);
      localTimerRef.current = null;
    }
    localBeatRef.current = 0;
    setLocalBeat(0);
    setAnyItemInView(false);
  }, []);

  // Guard: when auto-scroll stops, immediately clear the lyric clock.
  // This fixes the race where IntersectionObserver hasn't fired yet (stale anyItemInView=true)
  // but isAutoScrolling is false → lyric can't show. Then when auto-scroll restarts 1500ms later,
  // anyItemInView is already false so no stale lyric appears.
  useEffect(() => {
    if (!isAutoScrolling) {
      clearLyricClock();
    }
  }, [isAutoScrolling, clearLyricClock]);

  const handleItemInView = useCallback((index: number, inView: boolean) => {
    if (inView) {
      itemsInViewRef.current.add(index);
      if (storyEntryAudioTimeRef.current === null) {
        // Capture once — when the first story item first becomes visible
        const snapTime = sectionSnapAudioTimeRef?.current;
        storyEntryAudioTimeRef.current =
          (snapTime !== undefined && snapTime >= 0 ? snapTime : audioTimeRef?.current) ?? 0;
      }
    } else {
      itemsInViewRef.current.delete(index);
    }
    const nowInView = itemsInViewRef.current.size > 0;
    setAnyItemInView(nowInView);
    if (!nowInView) {
      // All items left — reset global clock
      storyEntryAudioTimeRef.current = null;
      if (localTimerRef.current) {
        clearInterval(localTimerRef.current);
        localTimerRef.current = null;
      }
      localBeatRef.current = 0;
      setLocalBeat(0);
    }
  }, [audioTimeRef, sectionSnapAudioTimeRef]);

  useEffect(() => {
    if (anyItemInView) {
      if (!localTimerRef.current) {
        localTimerRef.current = setInterval(() => {
          localBeatRef.current++;
          setLocalBeat(localBeatRef.current);
        }, spb * 1000);
      }
    } else {
      if (localTimerRef.current) {
        clearInterval(localTimerRef.current);
        localTimerRef.current = null;
      }
    }
    return () => {
      if (localTimerRef.current) clearInterval(localTimerRef.current);
    };
  }, [anyItemInView, spb]);

  const storyBeatsDiff =
    isPlaying && audioTimeRef && storyEntryAudioTimeRef.current !== null
      ? audioBeatsDiff(audioTimeRef, storyEntryAudioTimeRef.current, detectedBpm)
      : localBeat;

  type LyricLine = { text: string; show: string; hide: string };
  const storyCfg = animConfig.sections.story as any;
  const lyricsArr = storyCfg?.lyrics as LyricLine[] | undefined;
  // Extra guard: storyEntryAudioTimeRef.current !== null (entry time captured) OR localBeat > 0
  // prevents the first lyric (show: "1:1:0" = beat 0) from flashing when the clock is
  // reset to 0 after navigating away but before IntersectionObserver fires its update.
  const hasClockStarted = storyEntryAudioTimeRef.current !== null || localBeat > 0;
  const activeLyric = isAutoScrolling && anyItemInView && hasClockStarted && (lyricsArr?.length ?? 0) > 0
    ? (lyricsArr!.find(l => storyBeatsDiff >= BB(l.show) && storyBeatsDiff < BB(l.hide)) ?? null)
    : null;

  if (stories.length === 0) return null;

  return (
    <>
      {stories.map((story, index) => (
        <StoryItem
          key={story.id}
          story={story}
          index={index}
          totalStories={stories.length}
          galleryImages={galleryImages}
          isPlaying={isPlaying}
          isAutoScrolling={isAutoScrolling}
          detectedBpm={detectedBpm}
          audioTimeRef={audioTimeRef}
          sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
          animationsDisabled={animationsDisabled}
          onSectionComplete={onSectionComplete}
          onInViewChange={handleItemInView}
        />
      ))}

      {/* ── Lyric overlay — fixed, shared across all story items ──────────── */}
      {!animationsDisabled && (
        <div className="fixed top-1/3 left-1/2 -translate-x-1/2 z-[45] pointer-events-none w-full max-w-md px-8 text-center">
          <AnimatePresence mode="wait">
            {activeLyric && (
              <motion.p
                key={activeLyric.text}
                initial={SS_LYRIC_I}
                animate={SS_LYRIC_A}
                exit={SS_LYRIC_E}
                transition={SS_LYRIC_T}
                className="text-foreground text-2xl font-medium capitalize drop-shadow-sm"
              >
                {activeLyric.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
});
