"use client";

import { useEffect, useState, useRef } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import { AnimatePresence, motion } from "motion/react";
import staticText from "@/data/static-content.json";
import { ChevronDown, Pause } from "lucide-react";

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [rsvp, setRsvp] = useState<any | null>(initialRSVP);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(0.85);
  const [showSpeedPill, setShowSpeedPill] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Set ke false jika ingin selalu menampilkan welcome screen setiap kali reload (sangat membantu saat development)
  // Set ke true jika ingin mengaktifkan cache localStorage kembali
  const ENABLE_WELCOME_SCREEN_CACHE = false;

  // Skip welcome screen jika sudah pernah dibuka sebelumnya
  useEffect(() => {
    if (!ENABLE_WELCOME_SCREEN_CACHE) return;
    const hasOpened = localStorage.getItem("invitation_opened");
    if (hasOpened) setIsOpen(true);
  }, []);

  // Audio setup
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicUrl = settings.music?.[0]?.fileUrl || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

  // Countdown timer setup
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const eventDate = settings.events?.[0]?.date ? new Date(settings.events[0].date) : new Date(Date.now() + 864000000);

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
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Auto-scroll logic — snaps section-by-section at a luxury pace to match CSS scroll snapping
  useEffect(() => {
    if (!isAutoScrolling) {
      return;
    }

    const getSlideDuration = (speed: number) => {
      if (speed === 2.6) return 2500; // 3x
      if (speed === 1.6) return 4500; // 2x
      return 7000; // 1x (0.85)
    };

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
      } else {
        setIsAutoScrolling(false);
      }
    };

    const duration = getSlideDuration(scrollSpeed);
    const interval = setInterval(runSnapping, duration);

    return () => clearInterval(interval);
  }, [isAutoScrolling, scrollSpeed]);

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
    const audio = new Audio(musicUrl);
    audio.loop = settings.music?.[0]?.loop ?? true;
    audioRef.current = audio; // Assign before play() to prevent race condition
    audio.play().then(() => {
      setIsPlaying(true);
    }).catch((err) => {
      console.warn("Autoplay was blocked by browser", err);
      audioRef.current = null;
    });
  };

  const toggleMusic = () => {
    if (!audioRef.current) {
      const audio = new Audio(musicUrl);
      audio.loop = settings.music?.[0]?.loop ?? true;
      audioRef.current = audio;
      audio.play().then(() => setIsPlaying(true)).catch((err) => {
        console.warn("Autoplay blocked:", err);
      });
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true));
    }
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
          <HeroIntroSection settings={settings} onAllDone={() => setIsAutoScrolling(true)} />
          <HeroSection guest={guest} settings={settings} invitation={invitation} timeLeft={timeLeft} />
          <LocationSection settings={settings} invitation={invitation} />
          <BrideGroomSection settings={settings} invitation={invitation} />
          <MomentSection settings={settings} invitation={invitation} />
          <RSVPSection guest={guest} settings={settings} invitation={invitation} rsvp={rsvp} onRSVPChange={setRsvp} isVerified={isVerified} />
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

          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} />
          <BottomNav />
        </div>
      )}
    </>
  );
}
