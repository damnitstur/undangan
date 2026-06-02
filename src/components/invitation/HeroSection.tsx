/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Bell, Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import LiquidGlass from "liquid-glass-react";
import { saveSubscription } from "@/lib/actions/push";
import { motion, useInView, type Variants } from "motion/react";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, audioBeatsDiff, parseBarBeat } from "@/lib/beat-utils";
import type { RefObject } from "react";

interface HeroSectionProps {
  guest?: any;
  settings: any;
  invitation?: any;
  timeLeft?: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  /** Sub-beat precision anchor from useAudioBeatDetector. Optional — falls back to integer beatCount. */
  audioTimeRef?: RefObject<number>;
  /** Audio anchor set before scroll starts — enables accurate beatsDiff from section entry. */
  sectionSnapAudioTimeRef?: RefObject<number>;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Factory functions — defined outside component for clarity but called inside
// so they pick up live cfg values (cfg comes from static JSON, never changes at runtime)
function makeContainerVariants(stagger: number, delay: number): Variants {
  return {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };
}

function makeItemVariants(stiffness: number, damping: number): Variants {
  return {
    hidden: { opacity: 0, y: 35 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness, damping },
    },
  };
}

interface RollingTimeProps {
  time: string;
  trigger: any;
}

function useTypewriter(text: string, speed = 75, startDelay = 0, trigger = false, resetSignal = 0) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone]           = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    if (!trigger) return;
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
  }, [trigger, resetSignal]); // resetSignal forces restart on tab change

  return { displayed, done };
}

function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

function RollingTime({ time, trigger }: RollingTimeProps) {
  const [display, setDisplay] = useState(time);

  useEffect(() => {
    let ticks = 0;
    const maxTicks = 12; // ~800ms total — settles by beat 2 (6:04:00)
    let timeoutId: NodeJS.Timeout;

    const tick = () => {
      ticks++;
      if (ticks >= maxTicks) {
        setDisplay(time);
      } else {
        // Progressive quadratic deceleration: fast shuffle → slow settle
        const progress = ticks / maxTicks;
        const delay = 20 + Math.pow(progress, 2.5) * 160;

        const randHour = String(Math.floor(Math.random() * 6) + 8).padStart(2, "0");
        const randMin = String(Math.floor(Math.random() * 6) * 10).padStart(2, "0");
        setDisplay(`${randHour}:${randMin}`);

        timeoutId = setTimeout(tick, delay);
      }
    };

    timeoutId = setTimeout(tick, 20);
    return () => clearTimeout(timeoutId);
  }, [time, trigger]);

  return <>{display}</>;
}

