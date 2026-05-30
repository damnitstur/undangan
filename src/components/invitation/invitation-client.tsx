"use client";

import { useEffect, useState, useRef } from "react";
import { trackVisit } from "@/lib/actions/analytics";
import staticText from "@/data/static-content.json";

import { WelcomeScreen } from "./WelcomeScreen";
import { HeroIntroSection } from "./HeroIntroSection";
import { HeroSection } from "./HeroSection";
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
  initialRSVP,
  isVerified,
}: {
  guest: any;
  settings: any;
  initialWishes: any[];
  initialRSVP: any | null;
  isVerified: boolean;
}) {
  const { invitation } = staticText;
  const [isOpen, setIsOpen] = useState(true); // DEV: skip welcome screen
  const [isPlaying, setIsPlaying] = useState(false);
  const [rsvp, setRsvp] = useState<any | null>(initialRSVP);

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

  // RENDER
  return (
    <>
      {!isOpen ? (
        <WelcomeScreen
          guest={guest}
          settings={settings}
          invitation={invitation}
          onOpen={handleOpenInvitation}
        />
      ) : (
        <>
          <div className='h-dvh relative overflow-x-hidden min-h-dvh'>
            <HeroIntroSection settings={settings} />
            <HeroSection guest={guest} settings={settings} invitation={invitation} timeLeft={timeLeft} />
            <LocationSection settings={settings} invitation={invitation} />
            <MomentSection settings={settings} invitation={invitation} />
            <RSVPSection guest={guest} settings={settings} invitation={invitation} rsvp={rsvp} onRSVPChange={setRsvp} isVerified={isVerified} />
            <WishesSection guest={guest} settings={settings} invitation={invitation} initialWishes={initialWishes} hasRSVP={!!rsvp} isVerified={isVerified} />
            <InvitationFooter />
            <MusicButton isPlaying={isPlaying} toggleMusic={toggleMusic} />
            <BottomNav />
          </div>
        </>
      )}
    </>
  );
}
