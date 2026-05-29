"use client";

import { useEffect, useState, useRef } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import staticText from "@/data/static-content.json";
import { AnimatePresence, motion } from "framer-motion";

import { WelcomeScreen } from "./WelcomeScreen";
import { HeroSection } from "./HeroSection";
import { MomentSection } from "./MomentSection";
import { LocationSection } from "./LocationSection";
import { RSVPSection } from "./RSVPSection";
import { WishesSection } from "./WishesSection";
import { BottomNav } from "./BottomNav";
import { MusicButton } from "./MusicButton";

export function InvitationClient({
  guest,
  settings,
  initialWishes,
}: {
  guest: any;
  settings: any;
  initialWishes: any[];
}) {
  const { invitation } = staticText;
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Audio setup
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicUrl = settings.music?.[0]?.fileUrl || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

  // Countdown timer setup
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const eventDate = settings.events?.[0]?.date ? new Date(settings.events[0].date) : new Date(Date.now() + 864000000);

  useEffect(() => {
    // Log visit
    if (guest && guest.slug) {
      trackVisit(guest.slug, navigator.userAgent);
    }

    // Countdown logic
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

  const handleOpenInvitation = () => {
    setIsOpen(true);
    // Play audio
    const audio = new Audio(musicUrl);
    audio.loop = settings.music?.[0]?.loop ?? true;
    audio.play().then(() => {
      audioRef.current = audio;
      setIsPlaying(true);
    }).catch((err) => {
      console.warn("Autoplay was blocked by browser", err);
    });
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      });
    }
  };

  // RENDER WITH PREMIUM TRANSITIONS
  return (
    <AnimatePresence mode="wait">
      {!isOpen ? (
        <WelcomeScreen
          key="welcome"
          guest={guest}
          settings={settings}
          invitation={invitation}
          onOpen={handleOpenInvitation}
        />
      ) : (
        <>
          <motion.div
            key="main-invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="min-h-screen font-sans relative overflow-x-hidden pb-24"
          >
          {/* Background Floating Elements */}
          <div className="absolute top-10 right-0 h-64 w-64 bg-pink-100/30 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute bottom-20 left-0 h-80 w-80 bg-rose-100/40 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '10s' }} />

          {/* Floating Audio Controller */}
          <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} />

          {/* Hero Section */}
          <HeroSection settings={settings} invitation={invitation} timeLeft={timeLeft} />

          {/* Location / Events Section */}
          <LocationSection settings={settings} invitation={invitation} />

          {/* Moment Section (Mempelai + Timeline + Gallery) */}
          <MomentSection settings={settings} invitation={invitation} />

          {/* RSVP Section (Digital Gifts + RSVP) */}
          <RSVPSection guest={guest} settings={settings} invitation={invitation} />

          {/* Guestbook Wishes Section */}
          <WishesSection guest={guest} settings={settings} invitation={invitation} initialWishes={initialWishes} />

          </motion.div>

          {/* Interactive Bottom Nav */}
          <BottomNav />
        </>
      )}
    </AnimatePresence>
  );
}
