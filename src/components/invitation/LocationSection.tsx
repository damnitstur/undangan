"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { GoogleMapsEmbed } from "@next/third-parties/google";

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
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <div id="acara" className="scroll-mt-20">
      {/* 1. Main Map Location Section */}
      <section className="bg-[#5c5246] py-16 px-6 text-white text-center">
        <div className="max-w-md mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex items-center gap-3 justify-start">
            <MapPin className="h-6 w-6 text-white stroke-[2]" />
            <h3 className="text-2xl font-bold text-white tracking-wide font-sans">
              Location
            </h3>
          </div>

          {/* Interactive Google Maps Embedding Container */}
          <div className="relative aspect-[1.6] w-full bg-[#e5e7eb] rounded-3xl overflow-hidden border border-white/10 shadow-xl">
            {apiKey ? (
              <GoogleMapsEmbed
                apiKey={apiKey}
                height="100%"
                width="100%"
                mode="place"
                q={venue.address}
                style="border: 0; width: 100%; height: 100%;"
              />
            ) : (
              // High-fidelity standard embed map fallback with zero API key warnings
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(venue.address)}&t=&z=15&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full opacity-90 hover:opacity-100 transition-opacity duration-300"
              />
            )}
          </div>

          {/* Redirection Button */}
          <div className="flex justify-center pt-2">
            <a
              href={venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-stone-100 text-stone-850 font-bold py-3.5 px-8 rounded-full shadow-md transition-all duration-300 hover:scale-[1.03] active:scale-97 flex items-center justify-center gap-2 text-xs tracking-wider cursor-pointer font-sans"
            >
              <MapPin className="h-4 w-4 text-stone-850 fill-none" />
              <span>Lihat di google maps</span>
            </a>
          </div>

        </div>
      </section>

      {/* 2. Grayscale Couple Quote Section */}
      <section className="relative py-24 px-8 text-center text-white overflow-hidden">
        {/* Grayscale backdrop */}
        <div 
          className="absolute inset-0 bg-cover bg-center grayscale contrast-125 brightness-[0.35] -z-10"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.85)), url(${bgImage})`
          }}
        />

        <div className="max-w-md mx-auto space-y-6">
          {/* Quote text */}
          <p className="text-stone-100 font-serif italic text-sm sm:text-base leading-relaxed px-4">
            "Setiap perjalanan memiliki cerita. Hari ini, kami ingin berbagi salah satu cerita terindah kami bersama orang-orang yang berarti."
          </p>

          {/* Dotted border split couple header */}
          <div className="flex items-center justify-between gap-4 text-xs font-serif pt-6 w-full max-w-xs mx-auto text-stone-400">
            <span className="flex-1 border-b border-dotted border-stone-400 h-1"></span>
            <span className="uppercase tracking-[0.2em] text-[10px] text-stone-300 font-bold">
              {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
            </span>
            <span className="flex-1 border-b border-dotted border-stone-400 h-1"></span>
          </div>
        </div>
      </section>
    </div>
  );
}
