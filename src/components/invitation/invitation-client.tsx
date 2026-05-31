/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/purity, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import { AnimatePresence, motion } from "motion/react";
import staticText from "@/data/static-content.json";
import { ChevronDown, Pause } from "lucide-react";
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
import { BottomNav } from "./BottomNav";
import { MusicButton } from "./MusicButton";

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
    toggleMusic,
    initializeAndPlay,
  } = useAudioBeatDetector({
    musicUrl: "/untitled.mp3",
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

    // Jika ada seksi yang sedang mengetik teks, tahan scroll dan reset referensi waktu
    // agar seksi mendapat jatah waktu baca penuh setelah typewriter selesai
    if (isPaused) {
      setLastSnapBeat(beatCount);
      return;
    }

    // Interval snap dikunci ke subdivisi musikal:
    // fast (3x) = 4 beat (~2.3s), medium (2x) = 8 beat (~4.6s), slow (1x) = 12 beat (~7s)
    const beatsPerSnap = scrollSpeed === 2.6 ? 4 : scrollSpeed === 1.6 ? 8 : 12;

    if (beatCount - lastSnapBeat >= beatsPerSnap) {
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

  const speedLabel = scrollSpeed === 2.6 ? "3x" : scrollSpeed === 1.6 ? "2x" : "1x";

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
          />

          <HeroSection
            guest={guest}
            settings={settings}
            invitation={invitation}
            timeLeft={timeLeft}
            isPlaying={isPlaying}
            beatCount={beatCount}
            onRegisterPause={handleRegisterPause}
          />
          <LocationSection
            settings={settings}
            invitation={invitation}
            isPlaying={isPlaying}
            beatCount={beatCount}
            onRegisterPause={handleRegisterPause}
          />
          <BrideGroomSection settings={settings} invitation={invitation} onRegisterPause={handleRegisterPause} />
          <MomentSection settings={settings} invitation={invitation} onRegisterPause={handleRegisterPause} />
          <RSVPSection guest={guest} settings={settings} invitation={invitation} rsvp={rsvp} onRSVPChange={setRsvp} isVerified={isVerified} onRegisterPause={handleRegisterPause} />
          <WishesSection guest={guest} settings={settings} invitation={invitation} initialWishes={initialWishes} initialHasMore={initialHasMore} hasRSVP={!!rsvp} isVerified={isVerified} />
          <InvitationFooter />

          {/* Speed Options Pill — Slides up from above the speed badge */}
          <AnimatePresence>
            {isAutoScrolling && showSpeedPill && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                className="fixed bottom-[264px] right-6 sm:bottom-[192px] sm:right-6 z-40 flex flex-col items-center w-12 bg-white/5 border border-primary/25 rounded-3xl py-2 gap-1 shadow-lg backdrop-blur-sm overflow-hidden"
              >
                {([
                  { label: "3x", val: 2.6 },
                  { label: "2x", val: 1.6 },
                  { label: "1x", val: 0.85 },
                ] as const).map(({ label, val }) => (
                  <button
                    key={label}
                    onClick={(e) => {
                      e.stopPropagation();
                      setScrollSpeed(val);
                      setShowSpeedPill(false);
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 font-black text-[10px] cursor-pointer ${scrollSpeed === val
                      ? "bg-primary text-foreground"
                      : "hover:bg-white/10 text-foreground/80"
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Speed Badge — Only visible when actively scrolling */}
          {isAutoScrolling && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSpeedPill(!showSpeedPill);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="fixed bottom-[216px] right-[30px] sm:bottom-[144px] sm:right-[30px] z-40 h-9 w-9 rounded-full shadow-md bg-primary text-foreground font-black text-[10px] border border-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer"
              title="Change Scroll Speed"
            >
              {speedLabel}
            </button>
          )}

          {/* Auto-Scroll Play/Pause Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsAutoScrolling(!isAutoScrolling);
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            aria-label={isAutoScrolling ? "Pause Auto Scroll" : "Play Auto Scroll"}
            className="fixed bottom-[156px] right-6 sm:bottom-[84px] sm:right-6 z-40 h-12 w-12 rounded-full shadow-lg bg-primary-foreground/90 hover:bg-primary-foreground text-primary border border-primary/25 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            {isAutoScrolling ? (
              <span className="relative flex h-5 w-5 items-center justify-center">
                <Pause className="h-5 w-5" />
                <span className="absolute -inset-1 rounded-full bg-primary/30 opacity-75 animate-ping -z-10" />
              </span>
            ) : (
              <span className="relative flex h-5 w-5 items-center justify-center">
                <ChevronDown className="h-5 w-5 animate-bounce" />
              </span>
            )}
          </button>

          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} beatCount={beatCount} />
          <BottomNav />

          {/* Global Floating Metronome Debug absolute centered in the viewport */}
          <div className="fixed top-4 left-0 bg-black border border-green-500 px-2.5 py-4 z-[99] pointer-events-none shadow-2xl flex flex-col items-left gap-2 select-none min-w-[160px]">
            <div className="flex gap-4 text-2xl font-black ">
              {[1, 2, 3, 4].map((num) => {
                // UI tetap 1–4, internal 0-based: barBeat = (beatIndex % 4) + 1
                const barBeat = (beatCount % 4) + 1;
                const isActive = barBeat === num && isPlaying;
                return (
                  <span
                    key={num}
                    className={`transition-all duration-150 ${isActive
                      ? "text-green-500 text-2xl drop-shadow-[0_0_12px_rgba(234,179,8,0.8)]"
                      : "text-white scale-100 text-base"
                      }`}
                  >
                    {num}
                  </span>
                );
              })}
            </div>
            {isPaused && (
              <span className="text-xl font-bold tracking-widest uppercase animate-pulse">typing…</span>
            )}
            {/* Section Timer */}
            {isAutoScrolling && (
              <div className="mt-1 flex flex-col font-mono items-left gap-0.5 border-t border-white/10 pt-1.5 w-full">
                <span className="text-xl text-foreground uppercase tracking-widest font-bold">
                  {currentSectionId || "—"}
                </span>
                <span className={`text-xl font-black tabular-nums ${sectionElapsed >= 7000 ? "text-red-500 font-extrabold animate-pulse" : "text-green-400"
                  }`}>
                  {Math.floor(sectionElapsed / 1000)}.{String(Math.floor((sectionElapsed % 1000) / 100))}s
                </span>
                <span>
                  beat {beatCount}
                </span>
                <span ref={freqRef}>
                  0 Hz (0%)
                </span>
                <span ref={bpmRef}>
                  BPM: 103 (Timer)
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
