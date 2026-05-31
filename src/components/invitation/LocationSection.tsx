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
}

function useTypewriter(text: string, speed = 75, startDelay = 80, trigger = false) {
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

export function LocationSection({ settings, invitation }: LocationSectionProps) {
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
  const isMapInView = useInView(mapRef, { once: false, amount: 0.4 });

  const quoteRef = useRef<HTMLElement>(null);
  const isQuoteInView = useInView(quoteRef, { once: false, amount: 0.4 });

  // Typewriter hooks for Location details
  const headerType = useTypewriter("Location", 80, 100, isMapInView);
  const btnType = useTypewriter("Lihat di google maps", 45, 150, headerType.done);

  // Typewriter hook for Quote details (30ms per character for smooth reading)
  const quoteText = "Setiap perjalanan memiliki cerita. Hari ini, kami ingin berbagi salah satu cerita terindah kami bersama orang-orang yang berarti.";
  const quoteType = useTypewriter(quoteText, 30, 200, isQuoteInView);

  return (
    <div id="acara" className="scroll-mt-20">
      {/* 1. Main Map Location Section */}
      <section ref={mapRef} className="bg-primary py-16 px-6 text-white text-center">
        <div className="max-w-md mx-auto space-y-8">

          {/* Header */}
          <div className="flex items-center gap-3 justify-start">
            <MapPin className="h-6 w-6 text-white stroke-[2]" />
            <h3 className="text-2xl font-bold text-white tracking-wide font-sans min-h-[2rem] flex items-center">
              <span>
                {headerType.displayed}
                {isMapInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </div>

          {/* Stable Google Maps iframe Container with Scroll Entrance */}
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={isMapInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
            transition={{ type: "spring", stiffness: 70, damping: 14 }}
            className="w-full"
          >
            <StableGoogleMap
              address={venue.address || "Cijujung, Sukaraja, Bogor Regency"}
              className="relative aspect-[1.6] w-full overflow-hidden rounded-3xl border border-white/10 bg-black/10 shadow-xl"
            />
          </motion.div>

          {/* Redirection Button with Scroll Entrance and Sequential Typewriter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isMapInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.15 }}
            className="flex justify-center pt-2"
          >
            <Button
              asChild
              className="font-bold rounded bg-primary-foreground text-primary cursor-pointer"
            >
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin className="h-4 w-4 text-primary fill-none animate-pulse" />
                <span>
                  {btnType.displayed}
                  {isMapInView && headerType.done && !btnType.done && <Cursor />}
                </span>
              </a>
            </Button>
          </motion.div>

        </div>
      </section>

      {/* 2. Grayscale Couple Quote Section */}
      <section ref={quoteRef} className="relative py-24 px-8 text-center text-white overflow-hidden">
        {/* Next.js Optimized Backdrop Image */}
        <div className="absolute inset-0 -z-10 select-none overflow-hidden">
          <Image
            src={bgImage}
            alt="Wedding Backdrop"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/65" />
        </div>

        <div className="max-w-md mx-auto space-y-6">
          {/* Quote text with custom Typewriter */}
          <p className="text-foreground font-serif italic text-sm sm:text-base leading-relaxed px-4 min-h-[5rem]">
            "{quoteType.displayed}
            {isQuoteInView && !quoteType.done && <Cursor />}"
          </p>

          {/* Dotted border split couple header with smooth scroll transition */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={(isQuoteInView && quoteType.done) ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex items-center justify-between gap-4 text-xs font-serif pt-6 w-full max-w-xs mx-auto text-foreground/60"
          >
            <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
            <span className="uppercase tracking-[0.2em] text-[10px] text-foreground/90 font-bold">
              {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
            </span>
            <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
