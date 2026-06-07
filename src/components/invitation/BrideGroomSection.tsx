/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef, RefObject } from "react";
import { Heart } from "lucide-react";
import Image from "next/image";
import { motion, useInView, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const BG_cfg = (animConfig.sections as any).brideGroom;
const BG_SPRING = { type: "spring" as const, stiffness: 70, damping: 18 };
const BG_SPRING_SOFT = { type: "spring" as const, stiffness: 60, damping: 14 };
const BG_T0 = { duration: 0 } as const;
const BG_T05 = { duration: 0.05, ease: "easeInOut" } as const;
const BG_T50 = { duration: 0.5, ease: "easeOut" } as const;
const BG_T58 = { duration: 0.58 } as const;
const BG_OPACITY_0 = { opacity: 0 } as const;
const BG_OPACITY_1 = { opacity: 1 } as const;
const BG_HIDDEN_Y18 = { opacity: 0, y: 18 } as const;
const BG_HIDDEN_Y16 = { opacity: 0, y: 16 } as const;
const BG_HIDDEN_Y36 = { opacity: 0, y: 36 } as const;
const BG_VISIBLE = { opacity: 1, y: 0 } as const;
const BG_HIDDEN_L50 = { opacity: 0, x: -50 } as const;
const BG_HIDDEN_R50 = { opacity: 0, x: 50 } as const;
const BG_VISIBLE_X = { opacity: 1, x: 0 } as const;
const BG_VISIBLE_D16 = { opacity: 1, y: 16 } as const;
const BG_VISIBLE_D36 = { opacity: 1, y: 36 } as const;

interface BrideGroomSectionProps {
  settings: any;
  invitation: any;
  bgOverride?: string;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  detectedBpm?: number;
  audioTimeRef?: RefObject<number>;
  /** Anchor captured at scroll-start — eliminates scroll-animation delay. */
  sectionSnapAudioTimeRef?: RefObject<number>;
  animationsDisabled?: boolean;
}

function useTypewriter(
  text: string,
  speed = 65,
  startDelay = 0,
  trigger = false,
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const latchedRef = useRef(false);

  useEffect(() => {
    if (!trigger) {
      if (!latchedRef.current) { setDisplayed(""); setDone(false); }
      return;
    }
    latchedRef.current = true;
    if (done) return;
    let i = displayed.length;
    if (i >= text.length) { setDone(true); return; }
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(interval); setDone(true); }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [trigger]);

  return { displayed, done };
}

function Cursor() {
  return <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />;
}

export const BrideGroomSection = React.memo(function BrideGroomSection({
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
  bgOverride,
}: BrideGroomSectionProps) {

  const bgImage =
    bgOverride ||
    settings.galleries?.[1]?.imageUrl ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { once: false, amount: 0.15 });

  const cfg = animConfig.sections.brideGroom as any;
  const spb = 60 / detectedBpm;
  const TS = animConfig.audio.timeSignature[0] as number;
  const BB = (val: string | number) => parseBarBeat(val, TS);

  // ── Master clock (same pattern as LocationSection) ──────────────────────
  const sectionEntryAudioTimeRef = useRef<number | null>(null);
  const [localBeat, setLocalBeat] = useState(0);
  const localBeatRef = useRef(0);
  const localTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isSectionInView) {
      if (sectionEntryAudioTimeRef.current === null) {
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

  const vis = (show: string | number) =>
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

  // ── Typewriters ─────────────────────────────────────────────────────────
  const charSpeed = parseBeatMs(cfg.elements.header.charSpeed, detectedBpm);

  const groomNameType = useTypewriter(
    settings.groom?.name || "Nama Mempelai Pria",
    charSpeed, 0, vis(cfg.elements.groom.show),
  );
  const groomParentsType = useTypewriter(
    [settings.groom?.fatherName, settings.groom?.motherName].filter(Boolean).join(" & ") || "",
    charSpeed, 0, groomNameType.done,
  );
  const brideNameType = useTypewriter(
    settings.bride?.name || "Nama Mempelai Wanita",
    charSpeed, 0, vis(cfg.elements.bride.show),
  );
  const brideParentsType = useTypewriter(
    [settings.bride?.fatherName, settings.bride?.motherName].filter(Boolean).join(" & ") || "",
    charSpeed, 0, brideNameType.done,
  );

  const springCfg = BG_SPRING; // alias untuk backward compat

  // Static text fallbacks when animations are disabled
  const groomName = settings.groom?.name || "Nama Mempelai Pria";
  const groomParents = [settings.groom?.fatherName, settings.groom?.motherName].filter(Boolean).join(" & ") || "";
  const brideName = settings.bride?.name || "Nama Mempelai Wanita";
  const brideParents = [settings.bride?.fatherName, settings.bride?.motherName].filter(Boolean).join(" & ") || "";
  const groomNameDisplayed = animationsDisabled ? groomName : groomNameType.displayed;
  const groomParentsDisplayed = animationsDisabled ? groomParents : groomParentsType.displayed;
  const brideNameDisplayed = animationsDisabled ? brideName : brideNameType.displayed;
  const brideParentsDisplayed = animationsDisabled ? brideParents : brideParentsType.displayed;

  // ── Lyrics overlay (auto-scroll only) ───────────────────────────────────
  type LyricLine = { text: string; show: string; hide: string };
  const lyricsArr = (cfg as any).lyrics as LyricLine[] | undefined;
  const activeLyric = isAutoScrolling && isSectionInView && (lyricsArr?.length ?? 0) > 0
    ? (lyricsArr!.find(l => beatsDiff >= BB(l.show) && beatsDiff < BB(l.hide)) ?? null)
    : null;

  return (
    <section ref={sectionRef} id="mempelai"
      className="h-full min-h-svh relative flex flex-col justify-between py-4 px-6 overflow-hidden snap-start snap-always w-full">
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image src={bgImage} alt="Wedding Backdrop" fill priority sizes="100vw" className="object-cover grayscale" />
        <div className="absolute inset-0 bg-card/75 z-0" />
      </div>

      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full px-6 text-center">
        <AnimatePresence mode="wait">
          {activeLyric && (
            <motion.p
              key={activeLyric.text}
              initial={BG_HIDDEN_Y18}
              animate={BG_VISIBLE}
              exit={BG_OPACITY_0}
              transition={BG_T05}
              className="text-2xl text-center leading-none tracking-tight bg-background dark:bg-transparent inline-block font-bold  text-foreground dark:text-white text-shadow-[0_0.5px_0_var(--primary)]"
            >
              {activeLyric.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col gap-5 z-10">

        {/* ── 1. Section header ──────────────────────────────────────────── */}
        <motion.div
          className="flex items-center gap-2 mt-2 text-foreground"
          initial={animationsDisabled ? BG_VISIBLE : BG_HIDDEN_Y16}
          animate={(animationsDisabled || isSectionInView) ? BG_VISIBLE : BG_HIDDEN_Y16}
          transition={animationsDisabled ? BG_T0 : BG_T50}
        >
          <Heart className="h-5 w-5 fill-green-600" />
          <span className="text-sm font-bold tracking-wide font-sans uppercase">
            Bride &amp; Groom
          </span>
        </motion.div>

        {/* ── 2. Profile cards: groom from left, bride from right ────────── */}
        <div className="grid grid-cols-2 pt-6 w-full">

          {/* Groom — slides from LEFT */}
          <motion.div
            className="flex flex-col gap-2"
            initial={animationsDisabled ? BG_VISIBLE_X : BG_HIDDEN_L50}
            animate={vis(cfg.elements.groom.show) ? BG_VISIBLE_X : BG_HIDDEN_L50}
            transition={animationsDisabled ? BG_T0 : BG_SPRING}
          >
            {/* Photo */}
            <div className="relative w-full aspect-[0.75] rounded-l-3xl overflow-hidden">
              <Image
                src={settings.groom?.photoUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500"}
                alt="Groom"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            {/* Info */}
            <div className="space-y-0.5 text-left">
              <h4 className="text-lg font-bold leading-tight">
                {groomNameDisplayed}
                {!animationsDisabled && vis(cfg.elements.groom.show) && !groomNameType.done && <Cursor />}
              </h4>
              <p className="text-xs tracking-wider">
                {invitation?.mempelai?.groomParentLabel || "putra dari"}
              </p>
              {(settings.groom?.fatherName || settings.groom?.motherName) && (
                <p className="text-sm font-serif text-muted-foreground leading-none min-h-[1rem]">
                  {groomParentsDisplayed}
                  {!animationsDisabled && groomNameType.done && !groomParentsType.done && <Cursor />}
                </p>
              )}
            </div>
          </motion.div>

          {/* Bride — slides from RIGHT */}
          <motion.div
            className="flex flex-col gap-2"
            initial={animationsDisabled ? BG_VISIBLE_X : BG_HIDDEN_R50}
            animate={vis(cfg.elements.bride.show) ? BG_VISIBLE_X : BG_HIDDEN_R50}
            transition={animationsDisabled ? BG_T0 : BG_SPRING}
          >
            {/* Photo */}
            <div className="relative w-full aspect-[0.75] rounded-r-3xl  overflow-hidden">
              <Image
                src={settings.bride?.photoUrl || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500"}
                alt="Bride"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            {/* Info */}
            <div className="space-y-0.5 text-left pl-2">
              <h4 className="text-lg font-bold leading-tight min-h-[1.25rem]">
                {brideNameDisplayed}
                {!animationsDisabled && vis(cfg.elements.bride.show) && !brideNameType.done && <Cursor />}
              </h4>
              <p className="text-xs tracking-wider">
                {invitation?.mempelai?.brideParentLabel || "putri dari"}
              </p>
              {(settings.bride?.fatherName || settings.bride?.motherName) && (
                <p className="text-sm font-serif leading-none text-muted-foreground min-h-[1rem]">
                  {brideParentsDisplayed}
                  {!animationsDisabled && brideNameType.done && !brideParentsType.done && <Cursor />}
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* ── 3. Divider ─────────────────────────────────────────────────── */}
        <motion.div
          className="flex items-center gap-4 w-full mx-auto"
          initial={BG_OPACITY_0}
          animate={vis(cfg.elements.divider.show) ? BG_OPACITY_1 : BG_OPACITY_0}
          transition={BG_T58}
        >
          <span className="flex-1 border-b border-dotted border-muted-foreground" />
          <span className="uppercase text-muted-foreground tracking-[0.2em] text-[9px] font-bold">
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </span>
          <span className="flex-1 border-b border-dotted border-muted-foreground" />
        </motion.div>

        {/* ── 4. "Two Hearts One Journey" — word-by-word reveal ──────────── */}
        <div className="w-full text-left pt-1 leading-none">
          <div className="flex flex-col gap-0.5">
            {/* Row 1: Two Hearts */}
            <div className="flex items-baseline gap-x-3">
              {cfg.words.slice(0, 2).map((w: any) => {
                const isVisible = vis(w.show);
                const hasColor = animationsDisabled || beatsDiff >= BB(w.colorChange);
                return (
                  <motion.span
                    key={w.key}
                    initial={animationsDisabled ? BG_VISIBLE : BG_HIDDEN_Y36}
                    animate={isVisible ? BG_VISIBLE : BG_HIDDEN_Y36}
                    transition={animationsDisabled ? BG_T0 : BG_SPRING_SOFT}
                    className={cn(
                      "text-4xl font-bold tracking-tighter leading-none inline-block transition-colors duration-700",
                      hasColor
                        ? w.colorTarget === "primary" ? "text-primary" : "text-muted-foreground"
                        : "text-muted-foreground/30"
                    )}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </div>
            {/* Row 2: One Journey */}
            <div className="flex items-baseline gap-x-3">
              {cfg.words.slice(2).map((w: any) => {
                const isVisible = vis(w.show);
                const hasColor = animationsDisabled || beatsDiff >= BB(w.colorChange);
                return (
                  <motion.span
                    key={w.key}
                    initial={animationsDisabled ? BG_VISIBLE : BG_HIDDEN_Y36}
                    animate={isVisible ? BG_VISIBLE : BG_HIDDEN_Y36}
                    transition={animationsDisabled ? BG_T0 : BG_SPRING_SOFT}
                    className={cn(
                      "text-4xl font-bold tracking-tighter leading-none inline-block transition-colors duration-700",
                      hasColor
                        ? w.colorTarget === "primary" ? "text-primary" : "text-muted-foreground"
                        : "text-muted-foreground/30"
                    )}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* ── Cinematic fade-to-black: starts rel beat 20 → completes at 19:01:00 (beat 76) when MomentSection enters ── */}
      <motion.div
        className="absolute inset-0 bg-background z-40 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isAutoScrolling && vis(cfg.elements.fadeOut.show) ? 1 : 0 }}
        transition={{
          duration: parseBeatMs(cfg.elements.fadeOut.duration, detectedBpm) / 1000,
          ease: [0.4, 0, 0.2, 1],
        }}
      />
    </section>
  );
});
