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
  const [sectionResetKey, setSectionResetKey] = useState(0);
  const triggerReset = () => setSectionResetKey(k => k + 1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [navToast, setNavToast] = useState(false); // brief alert when nav clicked during auto-scroll

  // ── Audio config from animation-config.json ─────────────────────────────
  // Edit src/data/animation-config.json to change BPM / beat offset.
  // bpm: 0 = auto-detect, or set exact value from FL Studio.
  const AUDIO_BPM         = animConfig.audio.bpm;        // e.g. 103 | 0 = auto
  const AUDIO_BEAT_OFFSET = animConfig.audio.beatOffset;  // seconds to beat 1

  // Consume our dynamically-detected beat/BPM custom hook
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
  } = useAudioBeatDetector({
    musicUrl: "/audio-proxy/click_103bpm_4-4time_301beats_BrBnD7.mp3",
    loop: settings.music?.[0]?.loop ?? true,
    manualBpm: AUDIO_BPM,
    beatOffset: AUDIO_BEAT_OFFSET,
  });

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
  // Tracks whether a pause was active last beat-tick — used to detect the
  // isPaused true→false edge so we can snap immediately when effects finish.
  const wasPausedRef = useRef(false);

  // Debug: timer per-section — berbasis audio.currentTime agar otomatis freeze saat audio pause
  const sectionEntryAudioTimeRef = useRef<number>(0);
  const [sectionElapsed, setSectionElapsed] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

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

  // Nav handler: if auto-scroll is ON, show a toast and do nothing.
  // User must stop auto-scroll before navigating manually.
  const navToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleNavigate = useCallback((targetId: string) => {
    if (isAutoScrolling) {
      setNavToast(true);
      if (navToastTimerRef.current) clearTimeout(navToastTimerRef.current);
      navToastTimerRef.current = setTimeout(() => setNavToast(false), 2500);
      return;
    }
    const container = wrapperRef.current;
    const el = document.getElementById(targetId);
    if (container && el) {
      container.scrollTo({ top: el.offsetTop, behavior: "smooth" });
      triggerReset();
    }
  }, [isAutoScrolling]);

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
      runSnapping();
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
          />

          <HeroSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            timeLeft={timeLeft}
            isPlaying={isPlaying}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
          />
          <LocationSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
          />
          <BrideGroomSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
          />
          <MomentSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            detectedBpm={detectedBpm}
            onRegisterPause={handleRegisterPause}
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
            setIsAutoScrolling={setIsAutoScrolling}
          />

          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} beatCount={beatCount} />
          <BottomNav onNavigate={handleNavigate} />

          {/* Nav toast: appears when user taps nav during auto-scroll */}
          <div
            style={{
              position: "fixed",
              bottom: navToast ? "108px" : "80px",
              left: "50%",
              transform: "translateX(-50%)",
              opacity: navToast ? 1 : 0,
              pointerEvents: "none",
              transition: "opacity 0.3s ease, bottom 0.3s ease",
              zIndex: 60,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(8px)",
              borderRadius: "999px",
              padding: "8px 18px",
              color: "white",
              fontSize: "13px",
              whiteSpace: "nowrap",
              letterSpacing: "0.02em",
            }}
          >
            Auto scroll aktif — nonaktifkan dulu
          </div>

          {/* [DEBUG ONLY] Hapus sebelum production */}
          <DebugMetronome
            beatCount={beatCount}
            isPlaying={isPlaying}
            isPaused={isPaused}
            isAutoScrolling={isAutoScrolling}
            currentSectionId={SECTION_ORDER[currentSectionIndex] ?? "—"}
            sectionElapsed={sectionElapsed}
            freqRef={freqRef}
            bpmRef={bpmRef}
            bpmConfRef={bpmConfRef}
          />
        </div>
      )}
    </>
  );
}
