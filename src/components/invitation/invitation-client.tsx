/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/purity, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, @typescript-eslint/no-unused-vars, react-hooks/refs, react-hooks/immutability */
"use client";

import { useEffect, useState, useRef, useCallback, memo } from "react";
import { Settings, HelpCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { trackVisit } from "@/lib/actions/analytics";
import { AnimatePresence } from "motion/react";
import { useTheme } from "next-themes";
import staticText from "@/data/static-content.json";
import animConfig from "@/data/animation-config.json";
import { useAudioBeatDetector } from "@/hooks/useAudioBeatDetector";
import type { MotionMode } from "@/types/motion";
import { WelcomeScreen } from "./WelcomeScreen";
import { Hero } from "./Hero";
import { EventSection } from "./EventSection";
import { BrideGroomSection } from "./BrideGroomSection";
import { MomentSection } from "./MomentSection";
import { StorySection } from "./StorySection";
import { LocationSection } from "./LocationSection";
import { RSVPSection } from "./RSVPSection";
import { AmpauSection } from "./AmpauSection";
import { WishesSection } from "@/components/invitation/WishesSection";
import { InvitationFooter } from "@/components/invitation/InvitationFooter";
import { AutoScrollControls } from "./AutoScrollControls";
import { MusicButton } from "./MusicButton";
import { BottomNav } from "./BottomNav";
import { DebugMetronome } from "./DebugMetronome";
import { toast } from "sonner";
import { parseBarBeat } from "@/lib/beat-utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// Module-level memo wrappers — created once, stable component types.
// Prevents these components from re-rendering on every InvitationClient
// state change (timeLeft every 1s, beatCount, etc.)
const MemoWishesSection = memo(WishesSection);
const MemoInvitationFooter = memo(InvitationFooter);
const MemoAutoScrollControls = memo(AutoScrollControls);
const MemoMusicButton = memo(MusicButton);
const MemoBottomNav = memo(BottomNav);
const MemoStorySection = memo(StorySection);
const MemoAmpauSection = memo(AmpauSection);
const MemoSettingsDropdown = memo(SettingsDropdown);

// ── SettingsDropdown ──────────────────────────────────────────────────────────
function SettingsDropdown({
  motionMode,
  onToggleMotion,
  isDark,
  onToggleTheme,
}: {
  motionMode: MotionMode;
  onToggleMotion: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
      <div className="fixed top-4 right-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Settings"
            >
              <Settings />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="end" className="min-w-[152px]">
            <DropdownMenuItem onClick={onToggleMotion} className="gap-2.5 text-[11px] font-semibold cursor-pointer">
              <span className={`w-2 h-2 rounded-full shrink-0 ${motionMode === "full" ? "bg-primary" : "bg-foreground/25"}`} />
              {motionMode === "full" ? "Animation On" : "Animation Off"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onToggleTheme} className="gap-2.5 text-[11px] font-semibold cursor-pointer">
              <span className="text-sm leading-none">{isDark ? "☀" : "☾"}</span>
              {isDark ? "Light Mode" : "Dark Mode"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                setTimeout(() => setHelpOpen(true), 100);
              }}
              className="gap-2.5 text-[11px] font-semibold cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" />
              Bantuan & Info
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary shrink-0" />
              Informasi Navigasi & Lirik
            </DialogTitle>
            <DialogDescription asChild>
              <div className="text-xs text-foreground/70 leading-relaxed space-y-4 pt-3">
                <p>
                  <strong>Navigasi Saat Auto-Scroll Aktif</strong>
                  <br />
                  Untuk menjaga sinkronisasi antara musik, animasi, dan perpindahan halaman, navigasi memerlukan <strong>dua kali ketukan cepat (double-tap)</strong> saat auto-scroll sedang berjalan.
                </p>

                <p>
                  <strong>Sinkronisasi Music, Animasi, dan Auto-Scroll</strong>
                  <br />
                  Fitur sinkronisasi music + lyrics , animasi, auto-scroll, pada tombol navigasi saat ini masih berada dalam tahap <strong>Beta</strong>.<br /> Pada beberapa perangkat atau browser tertentu, mungkin masih terdapat perbedaan waktu sinkronisasi maupun respons navigasi. <br /> Kami terus melakukan penyempurnaan untuk meningkatkan stabilitas dan pengalaman penggunaan.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog >
    </>
  );
}

