"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { StableGoogleMap } from "./StableMap";
import { motion, useInView } from "motion/react";

interface LocationSectionProps {
  settings: any;
  invitation: any;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
}

function useTypewriter(text: string, speed = 65, startDelay = 80, trigger = false) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!trigger) {
      setDisplayed("");
      setDone(false);
      return;
    }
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
  }, [trigger]);

  return { displayed, done };
}

function Cursor() {
  return (
    <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />
  );
}

export function LocationSection({ settings, invitation, onRegisterPause }: LocationSectionProps) {
  // Retrieve venue details from first event or fall back to mock data
  const mainEvent = settings.events?.[0];

  const venue = useMemo(() => {
    return mainEvent?.venue || {
      name: "Gedung Pernikahan",
      address: "Cijujung, Sukaraja, Bogor Regency, West Java, Indonesia",
      mapsUrl: "https://maps.google.com",
    };
  }, [mainEvent?.venue]);

  const bgImage = settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  const mapRef = useRef<HTMLElement>(null);
  const isMapInView = useInView(mapRef, { once: false, amount: 0.15 });

  const quoteRef = useRef<HTMLElement>(null);
  const isQuoteInView = useInView(quoteRef, { once: false, amount: 0.15 });

  // Typewriter hooks for Location details
  const headerType = useTypewriter("Location", 80, 100, isMapInView);
  const btnType = useTypewriter("Lihat di google maps", 45, 150, headerType.done);

  // Typewriter hook for Quote details (30ms per character for smooth reading)
  const quoteText = "Setiap perjalanan memiliki cerita. Hari ini, kami ingin berbagi salah satu cerita terindah kami bersama orang-orang yang berarti.";
  const quoteType = useTypewriter(quoteText, 30, 200, isQuoteInView);

  useEffect(() => {
    const shouldPause = (isMapInView && !btnType.done) || (isQuoteInView && !quoteType.done);
    onRegisterPause?.("location-section", shouldPause);
    return () => {
      onRegisterPause?.("location-section", false);
    };
  }, [isMapInView, btnType.done, isQuoteInView, quoteType.done, onRegisterPause]);

  return (
    <section
      id="acara"
      ref={mapRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center text-white overflow-hidden snap-start snap-always w-full"
    >
      {/* 1. Map Block (Top Half) with bg-primary */}
      <div className="bg-primary flex-1 flex flex-col justify-center items-center py-6 px-6 w-full z-10">
        <div className="w-full max-w-md space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3 justify-center">
            <MapPin className="h-5 w-5 text-white stroke-[2]" />
            <h3 className="text-xl font-bold text-white tracking-wide font-sans min-h-[1.75rem] flex items-center">
              <span>
                {headerType.displayed}
                {isMapInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </div>

          {/* Stable Google Maps iframe Container with Scroll Entrance */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isMapInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 70, damping: 14 }}
            className="w-full"
          >
            <StableGoogleMap
              address={venue.address || "Cijujung, Sukaraja, Bogor Regency"}
              className="relative aspect-[1.75] w-full overflow-hidden rounded-3xl border border-white/10 bg-black/10 shadow-xl"
            />
          </motion.div>

          {/* Redirection Button with Scroll Entrance and Sequential Typewriter */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={isMapInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.12 }}
            className="flex justify-center"
          >
            <Button
              asChild
              className="font-bold rounded-full bg-primary-foreground text-primary cursor-pointer px-6 py-2.5 h-auto text-xs"
            >
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin className="h-3.5 w-3.5 text-primary fill-none animate-pulse" />
                <span>
                  {btnType.displayed}
                  {isMapInView && headerType.done && !btnType.done && <Cursor />}
                </span>
              </a>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* 2. Couple Quote Block (Bottom Half) with Background Image */}
      <div className="relative flex-1 flex flex-col justify-center items-center py-6 px-6 w-full overflow-hidden z-10 border-t border-white/10">
        {/* Backdrop Image only inside the Quote block wrapper */}
        <div className="absolute inset-0 -z-10 select-none overflow-hidden">
          <Image
            src={bgImage}
            alt="Wedding Backdrop"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/65 z-0" />
        </div>

        <div ref={quoteRef as any} className="space-y-4 pb-2 w-full max-w-md z-10">
          {/* Quote text with custom Typewriter */}
          <p className="text-white/95 font-serif italic text-xs sm:text-sm leading-relaxed px-4 min-h-[4.5rem]">
            "{quoteType.displayed}
            {isQuoteInView && !quoteType.done && <Cursor />}"
          </p>

          {/* Dotted border split couple header with smooth scroll transition */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={(isQuoteInView && quoteType.done) ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex items-center justify-between gap-4 text-[10px] font-serif w-full max-w-xs mx-auto text-white/50"
          >
            <span className="flex-1 border-b border-dotted border-white/20 h-1"></span>
            <span className="uppercase tracking-[0.2em] text-[9px] text-white/80 font-bold">
              {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
            </span>
            <span className="flex-1 border-b border-dotted border-white/20 h-1"></span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