export const HeroSection = React.memo(function HeroSection({
  guest,
  settings,
  onRegisterPause,
  onSectionComplete,
  isPlaying = false,
  isAutoScrolling = false,
  beatCount = 0,
  detectedBpm = 103.334,
  audioTimeRef,
  sectionSnapAudioTimeRef,
}: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState(0); // 0: Akad, 1: Resepsi
  const [pendingTab, setPendingTab] = useState<number | null>(null);
  const pendingTabTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Beat-synced tab switch:
  // 1. Poll every 100ms until the slot machine animation finishes (isAnimatingRef = false).
  // 2. Then wait 1 bar (4 beats) before switching — so the transition lands on a downbeat.
  // 3. If music is off, switch immediately after animation ends (no extra bar wait).
  const handleTabClick = (tabIndex: number) => {
    if (activeTab === tabIndex) return;

    setPendingTab(tabIndex);
    if (pendingTabTimerRef.current) clearTimeout(pendingTabTimerRef.current);

    const barMs = isPlaying ? 4 * (60 / detectedBpm) * 1000 : 0;

    const scheduleSwitch = () => {
      if (isAnimatingRef.current) {
        // Spin still running — check again in 100ms (no React state touch, just a ref read)
        pendingTabTimerRef.current = setTimeout(scheduleSwitch, 100);
      } else {
        // Animation done — wait 1 bar then switch
        pendingTabTimerRef.current = setTimeout(() => {
          setActiveTab(tabIndex);
          setPendingTab(null);
        }, barMs);
      }
    };

    scheduleSwitch();
  };

  // Semua 3 toggle card selalu aktif — visual indicator saja, tidak interaktif.
  // Push notification subscription di-trigger via handleRememberMe (tombol REMEMBER ME).
  const alarm1Active = true;
  const alarm2Active = true;
  const calendarActive = true;
  const [showHighlight, setShowHighlight] = useState(true);

  // ── Auto-sequence state (HeroIntroSection pattern) ───────────────────────────────
  type SeqPhase = "idle" | "akad-spinning" | "waiting-switch" | "resepsi-spinning" | "done";
  const [seqPhase, setSeqPhase] = useState<SeqPhase>("idle");
  const seqBeatStartRef = React.useRef(0);
  // beatCountRef: holds latest beatCount without adding to effect deps
  const beatCountRef = React.useRef(beatCount);
  useEffect(() => { beatCountRef.current = beatCount; }, [beatCount]);

  // Local beat fallback — used when !isPlaying so the sequence still advances
  const [localBeat, setLocalBeat] = useState(0);
  useEffect(() => {
    if (isPlaying || seqPhase === "idle" || seqPhase === "done") {
      setLocalBeat(0);
      return;
    }
    const beatMs = 60000 / detectedBpm;
    const t = setInterval(() => setLocalBeat(b => b + 1), beatMs);
    return () => clearInterval(t);
  }, [isPlaying, seqPhase, detectedBpm]);

  const effectiveBeat = isPlaying ? beatCount : localBeat;

  // sectionEntryAudioTimeRef: captures audio.currentTime when section first enters view.
  // Used as the origin for audioBeatsDiff — more stable than integer beatCount anchor
  // because it's absolute against the audio file, immune to BPM detection drift.
  const sectionEntryAudioTimeRef = React.useRef<number | null>(null);

  const triggerPushSubscription = async (onSuccess: () => void, onError: () => void) => {
    if (!("serviceWorker" in navigator && "PushManager" in window)) {
      toast.error("Perangkat/browser Anda tidak mendukung Notifikasi Push.");
      onError();
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        toast.error("Izin notifikasi ditolak oleh pengguna.");
        onError();
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicVapidKey) {
        throw new Error("Kunci publik VAPID tidak ditemukan.");
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      });

      const userAgent = navigator.userAgent;
      const res = await saveSubscription(
        JSON.parse(JSON.stringify(subscription)),
        "GUEST",
        guest?.id,
        userAgent
      );

      if (res.success) {
        toast.success("Pengingat diaktifkan!");
        onSuccess();
      } else {
        throw new Error(res.error || "Gagal menyimpan subscription.");
      }
    } catch (error: any) {
      console.error("Gagal mengaktifkan push:", error);
      toast.error(error.message || "Gagal mengaktifkan pengingat notifikasi.");
      onError();
    }
  };


  const sectionRef = React.useRef<HTMLElement>(null);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = React.useRef<number | null>(null);
  const isAnimatingRef = React.useRef<boolean>(false);

  // Track if section and day wheel are in viewport
  const isSectionInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });
  const isWheelInView = useInView(scrollContainerRef, { once: false, amount: 0.25 });

  const buttonRef = React.useRef<HTMLDivElement>(null);
  const isButtonInView = useInView(buttonRef, { once: false, margin: "-20% 0px -20% 0px" });

  const cfg = animConfig.sections.hero as any;
  const containerVariants = makeContainerVariants(cfg.container.stagger, cfg.container.delay);
  const itemVariants = makeItemVariants(cfg.spring.stiffness, cfg.spring.damping);
  const TS = animConfig.audio.timeSignature[0] as number; // beats per bar (4 for 4/4)
  // BB: converts "BAR:BEAT" string to absolute beat count from section entry.
  const BB = (val: string | number) => parseBarBeat(val, TS);

  // beatsDiff: float beats elapsed since section entered view.
  // Source: audioBeatsDiff (from audio.currentTime) when playing, integer localBeat as fallback.
  const beatsDiff =
    isPlaying && audioTimeRef && sectionEntryAudioTimeRef.current !== null
      ? audioBeatsDiff(audioTimeRef, sectionEntryAudioTimeRef.current, detectedBpm)
      : localBeat;
  const cardVisible = (show: string | number) => isSectionInView && beatsDiff >= BB(show);

  // tabKey: selects the correct per-tab config block ("akad" | "resepsi").
  const tabKey = activeTab === 0 ? "akad" : "resepsi";

  // Event date calculations — must come BEFORE typewriter hooks that reference eventDateFormatted
  const events = settings.events || [];
  const activeEvent = events[activeTab] || events[0] || {
    title: "Akad Nikah",
    startTime: "08:00",
    endTime: "09:00",
    date: new Date(),
  };
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/fdbf49cbf3214553286e0d106d7740d6.jpg";
  const eventDateObj = new Date(activeEvent.date);
  // Indonesian long date format: "28 April 2026"
  const eventDateFormatted = eventDateObj.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const indonesianDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  // Beat-gated typewriters: trigger when section is in view AND enough beats have elapsed.
  // resetSignal = activeTab ensures typewriter restarts when switching Akad ↔ Resepsi.
  const btnType = useTypewriter(
    "REMEMBER ME",
    parseBeatMs(cfg.button.charSpeed, detectedBpm),
    0,
    isSectionInView && beatsDiff >= BB(cfg.button.show),
  );
  // "The Long Story Short" is rendered word-by-word via beat-gated motion.span (no typewriter needed)
  const dateType = useTypewriter(
    eventDateFormatted,
    parseBeatMs(cfg.date.charSpeed, detectedBpm),
    0,
    isSectionInView && beatsDiff >= BB(cfg.date.show),
    activeTab, // reset typewriter when tab changes
  );

  // allWordsDone: true once the last akad word color-change beat has passed.
  // Color pulses only occur on the akad tab, so we always reference .akad.colorChange.
  const allWordsDone = beatsDiff >= Math.max(
    BB(cfg.cards.longStory.story.akad.colorChange),
    BB(cfg.cards.longStory.short.akad.colorChange),
  );

  useEffect(() => {
    if (isButtonInView && !allWordsDone) {
      onRegisterPause?.("hero-section", true);
    } else {
      onRegisterPause?.("hero-section", false);
    }
    return () => {
      onRegisterPause?.("hero-section", false);
    };
  }, [isButtonInView, allWordsDone, onRegisterPause]);

  // 25 days provides ample scrolling distance for a premium rolling experience
  const dayWheel = Array.from({ length: 25 }, (_, i) => {
    const offset = i - 12;
    const targetDate = new Date(eventDateObj);
    targetDate.setDate(eventDateObj.getDate() + offset);
    return indonesianDays[targetDate.getDay()];
  });

  const scrollToSelected = (behavior: ScrollBehavior = "smooth") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const selectedIdx = Math.floor(dayWheel.length / 2);
    const selectedElement = container.children[selectedIdx] as HTMLElement;
    if (!selectedElement) return;

    const targetScrollTop =
      selectedElement.offsetTop +
      selectedElement.offsetHeight / 2 -
      container.offsetHeight / 2;

    container.scrollTo({ top: targetScrollTop, behavior });
  };

  const handleScroll = () => {
    if (isAnimatingRef.current) return;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => scrollToSelected("smooth"), 600);
  };

  // Custom high-performance programmatic spin and bounce-settle scroll animation
  const spinSlotMachine = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    isAnimatingRef.current = true;
    setShowHighlight(false); // Hide the highlight overlay at the beginning of the spin

    // Temporarily disable scroll snapping to prevent browser interference during animation
    container.classList.remove("snap-y", "snap-mandatory");

    const selectedIdx = Math.floor(dayWheel.length / 2);
    const selectedElement = container.children[selectedIdx] as HTMLElement;
    if (!selectedElement) {
      isAnimatingRef.current = false;
      return;
    }

    const targetScrollTop =
      selectedElement.offsetTop +
      selectedElement.offsetHeight / 2 -
      container.offsetHeight / 2;

    // Fast-reset to the top of the wheel to maximize the rolling path
    const startScrollTop = 0;
    container.scrollTop = startScrollTop;

    const duration = cfg.slot.spinDuration; // ms — from animation-config.json
    let startTime: number | null = null;

    // Cubic-bezier like EaseOutBack easing function to overshoot and bounce settle
    const easeOutBack = (x: number): number => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    };

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = easeOutBack(progress);
      const currentScrollTop = startScrollTop + (targetScrollTop - startScrollTop) * easeProgress;

      container.scrollTop = currentScrollTop;

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        container.scrollTop = targetScrollTop;

        // Re-enable scroll snapping so manual scrolls snap beautifully
        container.classList.add("snap-y", "snap-mandatory");

        // Premium reveal transition for the selection highlight and dark text color
        setShowHighlight(true);

        // Turn off animating state after a small delay to avoid capturing trailing inertia scrolls
        setTimeout(() => {
          isAnimatingRef.current = false;
        }, 50);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  // Spin slot machine when activeTab changes (only while in view)
  useEffect(() => {
    if (!isSectionInView) return;
    const timer = setTimeout(() => {
      spinSlotMachine();
    }, cfg.slot.initialDelay);
    return () => {
      clearTimeout(timer);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [activeTab, isSectionInView]);

  // ── Auto-sequence: beat-counting phases (same pattern as HeroIntroSection) ──────────
  // Phase order: idle → akad-spinning → waiting-switch → resepsi-spinning → done

  // 1. Reset when section leaves view
  const sectionCompletedRef = React.useRef(false);
  useEffect(() => {
    if (isSectionInView) return;
    setSeqPhase("idle");
    setActiveTab(0);
    setLocalBeat(0);
    sectionCompletedRef.current = false;
  }, [isSectionInView]);

  // Section-driven completion: call onSectionComplete when totalBars beats have elapsed.
  useEffect(() => {
    if (!isAutoScrolling || !isSectionInView || sectionCompletedRef.current) return;
    if (beatsDiff >= BB(cfg.totalBars)) {
      sectionCompletedRef.current = true;
      onSectionComplete?.();
    }
  }, [beatsDiff, isAutoScrolling, isSectionInView]);

  // 2. Start sequence when section enters view
  useEffect(() => {
    if (!isSectionInView || seqPhase !== "idle") return;
    // Prefer snap anchor (set BEFORE scroll starts) over live audio time (set AFTER scroll ends).
    // Same pattern as Location/BrideGroom/Moment — ensures beatsDiff accounts for scroll duration.
    const snapTime = sectionSnapAudioTimeRef?.current;
    sectionEntryAudioTimeRef.current =
      (snapTime !== undefined && snapTime >= 0 ? snapTime : audioTimeRef?.current) ?? null;
    seqBeatStartRef.current = effectiveBeat;
    setSeqPhase("akad-spinning");
  }, [isSectionInView, seqPhase]);

  // 3. Advance phases on every beat
  //    spinBeats = beats needed to complete spin (3000ms) + initial delay (350ms)
  useEffect(() => {
    if (seqPhase === "idle" || seqPhase === "done") return;
    const totalMs = cfg.slot.spinDuration + cfg.slot.initialDelay;
    const spinBeats = Math.ceil(totalMs * detectedBpm / 60000); // dynamic per BPM
    const elapsed = effectiveBeat - seqBeatStartRef.current;

    if (seqPhase === "akad-spinning" && elapsed >= spinBeats) {
      seqBeatStartRef.current = effectiveBeat;
      setSeqPhase("waiting-switch");
      return;
    }
    if (seqPhase === "waiting-switch" && elapsed >= cfg.slot.switchWaitBeats) {
      setActiveTab(1);
      seqBeatStartRef.current = effectiveBeat;
      setSeqPhase("resepsi-spinning");
      return;
    }
    if (seqPhase === "resepsi-spinning" && elapsed >= spinBeats) {
      setSeqPhase("done");
    }
  }, [effectiveBeat, seqPhase, detectedBpm]);

  useEffect(() => {
    const handleResize = () => scrollToSelected("instant" as ScrollBehavior);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Sama seperti flow RSVP: minta izin notifikasi → daftar SW → subscribe push.
  const handleRememberMe = () => {
    triggerPushSubscription(
      () => { },  // success toast sudah ditampilkan di dalam triggerPushSubscription
      () => { }   // error toast sudah ditampilkan di dalam triggerPushSubscription
    );
  };

  return (
    <section
      id="event"
      ref={sectionRef}
      className="min-h-svh relative flex flex-col py-2.5 gap-4 items-center text-center px-4 text-foreground overflow-hidden snap-start snap-always"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          sizes="100vw"
          className="object-cover grayscale"
        />
        {/* Viewport-driven background overlay transition */}
        <motion.div
          initial={{ backgroundColor: "rgba(0, 0, 0, 1.0)" }}
          animate={{
            backgroundColor: isSectionInView ? "rgba(0, 0, 0, 0.55)" : "rgba(0, 0, 0, 1.0)"
          }}
          transition={{ duration: parseBeatMs(cfg.overlay.duration, detectedBpm) / 1000, ease: "easeInOut" }}
          className="absolute inset-0"
        />
      </div>
      <div />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isSectionInView ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="w-full flex flex-col items-center gap-4 relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={cardVisible(cfg.cards.tabs[tabKey].show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
          transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
          className="inline-flex items-center bg-white/15 backdrop-blur-sm rounded-full p-1"
        >
          <button
            onClick={() => handleTabClick(0)}
            className={cn(
              "px-6 py-2 text-xs font-semibold rounded-full transition-all duration-300 cursor-pointer relative",
              activeTab === 0
                ? "bg-primary text-foreground font-bold"
                : pendingTab === 0
                  ? "bg-primary/40 text-foreground/80 font-bold animate-pulse"
                  : "text-foreground/60 hover:text-foreground"
            )}
          >
            <span>Akad</span>
          </button>
          <button
            onClick={() => handleTabClick(1)}
            className={cn(
              "px-6 py-2 text-xs font-semibold rounded-full transition-all duration-300 cursor-pointer relative",
              activeTab === 1
                ? "bg-secondary text-secondary-foreground font-bold"
                : pendingTab === 1
                  ? "bg-secondary/40 text-secondary-foreground/80 font-bold animate-pulse"
                  : "text-foreground/60 hover:text-foreground"
            )}
          >
            <span>Resepsi</span>
          </button>
        </motion.div>

        {/* Cards grid */}
        <div className="w-full text-left max-w-md space-y-4">
          <motion.h3
            initial={{ opacity: 0, y: 35 }}
            animate={cardVisible(cfg.cards.date[tabKey].show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
            transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
            className="text-xl uppercase font-extrabold tracking-widest text-foreground block"
          >
            {dateType.displayed}
            {!dateType.done && (
              <span className="inline-block w-[2px] h-[1em] bg-foreground align-middle ml-0.5 animate-pulse" />
            )}
          </motion.h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              <motion.div
                initial={{ opacity: 0, y: 35 }}
                animate={
                  cardVisible(cfg.cards.startTime[tabKey].show)
                    ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }
                }
                transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
                className="relative w-full h-[130px]"
              >
                <div className="w-full h-full">
                  <LiquidGlass
                    cornerRadius={24}
                    padding="0"
                    mode="standard"
                    elasticity={0}
                    style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                    className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer bg-white/10 rounded-[24px]"
                  >
                    <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                      <div className="flex justify-end w-full">
                        <button
                          type="button"
                          aria-label="Pengingat Akad aktif"
                          className={cn(
                            "w-8 h-4.5 rounded-full p-0.5 pointer-events-none flex items-center shadow-inner",
                            alarm1Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                          )}
                        >
                          <span
                            className={cn(
                              "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                              alarm1Active
                                ? "bg-background translate-x-3.5 scale-100"
                                : "bg-foreground translate-x-0 scale-90"
                            )}
                          />
                        </button>
                      </div>
                      <div className="mt-1 text-left space-y-1">
                        <span className="text-2xl font-bold font-sans tracking-tight text-foreground block">
                          <RollingTime time={activeEvent.startTime || "08:00"} trigger={activeTab + "-" + isSectionInView} />
                        </span>
                        <span className="text-xs text-foreground/60 font-semibold tracking-wide block">
                          {activeTab === 0 ? "Akad" : "Resepsi"}
                        </span>
                      </div>
                    </div>
                  </LiquidGlass>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 35 }}
                animate={
                  cardVisible(cfg.cards.endTime[tabKey].show)
                    ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }
                }
                transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
                className="relative w-full h-[130px]"
              >
                <div className="w-full h-full">
                  <LiquidGlass
                    cornerRadius={24}
                    padding="0"
                    mode="standard"
                    elasticity={0}
                    style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                    className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer bg-white/10 rounded-[24px]"
                  >
                    <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                      <div className="flex justify-end w-full">
                        <button
                          type="button"
                          aria-label="Pengingat Resepsi aktif"
                          className={cn(
                            "w-8 h-4.5 rounded-full p-0.5 pointer-events-none flex items-center shadow-inner",
                            alarm2Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                          )}
                        >
                          <span
                            className={cn(
                              "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                              alarm2Active
                                ? "bg-background translate-x-3.5 scale-100"
                                : "bg-foreground translate-x-0 scale-90"
                            )}
                          />
                        </button>
                      </div>
                      <div className="mt-1 text-left space-y-1">
                        <span className="text-2xl font-bold font-sans tracking-tight text-foreground block">
                          <RollingTime time={activeEvent.endTime || "09:00"} trigger={activeTab + "-" + isSectionInView} />
                        </span>
                        <span className="text-xs text-foreground/60 font-semibold tracking-wide block">
                          {activeTab === 0 ? "Akad" : "Resepsi"}
                        </span>
                      </div>
                    </div>
                  </LiquidGlass>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 35 }}
              animate={
                cardVisible(cfg.cards.dayWheel[tabKey].show)
                  ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }
              }
              transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
              className="relative w-full h-[274px]"
            >
              <div className="w-full h-full">
                <LiquidGlass
                  cornerRadius={24}
                  padding="0"
                  mode="standard"
                  elasticity={0}
                  style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                  className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none bg-white/10 rounded-[24px]"
                >
                  <div className="w-full h-full flex flex-col justify-between text-foreground p-4">
                    <div className="flex justify-between items-start">
                      <Calendar className="h-4.5 w-4.5 text-foreground/80" />
                      <button
                        type="button"
                        aria-label="Pengingat Kalender aktif"
                        className={cn(
                          "w-8 h-4.5 rounded-full p-0.5 pointer-events-none flex items-center shadow-inner",
                          calendarActive ? "bg-primary-foreground" : "bg-primary-foreground/20"
                        )}
                      >
                        <span
                          className={cn(
                            "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                            calendarActive
                              ? "bg-background translate-x-3.5 scale-100"
                              : "bg-foreground translate-x-0 scale-90"
                          )}
                        />
                      </button>
                    </div>

                    <div className="relative flex-1 overflow-hidden w-full mt-2">
                      {/* Fixed Active Selector Overlay background behind the text */}
                      <div
                        className={cn(
                          "absolute inset-x-1 top-1/2 -translate-y-1/2 h-[36px] rounded-xl shadow-md pointer-events-none z-0 transition-all duration-300 ease-out",
                          activeTab === 0 ? "bg-primary" : "bg-secondary",
                          showHighlight ? "opacity-100 scale-100" : "opacity-0 scale-95"
                        )}
                      />

                      {/* Fixed Active Selector Check Icon in front of the text */}
                      <div
                        className={cn(
                          "absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none z-20 transition-all duration-300 ease-out flex items-center justify-center h-[36px]",
                          showHighlight ? "opacity-100 scale-100" : "opacity-0 scale-95"
                        )}
                      >
                        <Check className="h-4 w-4 text-foreground stroke-[3]" />
                      </div>

                      <div
                        ref={scrollContainerRef}
                        className="h-[160px] overflow-hidden flex flex-col space-y-2 text-xl font-semibold select-none relative z-10 pointer-events-none"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                      >
                        {dayWheel.map((day, idx) => {
                          const selectedIdx = Math.floor(dayWheel.length / 2);
                          const isSelected = idx === selectedIdx && showHighlight;
                          if (isSelected) {
                            return (
                              <div
                                key={idx}
                                className="text-foreground flex items-center justify-start px-3 h-[36px] font-bold snap-center shrink-0 mx-1 transition-all duration-300"
                              >
                                <span>{day}</span>
                              </div>
                            );
                          }
                          return (
                            <div
                              key={idx}
                              className="px-3 snap-center shrink-0 flex items-center justify-start text-foreground/40 h-[36px] transition-all duration-300"
                            >
                              <span>{day}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </LiquidGlass>
              </div>
            </motion.div>
          </div>
        </div>

        <motion.div
          ref={buttonRef}
          initial={{ opacity: 0, y: 35 }}
          animate={cardVisible(cfg.cards.button[tabKey].show) ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
          transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
          className="w-full flex justify-center"
        >
          <div>
            <Button
              onClick={handleRememberMe}
              className="relative overflow-hidden bg-primary hover:bg-primary/95 text-foreground font-bold py-3.5 px-8 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-97 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider cursor-pointer h-auto"
            >
              <motion.span
                initial={{ opacity: 0, scale: 0, rotate: -45 }}
                animate={cardVisible(cfg.cards.button[tabKey].show) ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0, rotate: -45 }}
                transition={{ type: "spring", stiffness: cfg.bell.stiffness, damping: cfg.bell.damping }}
                className="inline-flex"
              >
                <Bell className="h-4 w-4" />
              </motion.span>
              <span>
                {btnType.displayed}
                {isButtonInView && !btnType.done && <Cursor />}
              </span>
            </Button>
          </div>
        </motion.div>

        {/* "The Long Story Short" / "We Chose Each Other" — dual-phase word reveal.
             Phase 1 (akad):   beatsDiff 0–14 → shows akad words with red color pulse.
             Phase 2 (resepsi): beatsDiff >= resepsiOffset → shows resepsi words, no color change. */}
        <div className="w-full text-left max-w-md pt-4">
          {(["the", "long"] as const).map((key) => {
            const w = cfg.cards.longStory[key];
            const tabData = w[tabKey];
            const isVisible = cardVisible(tabData.show);
            const isRed = activeTab === 0 && isVisible
              && beatsDiff >= BB(tabData.colorChange)
              && beatsDiff < BB(tabData.colorRevert);
            return (
              <motion.span
                key={`${key}-${tabKey}`}
                initial={{ opacity: 0, y: 35, color: "#ffffff" }}
                animate={isVisible
                  ? { opacity: 1, y: 0, color: isRed ? "#ef4444" : "#ffffff" }
                  : { opacity: 0, y: 35, color: "#ffffff" }
                }
                transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
                className="text-6xl font-bold tracking-tighter leading-none inline-block mr-4"
              >
                {tabData.text}
              </motion.span>
            );
          })}
          <br />
          {(["story", "short"] as const).map((key) => {
            const w = cfg.cards.longStory[key];
            const tabData = w[tabKey];
            const isVisible = cardVisible(tabData.show);
            const isRed = activeTab === 0 && isVisible
              && beatsDiff >= BB(tabData.colorChange)
              && beatsDiff < BB(tabData.colorRevert);
            return (
              <motion.span
                key={`${key}-${tabKey}`}
                initial={{ opacity: 0, y: 35, color: "#ffffff" }}
                animate={isVisible
                  ? { opacity: 1, y: 0, color: isRed ? "#ef4444" : "#ffffff" }
                  : { opacity: 0, y: 35, color: "#ffffff" }
                }
                transition={{ type: "spring", stiffness: cfg.spring.stiffness, damping: cfg.spring.damping }}
                className="text-6xl font-bold tracking-tighter leading-none inline-block mr-4"
              >
                {tabData.text}
              </motion.span>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
});