export function InvitationClient({
  guest,
  settings,
  initialWishes,
  initialHasMore = false,
  initialRSVP,
  guestId,
}: {
  guest: any;
  settings: any;
  initialWishes: any[];
  initialHasMore?: boolean;
  initialRSVP: any | null;
  /** ID tamu — dibandingkan client-side dengan ?t= param untuk isVerified */
  guestId?: string;
}) {
  // isVerified dihitung client-side via useSearchParams agar page bisa ISR
  const searchParams = useSearchParams();
  const t = searchParams.get("t");
  const isVerified = Boolean(guestId && t && guestId === t);
  const { invitation } = staticText;
  const bg: Record<string, string> = (settings.sectionBackgrounds as Record<string, string>) || {};
  const [isOpen, setIsOpen] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>("full");
  const animationsDisabled = motionMode === "off";
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const isDark = mounted && resolvedTheme === "dark";
  const [rsvp, setRsvp] = useState<any | null>(initialRSVP);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  // autoScrollStopped: true saat user sengaja kill (Stop), bukan sekadar jeda.
  // Setelah Stop, Lanjutkan tidak muncul — hanya Dari Awal yang bisa restart.
  const [autoScrollStopped, setAutoScrollStopped] = useState(false);
  const [showScrollBlocked, setShowScrollBlocked] = useState(false);
  const scrollBlockedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sectionResetKey, setSectionResetKey] = useState(0);
  const triggerReset = () => setSectionResetKey(k => k + 1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const skipInitialSnapRef = useRef(false);
  const watchdogTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setAutoScrollingState = useCallback((value: boolean) => {
    isAutoScrollingRef.current = value;
    autoScrollGateRef.current = value;
    setIsAutoScrolling(value);
  }, []);

  const getSectionDwellBeats = (targetId: string) => {
    const sectionKey = NAV_TARGET_TO_SECTION_KEY[targetId] ?? targetId;
    return (
      (animConfig.scroll as any).perSectionPauseBeats?.[sectionKey] ??
      (animConfig.scroll as any).defaultPauseBeats ??
      8
    );
  };

  const clearWatchdog = () => {
    if (watchdogTimerRef.current) {
      clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  };

  const AUDIO_BPM = animConfig.audio.bpm;
  const AUDIO_BEAT_OFFSET = animConfig.audio.beatOffset;

  const {
    isPlaying,
    audioRef,
    freqRef,
    bpmRef,
    bpmConfRef,
    toggleMusic,
    initializeAndPlay,
    loadProgress,
    detectedBpmRef,
    beatFloatRef,
    audioTimeRef,
    resetVirtualClock,
  } = useAudioBeatDetector({
    musicUrl: "/audio-proxy/2.mp3",
    loop: settings.music?.[0]?.loop ?? true,
    manualBpm: AUDIO_BPM,
    beatOffset: AUDIO_BEAT_OFFSET,
  });

  const restartMusic = useCallback(() => {
    triggerReset();          // reset all section animations before audio seeks
    resetVirtualClock(0);
    if (!isPlaying) initializeAndPlay();
  }, [isPlaying, resetVirtualClock]);

  // Baca motionMode dari localStorage saat mount
  useEffect(() => {
    const saved = localStorage.getItem("motion-mode") as MotionMode | null;
    if (saved === "off" || saved === "full") setMotionMode(saved);
  }, []);

  // Set ke false jika ingin selalu menampilkan welcome screen setiap kali reload (sangat membantu saat development)
  // Set ke true jika ingin mengaktifkan cache localStorage kembali
  const ENABLE_WELCOME_SCREEN_CACHE = false;

  // Skip welcome screen jika sudah pernah dibuka sebelumnya
  useEffect(() => {
    if (!ENABLE_WELCOME_SCREEN_CACHE) return;
    const hasOpened = localStorage.getItem("invitation_opened");
    if (hasOpened) setIsOpen(true);
  }, []);


  // Debug: timer anchor per-section
  const sectionEntryAudioTimeRef = useRef<number>(0);
  // sectionElapsed dihapus dari state — tidak dipakai di render (hanya DebugMetronome)
  // Gunakan sectionEntryAudioTimeRef langsung jika perlu debug manual.

  // Audio anchor — saved at the moment runSnapping() fires (BEFORE scroll animation).
  // Passed to sections so they use the "intended" audio position, not the actual
  // audio position after scroll completes (which is 2-3 beats later).
  const sectionSnapAudioTimeRef = useRef<number>(0);


  // Stable BPM read — derived from ref instead of state.
  // Avoids double re-render per beat (beatCount change → setDetectedBpm → second re-render).
  // detectedBpmRef is updated inside useAudioBeatDetector on every beat; reading it here on render
  // gives the current value without triggering an extra state update.
  const detectedBpm = detectedBpmRef.current > 0 ? detectedBpmRef.current : AUDIO_BPM;

  // handleRegisterPause: sections melapor typewriter pause — sebelumnya disimpan di state
  // (activePauses) yang menyebabkan InvitationClient re-render setiap section mengetik.
  // Sekarang menjadi no-op stabil karena isPaused tidak dipakai di render.
  const handleRegisterPause = useCallback((_id: string, _paused: boolean) => {
    // Tidak ada state yang perlu diupdate — pause tracking dipindah ke dalam masing-masing section.
  }, []);

  // Map BottomNav HTML targetId → SECTION_ORDER key
  const NAV_TARGET_TO_SECTION_KEY: Record<string, string> = {
    hero: "hero",
    event: "event",
    acara: "location",
    mempelai: "brideGroom",
    moment: "moment",
    rsvp: "rsvp",
    ampau: "ampau",
    wishes: "wishes",
  };

  // Ref untuk restartAutoScroll — menghindari TDZ karena handleNavigate dideklarasikan lebih dulu
  const restartAutoScrollRef = useRef<() => void>(() => { });

  // Stable ref to isAutoScrolling — readable inside callbacks without stale closure
  const isAutoScrollingRef = useRef(false);

  // SYNCHRONOUS gate refs — updated immediately, before React async state flush.
  // These block runSnapping/onSectionComplete the moment navigation starts,
  // without waiting for the next render cycle.
  const autoScrollGateRef = useRef(false);   // true = auto-scroll allowed to run
  const isProgrammaticNavRef = useRef(false); // true = mid-navigation, block all snapping

  // Refs are managed synchronously via setAutoScrollingState helper

  // Timer to restart auto-scroll after a manual navigation settle period
  const autoScrollRestartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Shared snapped-scroll executor — always reads live scrollTop.
  // Called when a section fires onSectionComplete (auto-scroll is guaranteed active).
  const runSnapping = () => {
    clearWatchdog();

    // Synchronous gate check — blocks calls that slip through before React re-renders
    if (!autoScrollGateRef.current) return;
    if (isProgrammaticNavRef.current) return;

    // Capture audio time BEFORE scroll starts — animation anchor for next section
    sectionSnapAudioTimeRef.current = audioTimeRef.current;

    const container = wrapperRef.current;
    if (!container) return;

    const snapElements = Array.from(container.querySelectorAll('.snap-start')) as HTMLElement[];
    if (snapElements.length === 0) return;

    // Find which snap element is currently at scrollTop
    const currentScrollTop = container.scrollTop;
    let currentIndex = 0;
    let minDiff = Infinity;
    snapElements.forEach((el, index) => {
      const diff = Math.abs(el.offsetTop - currentScrollTop);
      if (diff < minDiff) {
        minDiff = diff;
        currentIndex = index;
      }
    });

    const nextIndex = currentIndex + 1;
    if (nextIndex < snapElements.length) {
      const nextEl = snapElements[nextIndex];
      container.scrollTo({ top: nextEl.offsetTop, behavior: "smooth" });
      sectionEntryAudioTimeRef.current = audioTimeRef.current;
    } else {
      autoScrollGateRef.current = false;
      setIsAutoScrolling(false);
    }
  };

  const scheduleWatchdogFor = (targetId: string) => {
    const sectionKey = NAV_TARGET_TO_SECTION_KEY[targetId] ?? targetId;

    const sectionCfg = (animConfig.sections as any)[sectionKey];
    const totalBarsStr = sectionCfg?.totalBars;

    let dwellBeats = 8;
    if (totalBarsStr) {
      const TS = animConfig.audio.timeSignature[0] as number;
      dwellBeats = parseBarBeat(totalBarsStr, TS);
    } else {
      dwellBeats =
        (animConfig.scroll as any).perSectionPauseBeats?.[sectionKey] ??
        (animConfig.scroll as any).defaultPauseBeats ??
        8;
    }

    const bpm = detectedBpm > 0 ? detectedBpm : (AUDIO_BPM > 0 ? AUDIO_BPM : 113.994);
    // Tambahkan delay margin agar watchdog hanya bertindak sebagai fail-safe sejati
    const delayMs = dwellBeats * (60 / bpm) * 1000 + 1500;

    watchdogTimerRef.current = setTimeout(() => {
      if (!autoScrollGateRef.current) return;
      if (isProgrammaticNavRef.current) return;

      console.log(`[Watchdog] Fired for section: ${sectionKey} after ${dwellBeats} beats.`);
      runSnapping();
    }, delayMs);
  };

  const resumeAutoScrollAfterNavigation = (targetId: string) => {
    clearWatchdog();

    isProgrammaticNavRef.current = false;
    autoScrollGateRef.current = true;
    isAutoScrollingRef.current = true;

    setIsAutoScrolling(true);

    scheduleWatchdogFor(targetId);
  };

  // Nav handler: Stop-Navigate-Restart pattern.
  // When auto-scroll is active: stop it, navigate cleanly, restart after 1500ms settle.
  // When auto-scroll is off: navigate only, no restart.
  const handleNavigate = useCallback((targetId: string, seekTime = 0) => {
    // Navigasi ke hero = sama seperti "Dari Awal"
    const sectionKey = NAV_TARGET_TO_SECTION_KEY[targetId] ?? targetId;
    if (sectionKey === "hero") {
      if (!animationsDisabled) restartAutoScrollRef.current();
      else {
        const container = wrapperRef.current;
        const el = document.getElementById(targetId);
        if (container && el) container.scrollTop = el.offsetTop;
      }
      return;
    }

    // Static mode: just scroll, no audio/animation logic
    if (animationsDisabled) {
      const container = wrapperRef.current;
      const el = document.getElementById(targetId);
      if (container && el) container.scrollTop = el.offsetTop;
      return;
    }

    // 1. Read gate synchronously (before any async state changes)
    const shouldRestart = autoScrollGateRef.current;

    // 2. Cancel any pending restart from a previous navigation
    if (autoScrollRestartTimerRef.current) clearTimeout(autoScrollRestartTimerRef.current);

    // 3. Gate off synchronously — blocks runSnapping/handleSectionComplete immediately,
    //    before React has a chance to re-render with the new isAutoScrolling state.
    isProgrammaticNavRef.current = true;
    setAutoScrollingState(false);

    // 4. Scroll to target — snap classes removed to prevent browser interference,
    //    then restored after the scrollTop write has committed.
    const container = wrapperRef.current;
    const el = document.getElementById(targetId);
    if (container && el) {
      container.classList.remove("snap-y", "snap-mandatory", "scroll-smooth");
      container.scrollTop = el.offsetTop;
      requestAnimationFrame(() => {
        container.classList.add("snap-y", "snap-mandatory", "scroll-smooth");
      });
    }

    // 5. Seek audio to section start
    resetVirtualClock(seekTime);
    if (!isPlaying) initializeAndPlay();
    const anchorTime = seekTime;
    sectionSnapAudioTimeRef.current = anchorTime;
    sectionEntryAudioTimeRef.current = anchorTime;
    triggerReset();

    // 6. Restart auto-scroll after 1500ms if it was active before.
    if (shouldRestart) {
      skipInitialSnapRef.current = true;
      autoScrollRestartTimerRef.current = setTimeout(() => {
        resumeAutoScrollAfterNavigation(targetId);
      }, 1500);
    } else {
      // Not restarting: clear the programmatic nav flag after a short settle
      setTimeout(() => {
        isProgrammaticNavRef.current = false;
      }, 500);
    }
  }, [animationsDisabled, isPlaying, initializeAndPlay, triggerReset, resetVirtualClock]);

  // Audio seek handler: jump music to exact section start time (debug navigation)
  const handleSeekAudio = useCallback((time: number) => {
    // Align snap anchor to the seekTime so sections use the correct beat origin
    sectionSnapAudioTimeRef.current = time;
    resetVirtualClock(time);
    if (!isPlaying) initializeAndPlay();
    triggerReset();
  }, [isPlaying, resetVirtualClock]);

  // Stabil: process.env adalah compile-time constant, bukan baru tiap render
  const devSeekAudio = process.env.NODE_ENV === "development" ? handleSeekAudio : undefined;

  const stopAutoScroll = useCallback(() => {
    if (autoScrollRestartTimerRef.current) clearTimeout(autoScrollRestartTimerRef.current);
    clearWatchdog();
    // Gate off synchronously
    isProgrammaticNavRef.current = false;
    setAutoScrollingState(false);
    setAutoScrollStopped(true);
  }, [setAutoScrollingState]);

  const restartAutoScroll = useCallback(() => {
    const container = wrapperRef.current;
    if (!container) return;

    // 1. Cancel any pending auto-restart from manual navigation
    if (autoScrollRestartTimerRef.current) clearTimeout(autoScrollRestartTimerRef.current);
    clearWatchdog();

    // 2. Hard-stop everything — sync gates first
    isProgrammaticNavRef.current = false;
    setAutoScrollingState(false);
    setAutoScrollStopped(false);

    // 3. Reset audio/animation anchors
    sectionSnapAudioTimeRef.current = 0;
    sectionEntryAudioTimeRef.current = 0;

    // 4. Instantly scroll to top
    container.scrollTop = 0;

    // 5. Restart musik — triggerReset() di dalam restartMusic akan membuat HeroIntro
    //    memutar ulang animasinya. onAllDone akan set isAutoScrolling=true kembali.
    restartMusic();
  }, [restartMusic, setAutoScrollingState]);
  // Sync ref agar handleNavigate selalu memanggil versi terbaru
  restartAutoScrollRef.current = restartAutoScroll;

  // Reset visible section animations when music turns ON (false → true transition)
  const prevIsPlayingRef = useRef(isPlaying);
  useEffect(() => {
    if (isPlaying && !prevIsPlayingRef.current) triggerReset();
    prevIsPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (guest && guest.slug) {
      trackVisit(guest.slug, navigator.userAgent);
    }
  }, []);

  // (runSnapping was moved above handleNavigate to prevent lexical scoping issues)

  // When isAutoScrolling becomes true: kick off the first snap.
  // - Normal start (Hero onAllDone): kick immediately → Hero → EventSection
  // - Nav restart (timer): kick immediately → current section → next section
  useEffect(() => {
    console.log("[Client] isAutoScrolling changed effect:", {
      isAutoScrolling,
      skipInitialSnap: skipInitialSnapRef.current
    });
    if (!isAutoScrolling) return;
    sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;

    if (skipInitialSnapRef.current) {
      console.log("[Client] skipInitialSnap was true, skipping snap and resetting to false.");
      skipInitialSnapRef.current = false;
      return;
    }

    console.log("[Client] Running snapping from isAutoScrolling effect.");
    runSnapping();
  }, [isAutoScrolling]);


  // Blokir scroll manual saat:
  // 1. Auto-scroll aktif (isAutoScrolling)
  // 2. Invitation sudah dibuka tapi user belum stop manual (HeroIntro & restart phase)
  // Tidak blokir saat user memang sengaja Stop (autoScrollStopped = true)
  // Tidak blokir sama sekali saat animationsDisabled (user browse bebas)
  const shouldBlockScroll = !animationsDisabled && (isAutoScrolling || (isOpen && !autoScrollStopped));
  useEffect(() => {
    const container = wrapperRef.current;
    if (!container || !shouldBlockScroll) return;
    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      // Hanya tampilkan toast saat auto-scroll aktif (bukan fase HeroIntro)
      if (!isAutoScrolling) return;
      if (scrollBlockedTimerRef.current) clearTimeout(scrollBlockedTimerRef.current);
      setShowScrollBlocked(true);
      scrollBlockedTimerRef.current = setTimeout(() => setShowScrollBlocked(false), 2000);
    };
    container.addEventListener("wheel", block, { passive: false });
    container.addEventListener("touchmove", block, { passive: false });
    return () => {
      container.removeEventListener("wheel", block);
      container.removeEventListener("touchmove", block);
      if (scrollBlockedTimerRef.current) clearTimeout(scrollBlockedTimerRef.current);
      setShowScrollBlocked(false);
    };
  }, [shouldBlockScroll, isAutoScrolling]);


  // Section-driven completion: each section calls onSectionComplete() when its totalBars elapsed.
  // invitation-client responds by advancing to the next snap section.
  const handleSectionComplete = useCallback(() => {
    // Synchronous gate — blocks spurious calls even before React re-renders
    if (!autoScrollGateRef.current) return;
    if (isProgrammaticNavRef.current) return;
    runSnapping();
  }, []);

  const handleFooterInView = useCallback(() => {
    setAutoScrollingState(false);
    setAutoScrollStopped(true); // natural completion = unlock manual scroll
  }, [setAutoScrollingState]);

  // Stable callback untuk Hero — inline arrow dalam JSX akan bypass memo Hero
  const handleHeroAllDone = useCallback(() => {
    console.log("[Client] handleHeroAllDone called!", {
      autoScrollStopped,
      animationsDisabled
    });
    if (autoScrollStopped) return;
    if (animationsDisabled) return;

    isProgrammaticNavRef.current = false;
    autoScrollGateRef.current = true;
    isAutoScrollingRef.current = true;

    setIsAutoScrolling(true);
  }, [autoScrollStopped, animationsDisabled]);

  // Stable callbacks untuk SettingsDropdown
  const handleToggleMotion = useCallback(() => {
    const next: MotionMode = motionMode === "full" ? "off" : "full";
    setMotionMode(next);
    localStorage.setItem("motion-mode", next);
    if (next === "off") {
      setAutoScrollingState(false);
      setAutoScrollStopped(true);
      audioRef.current?.pause();
    }
  }, [motionMode, setAutoScrollingState]);

  const handleToggleTheme = useCallback(() => {
    setTheme(isDark ? "light" : "dark");
  }, [isDark]);

  const handleOpenInvitation = (mode: MotionMode) => {
    setMotionMode(mode);
    if (ENABLE_WELCOME_SCREEN_CACHE) {
      localStorage.setItem("invitation_opened", "1");
    }
    setIsOpen(true);
    // Hanya play musik saat mode "full"
    if (mode === "full") initializeAndPlay();
  };

  // RENDER
  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <WelcomeScreen
            guest={guest}
            settings={settings}
            invitation={invitation}
            onOpen={handleOpenInvitation}
            loadProgress={loadProgress}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
          />
        )}
      </AnimatePresence>

      {isOpen && (
        <div className='h-dvh relative overflow-x-hidden min-h-dvh overflow-y-auto snap-y snap-mandatory scroll-smooth' ref={wrapperRef}>
          <Hero
            settings={settings}
            bgOverride={bg.hero}
            onAllDone={handleHeroAllDone}
            isPlaying={isPlaying}
            detectedBpm={detectedBpm}
            isAutoScrolling={isAutoScrolling}
            resetKey={sectionResetKey}
            audioTimeRef={audioTimeRef}
            animationsDisabled={animationsDisabled}
          />

          <EventSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            bgOverride={bg.event}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
            animationsDisabled={animationsDisabled}
          />
          <LocationSection
            settings={settings}
            invitation={invitation}
            bgOverride={bg.location}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
            animationsDisabled={animationsDisabled}
          />
          <BrideGroomSection
            settings={settings}
            invitation={invitation}
            bgOverride={bg.brideGroom}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
            animationsDisabled={animationsDisabled}
          />
          <MomentSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
            animationsDisabled={animationsDisabled}
          />
          <MemoStorySection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onSectionComplete={handleSectionComplete}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
            animationsDisabled={animationsDisabled}
          />
          <RSVPSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            rsvp={rsvp}
            bgOverride={bg.rsvp}
            onRSVPChange={setRsvp}
            isVerified={isVerified}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            animationsDisabled={animationsDisabled}
          />
          <MemoAmpauSection
            settings={settings}
            bgOverride={bg.ampau || bg.rsvp}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            animationsDisabled={animationsDisabled}
          />
          <MemoWishesSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            initialWishes={initialWishes}
            initialHasMore={initialHasMore}
            hasRSVP={!!rsvp}
            isVerified={isVerified}
            isAutoScrolling={isAutoScrolling}
            onSectionComplete={handleSectionComplete}
          />
          <MemoInvitationFooter onInView={handleFooterInView} />

          {!animationsDisabled && (
            <MemoAutoScrollControls
              isAutoScrolling={isAutoScrolling}
              autoScrollStopped={autoScrollStopped}
              setIsAutoScrolling={setAutoScrollingState}
              stopAutoScroll={stopAutoScroll}
              restartAutoScroll={restartAutoScroll}
              showScrollBlocked={showScrollBlocked}
            />
          )}

          <MemoMusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} restartMusic={restartMusic} />
          <MemoBottomNav
            onNavigate={handleNavigate}
            isAutoScrolling={isAutoScrolling}
            animationsDisabled={animationsDisabled}
            onSeekAudio={devSeekAudio}
          />

          {/* Settings gear dropdown — motion mode + dark mode */}
          <MemoSettingsDropdown
            motionMode={motionMode}
            onToggleMotion={handleToggleMotion}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
          />
        </div>
      )}
    </>
  );
}
