"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface LocationSectionProps {
  settings: any;
  invitation: any;
}

export function LocationSection({ settings, invitation }: LocationSectionProps) {
  // Retrieve venue details from first event or fall back to mock data
  const mainEvent = settings.events?.[0] || {};
  const venue = mainEvent.venue || {
    name: "Gedung Pernikahan",
    address: "Cijujung, Sukaraja, Bogor Regency, West Java, Indonesia",
    mapsUrl: "https://maps.google.com"
  };

  const bgImage = settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  return (
    <div id="acara" className="scroll-mt-20">
      {/* 1. Main Map Location Section */}
      <section className="bg-primary py-16 px-6 text-white text-center">
        <div className="max-w-md mx-auto space-y-8">

          {/* Header */}
          <div className="flex items-center gap-3 justify-start">
            <MapPin className="h-6 w-6 text-white stroke-[2]" />
            <h3 className="text-2xl font-bold text-white tracking-wide font-sans">
              Location
            </h3>
          </div>

          {/* Static Free Google Maps iframe Container */}
          <div className="relative aspect-[1.6] w-full bg-primary rounded overflow-hidden border border-border shadow-xl">
            <iframe
              src={`https://maps.google.com/maps?q=${encodeURIComponent(venue.address || "Cijujung, Sukaraja, Bogor Regency")}&t=&z=15&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full opacity-90 hover:opacity-100 transition-opacity duration-300"
            />
          </div>

          {/* Redirection Button */}
          <div className="flex justify-center pt-2">
            <Button
              asChild
              className="font-bold rounded bg-primary-foreground text-primary"
            >
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin className="h-4 w-4 text-primary fill-none" />
                <span>Lihat di google maps</span>
              </a>
            </Button>
          </div>

        </div>
      </section>

      {/* 2. Grayscale Couple Quote Section */}
      <section className="relative py-24 px-8 text-center text-white overflow-hidden">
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
          {/* Quote text */}
          <p className="text-primary-foreground font-serif italic text-sm sm:text-base leading-relaxed px-4">
            "Setiap perjalanan memiliki cerita. Hari ini, kami ingin berbagi salah satu cerita terindah kami bersama orang-orang yang berarti."
          </p>

          {/* Dotted border split couple header */}
          <div className="flex items-center justify-between gap-4 text-xs font-serif pt-6 w-full max-w-xs mx-auto text-primary-foreground/60">
            <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
            <span className="uppercase tracking-[0.2em] text-[10px] text-primary-foreground/90 font-bold">
              {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
            </span>
            <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
          </div>
        </div>
      </section>
    </div>
  );
}
