/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/purity, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import { AnimatePresence } from "motion/react";
import staticText from "@/data/static-content.json";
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
  const [scrollSpeed, setScrollSpeed] = useState(0.85);
  const [showSpeedPill, setShowSpeedPill] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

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
    musicUrl: "/audio-proxy/untitled.mp3",
    loop: settings.music?.[0]?.loop ?? true,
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
  const [currentSectionId, setCurrentSectionId] = useState("");

  // Active pause registry: seksi melapor sedang mengetik teks
  const [activePauses, setActivePauses] = useState<Record<string, boolean>>({});
  const isPaused = Object.values(activePauses).some(Boolean);

  // useCallback memastikan referensi fungsi stabil antar render,
  // sehingga child useEffect tidak re-trigger saat parent re-render
  const handleRegisterPause = useCallback((id: string, paused: boolean) => {
    setActivePauses((prev) => ({ ...prev, [id]: paused }));
  }, []);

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
      setCurrentSectionId(nextEl.id || `section-${nextIndex}`);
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
      setCurrentSectionId("intro");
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

    // Interval snap dikunci ke subdivisi musikal:
    // fast (3x) = 4 beat (~2.3s), medium (2x) = 8 beat (~4.6s), slow (1x) = 12 beat (~7s)
    const beatsPerSnap = scrollSpeed === 2.6 ? 4 : scrollSpeed === 1.6 ? 8 : 12;

    if (isPaused) {
      // Section still typing — hold and continuously reset the reference beat
      wasPausedRef.current = true;
      setLastSnapBeat(beatCount);
      return;
    }

    if (wasPausedRef.current) {
      // Effects JUST finished (isPaused: true → false transition).
      // Give exactly 1 beat of breathing room, then snap on the very next beat.
      wasPausedRef.current = false;
      setLastSnapBeat(beatCount - beatsPerSnap + 1);
      return;
    }

    // Normal interval-based scroll for sections with no registered pause.
    // Cap at 4 beats max so static sections don't stall for the full beatsPerSnap interval.
    const noHoldBeats = Math.min(beatsPerSnap, 4);
    if (beatCount - lastSnapBeat >= noHoldBeats) {
      runSnapping();
      setLastSnapBeat(beatCount);
    }
  }, [beatCount, isAutoScrolling, isPlaying, scrollSpeed, lastSnapBeat, isPaused]);

  // Collapse speed pill when auto-scroll stops
  useEffect(() => {
    if (!isAutoScrolling) {
      setShowSpeedPill(false);
    }
  }, [isAutoScrolling]);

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
            detectedBpmRef={detectedBpmRef}
          />

          <HeroSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            timeLeft={timeLeft}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpmRef={detectedBpmRef}
            onRegisterPause={handleRegisterPause}
          />
          <LocationSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpmRef={detectedBpmRef}
            onRegisterPause={handleRegisterPause}
          />
          <BrideGroomSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpmRef={detectedBpmRef}
            onRegisterPause={handleRegisterPause}
          />
          <MomentSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            beatCount={beatCount}
            detectedBpmRef={detectedBpmRef}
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
            detectedBpmRef={detectedBpmRef}
            onRegisterPause={handleRegisterPause}
          />
          <WishesSection guest={guest} settings={settings} invitation={invitation} initialWishes={initialWishes} initialHasMore={initialHasMore} hasRSVP={!!rsvp} isVerified={isVerified} />
          <InvitationFooter onInView={() => setIsAutoScrolling(false)} />

          <AutoScrollControls
            isAutoScrolling={isAutoScrolling}
            setIsAutoScrolling={setIsAutoScrolling}
            scrollSpeed={scrollSpeed}
            setScrollSpeed={setScrollSpeed}
            showSpeedPill={showSpeedPill}
            setShowSpeedPill={setShowSpeedPill}
          />

          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} beatCount={beatCount} />
          <BottomNav />

          {/* [DEBUG ONLY] Hapus sebelum production */}
          <DebugMetronome
            beatCount={beatCount}
            isPlaying={isPlaying}
            isPaused={isPaused}
            isAutoScrolling={isAutoScrolling}
            currentSectionId={currentSectionId}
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
