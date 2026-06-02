/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/purity, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import { AnimatePresence } from "motion/react";
import staticText from "@/data/static-content.json";
import animConfig from "@/data/animation-config.json";
import { useAudioBeatDetector } from "@/hooks/useAudioBeatDetector";
import { WelcomeScreen } from "./WelcomeScreen";
import { HeroIntroSection } from "./HeroIntroSection";
import { HeroSection } from "./HeroSection";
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

export function InvitationClient({
  guest,
  settings,
  initialWishes,
  initialHasMore = false,
  initialRSVP,
  isVerified,
}: {
  guest: any;
  settings: any;
  initialWishes: any[];
  initialHasMore?: boolean;
  initialRSVP: any | null;
  isVerified: boolean;
}) {
  const { invitation } = staticText;
  const [isOpen, setIsOpen] = useState(false);
  const [rsvp, setRsvp] = useState<any | null>(initialRSVP);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  // autoScrollStopped: true saat user sengaja kill (Stop), bukan sekadar jeda.
  // Setelah Stop, Lanjutkan tidak muncul — hanya Dari Awal yang bisa restart.
  const [autoScrollStopped, setAutoScrollStopped] = useState(false);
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
    musicUrl: "/audio-proxy/1.mp3",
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

  // Set ke false jika ingin selalu menampilkan welcome screen setiap kali reload (sangat membantu saat development)
  // Set ke true jika ingin mengaktifkan cache localStorage kembali
  const ENABLE_WELCOME_SCREEN_CACHE = false;

  // Skip welcome screen jika sudah pernah dibuka sebelumnya
  useEffect(() => {
    if (!ENABLE_WELCOME_SCREEN_CACHE) return;
    const hasOpened = localStorage.getItem("invitation_opened");
    if (hasOpened) setIsOpen(true);
  }, []);

  // Countdown timer setup
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const eventDate = settings.events?.[0]?.date ? new Date(settings.events[0].date) : new Date(Date.now() + 864000000);

  // Downbeat snapping states (beatCount comes from custom hook)
  const [lastSnapBeat, setLastSnapBeat] = useState(0);
  const wasPausedRef = useRef(false);
  // When restarting, skip the immediate runSnapping() call so section 0 has a full beat countdown
  const skipInitialSnapRef = useRef(false);

  // Debug: timer per-section — berbasis audio.currentTime agar otomatis freeze saat audio pause
  const sectionEntryAudioTimeRef = useRef<number>(0);
  const [sectionElapsed, setSectionElapsed] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

  // Audio anchor — saved at the moment runSnapping() fires (BEFORE scroll animation).
  // Passed to sections so they use the "intended" audio position, not the actual
  // audio position after scroll completes (which is 2-3 beats later).
  const sectionSnapAudioTimeRef = useRef<number>(0);

  // Centralized BPM state — synced once per beat here, passed to all sections as a plain number.
  // Eliminates 6 separate local setDetectedBpm calls (one per section) that each caused a re-render.
  const [detectedBpm, setDetectedBpm] = useState(103.334);
  useEffect(() => {
    if (detectedBpmRef.current > 0) setDetectedBpm(detectedBpmRef.current);
  }, [beatCount]);

  // Maps snap order to animation-config section keys — must match section render order
  const SECTION_ORDER = ["heroIntro", "hero", "location", "brideGroom", "moment", "rsvp", "rsvpGifts", "wishes"] as const;
  type SectionKey = typeof SECTION_ORDER[number];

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
    hero:     "heroIntro",
    event:    "hero",
    acara:    "location",
    mempelai: "brideGroom",
    moment:   "moment",
    rsvp:     "rsvp",
    ampau:    "rsvp",
    wishes:   "wishes",
  };

  // Nav handler: seek audio + scroll + reset anchors.
  // If auto-scroll is active → keep it running from the new section.
  const handleNavigate = useCallback((targetId: string, seekTime = 0) => {
    // 1. Seek audio to exact section start
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seekTime;
      if (!isPlaying) initializeAndPlay();
    }

    // 2. Scroll to target element
    const container = wrapperRef.current;
    const el = document.getElementById(targetId);
    if (container && el) {
      container.scrollTo({ top: el.offsetTop, behavior: "smooth" });
    }

    // 3. Reset animation anchors so section animations start fresh
    sectionSnapAudioTimeRef.current = seekTime;
    sectionEntryAudioTimeRef.current = seekTime;
    setSectionElapsed(0);
    triggerReset();

    if (isAutoScrolling) {
      // 4a. Continue auto-scroll from the new section
      const sectionKey = NAV_TARGET_TO_SECTION_KEY[targetId] ?? targetId;
      const sectionIndex = Math.max(0, (SECTION_ORDER as readonly string[]).indexOf(sectionKey));
      setCurrentSectionIndex(sectionIndex);
      setLastSnapBeat(beatCount);         // reset beat counter → full pause cycle starts fresh
      wasPausedRef.current = false;
      // isAutoScrolling intentionally left true
    }
    // 4b. Not auto-scrolling: just navigate, don't restart auto-scroll
  }, [isAutoScrolling, isPlaying, beatCount, initializeAndPlay, triggerReset]);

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
    // Scroll to the very top (section 0)
    container.scrollTo({ top: 0, behavior: "smooth" });
    // Reset section tracking
    setCurrentSectionIndex(0);
    setLastSnapBeat(beatCount);
    sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;
    setSectionElapsed(0);
    wasPausedRef.current = false;
    setAutoScrollStopped(false); // clear killed state
    // Restart music too — syncs audio clock with scroll restart
    restartMusic();
    if (!isAutoScrolling) {
      // Starting from off: skip immediate runSnapping() so section 0 gets a full countdown
      skipInitialSnapRef.current = true;
      setIsAutoScrolling(true);
    }
    // If already on: state reset above is enough; beat-based logic picks up from section 0
  }, [beatCount, isAutoScrolling, restartMusic]);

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

    const calculateTimeLeft = () => {
      const difference = +eventDate - +new Date();
      let timeLeftTemp = { days: 0, hours: 0, minutes: 0, seconds: 0 };
      if (difference > 0) {
        timeLeftTemp = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      setTimeLeft(timeLeftTemp);
    };

    const timer = setInterval(calculateTimeLeft, 1000);
    calculateTimeLeft();

    return () => {
      clearInterval(timer);
    };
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
      // Catat audio.currentTime sebagai titik masuk section — freeze otomatis saat audio pause
      sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;
      setSectionElapsed(0);
      setCurrentSectionIndex(nextIndex);
    } else {
      setIsAutoScrolling(false);
    }
  };

  // Instantly trigger first snap and initialize the musical reference beat when auto-scroll starts
  useEffect(() => {
    if (isAutoScrolling) {
      wasPausedRef.current = false;
      setLastSnapBeat(beatCount);
      sectionEntryAudioTimeRef.current = audioRef.current?.currentTime ?? 0;
      setSectionElapsed(0);
      setCurrentSectionIndex(0);
      if (!skipInitialSnapRef.current) {
        runSnapping();
      }
      skipInitialSnapRef.current = false; // consume and clear
    }
  }, [isAutoScrolling]);

  // Guard: saat musik di-pause, reset lastSnapBeat ke beatCount saat ini.
  // Efeknya: saat musik resume, auto-scroll menunggu interval penuh (beatsPerSnap)
  // sebelum pindah section — tidak langsung snap karena selisih beat yang terakumulasi.
  useEffect(() => {
    if (!isPlaying && isAutoScrolling) {
      setLastSnapBeat(beatCount);
    }
  }, [isPlaying]);

  // Blokir scroll manual (wheel + touchmove) saat auto-scroll aktif.
  // scrollTo() programmatic tidak trigger event ini, jadi runSnapping() tetap bekerja.
  useEffect(() => {
    const container = wrapperRef.current;
    if (!container || !isAutoScrolling) return;
    const block = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    container.addEventListener("wheel",     block, { passive: false });
    container.addEventListener("touchmove", block, { passive: false });
    return () => {
      container.removeEventListener("wheel",     block);
      container.removeEventListener("touchmove", block);
    };
  }, [isAutoScrolling]);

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

  // Audio-clock driven auto-scroll: triggers section snaps precisely on beat boundaries
  useEffect(() => {
    if (!isAutoScrolling || !isPlaying) {
      return;
    }

    // Per-section configurable pause (from animation-config.json).
    // Look up current section name by index, fall back to defaultPauseBeats.
    const sectionKey = SECTION_ORDER[currentSectionIndex] as SectionKey | undefined;
    const perSection = animConfig.scroll.perSectionPauseBeats as Record<string, number>;
    const SECTION_PAUSE = (sectionKey && perSection[sectionKey]) ?? animConfig.scroll.defaultPauseBeats;

    if (isPaused) {
      // Section still typing — hold and continuously reset the reference beat
      wasPausedRef.current = true;
      setLastSnapBeat(beatCount);
      return;
    }

    if (wasPausedRef.current) {
      // Typing just finished. Start the configurable pause from this beat.
      wasPausedRef.current = false;
      setLastSnapBeat(beatCount); // SECTION_PAUSE beats from now
      return;
    }

    // Wait SECTION_PAUSE beats — unified for both static and post-typing sections.
    if (beatCount - lastSnapBeat >= SECTION_PAUSE) {
      runSnapping();
      setLastSnapBeat(beatCount);
    }
  }, [beatCount, isAutoScrolling, isPlaying, lastSnapBeat, isPaused, currentSectionIndex]);

  const handleOpenInvitation = () => {
    if (ENABLE_WELCOME_SCREEN_CACHE) {
      localStorage.setItem("invitation_opened", "1");
    }
    setIsOpen(true);
    initializeAndPlay();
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
          <HeroIntroSection
            settings={settings}
            onAllDone={() => setIsAutoScrolling(true)}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            isAutoScrolling={isAutoScrolling}
            resetKey={sectionResetKey}
            audioTimeRef={audioTimeRef}
          />

          <HeroSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            timeLeft={timeLeft}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            audioTimeRef={audioTimeRef}
          />
          <LocationSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
          />
          <BrideGroomSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
          />
          <MomentSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            isAutoScrolling={isAutoScrolling}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
            audioTimeRef={audioTimeRef}
            sectionSnapAudioTimeRef={sectionSnapAudioTimeRef}
          />
          <RSVPSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            rsvp={rsvp}
            onRSVPChange={setRsvp}
            isVerified={isVerified}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
          />
          <WishesSection guest={guest} settings={settings} invitation={invitation} initialWishes={initialWishes} initialHasMore={initialHasMore} hasRSVP={!!rsvp} isVerified={isVerified} />
          <InvitationFooter onInView={() => setIsAutoScrolling(false)} />

          <AutoScrollControls
            isAutoScrolling={isAutoScrolling}
            autoScrollStopped={autoScrollStopped}
            setIsAutoScrolling={setIsAutoScrolling}
            stopAutoScroll={stopAutoScroll}
            restartAutoScroll={restartAutoScroll}
          />

          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} restartMusic={restartMusic} beatCount={beatCount} />
          <BottomNav
            onNavigate={handleNavigate}
            onSeekAudio={process.env.NODE_ENV === "development" ? handleSeekAudio : undefined}
          />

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
