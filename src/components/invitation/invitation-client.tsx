/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/purity, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState, useRef, useCallback, memo } from "react";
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
import { LocationSection } from "./LocationSection";
import { RSVPSection } from "./RSVPSection";
import { WishesSection } from "@/components/invitation/WishesSection";
import { InvitationFooter } from "@/components/invitation/InvitationFooter";
import { AutoScrollControls } from "./AutoScrollControls";
import { MusicButton } from "./MusicButton";
import { BottomNav } from "./BottomNav";
import { DebugMetronome } from "./DebugMetronome";
import { toast } from "sonner";
import { parseBarBeat } from "@/lib/beat-utils";

// Module-level memo wrappers — created once, stable component types.
// Prevents these components from re-rendering on every InvitationClient
// state change (timeLeft every 1s, beatCount, etc.)
const MemoWishesSection = memo(WishesSection);
const MemoInvitationFooter = memo(InvitationFooter);
const MemoAutoScrollControls = memo(AutoScrollControls);
const MemoMusicButton = memo(MusicButton);
const MemoBottomNav = memo(BottomNav);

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
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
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

  const AUDIO_BPM = animConfig.audio.bpm;
  const AUDIO_BEAT_OFFSET = animConfig.audio.beatOffset;

  const {
    beatCount,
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
  } = useAudioBeatDetector({
    musicUrl: "/audio-proxy/2.mp3",
    loop: settings.music?.[0]?.loop ?? true,
    manualBpm: AUDIO_BPM,
    beatOffset: AUDIO_BEAT_OFFSET,
  });

  const restartMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    triggerReset();          // reset all section animations before audio seeks
    audio.currentTime = 0;
    if (!isPlaying) initializeAndPlay();
  }, [isPlaying]);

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


  // Debug: timer per-section — berbasis audio.currentTime agar otomatis freeze saat audio pause
  const sectionEntryAudioTimeRef = useRef<number>(0);
  const [sectionElapsed, setSectionElapsed] = useState(0);

  // Audio anchor — saved at the moment runSnapping() fires (BEFORE scroll animation).
  // Passed to sections so they use the "intended" audio position, not the actual
  // audio position after scroll completes (which is 2-3 beats later).
  const sectionSnapAudioTimeRef = useRef<number>(0);


  // Stable BPM read — derived from ref instead of state.
  // Avoids double re-render per beat (beatCount change → setDetectedBpm → second re-render).
  // detectedBpmRef is updated inside useAudioBeatDetector on every beat; reading it here on render
  // gives the current value without triggering an extra state update.
  const detectedBpm = detectedBpmRef.current > 0 ? detectedBpmRef.current : AUDIO_BPM;

  // Active pause registry: seksi melapor sedang mengetik teks
  const [activePauses, setActivePauses] = useState<Record<string, boolean>>({});
  const isPaused = Object.values(activePauses).some(Boolean);

  // useCallback memastikan referensi fungsi stabil antar render,
  // sehingga child useEffect tidak re-trigger saat parent re-render
  const handleRegisterPause = useCallback((id: string, paused: boolean) => {
    setActivePauses((prev) => ({ ...prev, [id]: paused }));
  }, []);

  // Map BottomNav HTML targetId → SECTION_ORDER key
  const NAV_TARGET_TO_SECTION_KEY: Record<string, string> = {
    hero: "heroIntro",
    event: "hero",
    acara: "location",
    mempelai: "brideGroom",
    moment: "moment",
    rsvp: "rsvp",
    ampau: "rsvp",
    wishes: "wishes",
  };

  // Ref untuk restartAutoScroll — menghindari TDZ karena handleNavigate dideklarasikan lebih dulu
  const restartAutoScrollRef = useRef<() => void>(() => { });

  // Navigation lock: suppress section completion callbacks during manual navigation.
  // Prevents old in-view sections from firing onSectionComplete when audio jumps far ahead.
  const isNavigatingRef = useRef(false);
  const navLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Nav handler: seek audio + snap anchor + scroll + reset anchors.
  // If auto-scroll is active → keep it running from the new section.
  const handleNavigate = useCallback((targetId: string, seekTime = 0) => {
    // Navigasi ke heroIntro = sama seperti "Dari Awal"
    // HeroIntro harus replay dari awal agar timing animasi tetap sinkron
    const sectionKey = NAV_TARGET_TO_SECTION_KEY[targetId] ?? targetId;
    if (sectionKey === "heroIntro") {
      restartAutoScrollRef.current(); // via ref — restartAutoScroll belum tersedia saat ini
      return;
    }

    // 1. Seek audio to exact section start
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seekTime;
      if (!isPlaying) initializeAndPlay();
    }

    // 2. Capture anchor BEFORE scroll starts — mirrors runSnapping pattern.
    //    Sections read sectionSnapAudioTimeRef when they first enter view.
    //    By setting it here (before the smooth-scroll animation), beatsDiff
    //    in each section correctly accounts for the ~300ms scroll duration —
    //    so animations don't always reset to beat 0 on direct navigation.
    const anchorTime = audioRef.current?.currentTime ?? seekTime;
    sectionSnapAudioTimeRef.current = anchorTime;
    sectionEntryAudioTimeRef.current = anchorTime;
    setSectionElapsed(0);
    triggerReset();

    // 3. Lock section completions for the scroll animation duration.
    //    Old in-view sections still see a huge beatsDiff (old anchor vs new audio time)
    //    and would fire onSectionComplete → runSnapping → wrong section.
    isNavigatingRef.current = true;
    if (navLockTimerRef.current) clearTimeout(navLockTimerRef.current);
    navLockTimerRef.current = setTimeout(() => {
      isNavigatingRef.current = false;
    }, 600); // smooth scroll ~300ms + buffer for isSectionInView to update

    // 4. Scroll to target element (async browser animation starts here)
    const container = wrapperRef.current;
    const el = document.getElementById(targetId);
    if (container && el) {
      container.scrollTo({ top: el.offsetTop, behavior: "smooth" });
    }

    if (isAutoScrolling) {
      // 4a. Continue auto-scroll from the new section — sections will self-report completion
      // isAutoScrolling intentionally left true
    }
    // 4b. Not auto-scrolling: just navigate, don't restart auto-scroll
  }, [isAutoScrolling, isPlaying, initializeAndPlay, triggerReset]);

  // Audio seek handler: jump music to exact section start time (debug navigation)
  const handleSeekAudio = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    // Align snap anchor to the seekTime so sections use the correct beat origin
    sectionSnapAudioTimeRef.current = time;
    audio.currentTime = time;
    if (!isPlaying) initializeAndPlay();
    triggerReset();
  }, [isPlaying]);

  const stopAutoScroll = useCallback(() => {
    setIsAutoScrolling(false);
    setAutoScrollStopped(true);
  }, []);

  const restartAutoScroll = useCallback(() => {
    const container = wrapperRef.current;
    if (!container) return;

    // Scroll ke atas — heroIntro section
    container.scrollTo({ top: 0, behavior: "smooth" });

    // Reset semua state tracking
    sectionSnapAudioTimeRef.current = 0;
    sectionEntryAudioTimeRef.current = 0;
    setSectionElapsed(0);
    setAutoScrollStopped(false);

    // Matikan auto-scroll — akan dihidupkan lagi oleh onAllDone
    // setelah animasi HeroIntro selesai diputar ulang (persis seperti flow welcome screen)
    setIsAutoScrolling(false);

    // Restart musik dari awal — ini juga trigger triggerReset()
    // sehingga HeroIntro memutar ulang animasinya
    restartMusic();
  }, [restartMusic]);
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

  // Shared snapped-scroll executor
  const runSnapping = () => {
    // Capture audio time BEFORE scroll starts — this becomes the animation anchor
    // for the next section, bypassing the scroll animation delay.
    sectionSnapAudioTimeRef.current = audioRef.current?.currentTime ?? 0;

    const container = wrapperRef.current;
    if (!container) return;

    const snapElements = Array.from(container.querySelectorAll('.snap-start')) as HTMLElement[];
    if (snapElements.length === 0) return;

    const currentScrollTop = container.scrollTop;

    // Find which element is closest to the current scroll position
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
      container.scrollTo({
        top: nextEl.offsetTop,
        behavior: "smooth"
      });
      sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;
      setSectionElapsed(0);
    } else {
      setIsAutoScrolling(false);
    }
  };

  // Instantly scroll to the first section (EventSection) when auto-scroll starts.
  // EventSection then drives its own completion via onSectionComplete.
  useEffect(() => {
    if (isAutoScrolling) {
      sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;
      setSectionElapsed(0);
      runSnapping();
    }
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

  // Elapsed timer per-section: berbasis audio.currentTime — otomatis freeze saat audio pause
  useEffect(() => {
    if (!isAutoScrolling) {
      setSectionElapsed(0);
      return;
    }
    const interval = setInterval(() => {
      const audio = audioRef.current;
      if (audio) {
        // Selisih audio.currentTime dari titik masuk section, dikonversi ke ms
        const audioElapsed = audio.currentTime - sectionEntryAudioTimeRef.current;
        setSectionElapsed(Math.max(0, Math.round(audioElapsed * 1000)));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isAutoScrolling]);

  // Section-driven completion: each section calls onSectionComplete() when its totalBars is elapsed.
  // invitation-client simply responds by advancing to the next snap section.
  const handleSectionComplete = useCallback(() => {
    // Ignore if auto-scroll not active, or if we're mid-navigation
    // (old in-view sections fire spuriously when audio jumps to a new seek time)
    if (!isAutoScrolling || isNavigatingRef.current) return;
    runSnapping();
  }, [isAutoScrolling]);

  const handleFooterInView = useCallback(() => {
    setIsAutoScrolling(false);
    setAutoScrollStopped(true); // natural completion = unlock manual scroll
  }, []);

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
          />
        )}
      </AnimatePresence>

      {isOpen && (
        <div className='h-dvh relative overflow-x-hidden min-h-dvh overflow-y-auto snap-y snap-mandatory scroll-smooth' ref={wrapperRef}>
          <Hero
            settings={settings}
            bgOverride={bg.hero}
            onAllDone={() => {
              // Jangan restart jika user sengaja Stop — biarkan mereka browse bebas
              if (autoScrollStopped) return;
              if (animationsDisabled) return; // mode off: tidak ada auto-scroll
              setIsAutoScrolling(true); // triggers runSnapping() → scroll to EventSection
            }}
            isPlaying={isPlaying}
            beatCount={beatCount}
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
            beatCount={beatCount}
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
            beatCount={beatCount}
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
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            onSectionComplete={handleSectionComplete}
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

          {/* Auto-scroll controls: sembunyikan saat animationsDisabled */}
          {!animationsDisabled && (
            <MemoAutoScrollControls
              isAutoScrolling={isAutoScrolling}
              autoScrollStopped={autoScrollStopped}
              setIsAutoScrolling={setIsAutoScrolling}
              stopAutoScroll={stopAutoScroll}
              restartAutoScroll={restartAutoScroll}
              showScrollBlocked={showScrollBlocked}
            />
          )}

          <MemoMusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} restartMusic={restartMusic} beatCount={beatCount} />
          <MemoBottomNav
            onNavigate={handleNavigate}
            isAutoScrolling={isAutoScrolling}
            onSeekAudio={process.env.NODE_ENV === "development" ? handleSeekAudio : undefined}
          />

          {/* Motion mode + Dark mode toggles — pojok kiri atas */}
          <div className="fixed top-3 left-3 z-50 flex flex-col gap-1.5">
            {/* Motion toggle */}
            <button
              onClick={() => {
                const next: MotionMode = motionMode === "full" ? "off" : "full";
                setMotionMode(next);
                localStorage.setItem("motion-mode", next);
                if (next === "off") {
                  setIsAutoScrolling(false);
                  setAutoScrollStopped(true);
                  audioRef.current?.pause();
                }
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold tracking-wider bg-background/60 backdrop-blur-sm border border-border/40 text-foreground/60 hover:text-foreground transition-colors cursor-pointer select-none"
              aria-label="Toggle motion mode"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${motionMode === "full" ? "bg-primary" : "bg-foreground/30"}`} />
              {motionMode === "full" ? "ANIMASI" : "STATIS"}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold tracking-wider bg-background/60 backdrop-blur-sm border border-border/40 text-foreground/60 hover:text-foreground transition-colors cursor-pointer select-none"
              aria-label="Toggle dark mode"
            >
              <span>{isDark ? "☀" : "☾"}</span>
              {isDark ? "TERANG" : "GELAP"}
            </button>
          </div>

          {/* [DEBUG] Beat clock + auto-scroll diagnostics — hapus sebelum production */}
          {/* {(() => {
            const _bpm = animConfig.audio.bpm;
            const _offset = (animConfig.audio as Record<string, unknown>).beatOffset as number ?? 0;
            const _spb = 60 / _bpm;
            const _bar = Math.floor(beatCount / 4) + 1;
            const _beatInBar = (beatCount % 4) + 1;
            const _nextBeatTime = _offset + (beatCount + 1) * _spb;
            const _currentTime = audioRef.current?.currentTime ?? 0;
            const _sectionKey = SECTION_ORDER[currentSectionIndex] ?? "";
            const _need = (animConfig.scroll.perSectionPauseBeats as Record<string, number>)[_sectionKey]
              ?? animConfig.scroll.defaultPauseBeats;
            return (
              <div style={{
                position: "fixed", top: 8, left: 8, zIndex: 9999,
                background: "rgba(0,0,0,0.88)", color: "#4ade80",
                fontFamily: "monospace", fontSize: "11px",
                padding: "8px 12px", borderRadius: "8px",
                lineHeight: "1.7", pointerEvents: "none", minWidth: 190,
              }}>
                <div style={{ color: "#94a3b8", marginBottom: 2 }}>── CLOCK ──</div>
                <div>BPM: <b>{_bpm} manual</b></div>
                <div>beatOffset: <b>{_offset}s</b></div>
                <div>beat: <b>{beatCount}</b></div>
                <div>bar: <b>{_bar}</b> &nbsp; beatInBar: <b>{_beatInBar}/4</b></div>
                <div>currentTime: <b>{_currentTime.toFixed(3)}s</b></div>
                <div>nextBeat: <b>{_nextBeatTime.toFixed(3)}s</b></div>
                <div style={{ borderTop: "1px solid #334155", margin: "4px 0" }} />
                <div style={{ color: "#94a3b8", marginBottom: 2 }}>── AUTO-SCROLL ──</div>
                <div>section: <b>{_sectionKey || "—"}</b></div>
                <div style={{ color: isPaused ? "#f87171" : "#4ade80" }}>
                  pause: <b>{String(isPaused)}</b>
                </div>
                <div>lastSnap: <b>{lastSnapBeat}</b></div>
                <div>delta: <b>{beatCount - lastSnapBeat}</b></div>
                <div>need: <b>{_need}</b></div>
              </div>
            );
          })()} */}
        </div>
      )}
    </>
  );
}
