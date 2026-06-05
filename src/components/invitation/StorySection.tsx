/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/refs */
"use client";

import React, { useState, useEffect, useRef, RefObject } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { motion, useInView } from "motion/react";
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
}

// Module-level constants — stable references, tidak dibuat ulang tiap render
const SS_SUB_I_DISABLED = { opacity: 1, y: 0 } as const;
const SS_SUB_I_ENABLED = { opacity: 0, y: -10 } as const;
const SS_SUB_A_INVIEW = { opacity: 1, y: 0 } as const;
const SS_SUB_A_OUTVIEW = { opacity: 0, y: -10 } as const;
const SS_SUB_T_DISABLED = { duration: 0 } as const;
const SS_SUB_T_ENABLED = { duration: 0.5, ease: "easeOut" } as const;

const SS_IMG_I_DISABLED = { opacity: 1, scale: 1 } as const;
const SS_IMG_I_ENABLED = { opacity: 0, scale: 0.95 } as const;
const SS_IMG_A_VISIBLE = { opacity: 1, scale: 1 } as const;
const SS_IMG_A_HIDDEN = { opacity: 0, scale: 0.95 } as const;
const SS_IMG_T = { type: "spring", stiffness: 70, damping: 18 } as const;

const SS_CARD_I_DISABLED = { opacity: 1, y: 0 } as const;
const SS_CARD_I_ENABLED = { opacity: 0, y: 30 } as const;
const SS_CARD_A_VISIBLE = { opacity: 1, y: 0 } as const;
const SS_CARD_A_HIDDEN = { opacity: 0, y: 30 } as const;
const SS_CARD_T = { type: "spring", stiffness: 60, damping: 15 } as const;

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
}: StoryItemProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { once: false, amount: 0.3 });

  const TS = animConfig.audio.timeSignature[0] as number;
  const BB = (val: string | number) => parseBarBeat(val, TS);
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
      className="min-h-svh relative flex flex-col py-12 px-5 gap-6 max-w-md snap-start snap-always overflow-hidden w-full text-white"
    >
      {/* Background Image with premium dark glass overlay */}
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={story.title || "Story Background"}
            fill
            sizes="100vw"
            className="object-cover scale-105 blur-[3px]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-primary/30 to-card" />
        )}
        <div className="absolute inset-0 bg-card/75 z-0" />
      </div>

      <div className="w-full max-w-md mx-auto flex flex-col gap-2 py-2 z-10">
        {/* Sub-Header */}
        <motion.div
          className="flex items-center gap-2.5 text-foreground"
          initial={animationsDisabled ? SS_SUB_I_DISABLED : SS_SUB_I_ENABLED}
          animate={isSectionInView ? SS_SUB_A_INVIEW : SS_SUB_A_OUTVIEW}
          transition={animationsDisabled ? SS_SUB_T_DISABLED : SS_SUB_T_ENABLED}
        >
          <Heart className="h-5 w-5 text-primary stroke-[2] shrink-0" />
          <h3 className="text-xs font-bold tracking-widest font-sans uppercase opacity-85">
            {index === 0 ? "Our Story" : `Our Story · ${index + 1}/${totalStories}`}
          </h3>
        </motion.div>

        {/* Story Photo */}
        {imageUrl && (
          <motion.div
            initial={animationsDisabled ? SS_IMG_I_DISABLED : SS_IMG_I_ENABLED}
            animate={cardVisible(2) ? SS_IMG_A_VISIBLE : SS_IMG_A_HIDDEN}
            transition={SS_IMG_T}
            className="relative w-full aspect-[1.33] rounded-3xl overflow-hidden shadow-2xl border border-white/10 my-auto"
          >
            <Image
              src={imageUrl}
              alt={story.title}
              fill
              sizes="(max-width: 480px) 100vw, 480px"
              className="object-cover"
            />
          </motion.div>
        )}

        {/* Description Card */}
        <motion.div
          initial={animationsDisabled ? SS_CARD_I_DISABLED : SS_CARD_I_ENABLED}
          animate={cardVisible(4) ? SS_CARD_A_VISIBLE : SS_CARD_A_HIDDEN}
          transition={SS_CARD_T}
          className="w-full bg-black/40 backdrop-blur-md rounded-[28px] p-5 border border-white/15 shadow-xl space-y-2 mt-auto"
        >
          {story.date && (
            <span className="text-[10px] font-bold tracking-widest uppercase text-primary mb-1 block">
              {fmtDate(story.date)}
            </span>
          )}
          <h4 className="text-lg font-bold leading-tight tracking-tight text-white">
            {story.title}
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-white/80 font-normal">
            {story.description}
          </p>
        </motion.div>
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
        />
      ))}
    </>
  );
});
