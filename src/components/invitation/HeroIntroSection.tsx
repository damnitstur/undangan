"use client";

import React from "react";
import Image from "next/image";

interface HeroIntroSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  settings: any;
}

export function HeroIntroSection({ settings }: HeroIntroSectionProps) {
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/fdbf49cbf3214553286e0d106d7740d6.jpg";

  return (
    <section
      id="hero"
      className="min-h-screen relative flex flex-col items-center justify-between text-center px-4 py-6 text-primary-foreground overflow-hidden"
    >
      {/* Static background image */}
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/45" />
      </div>

      {/* Top: "The wedding of" + names */}
      <div className="space-y-1.5 mt-2">
        <span className="font-mono text-sm tracking-wider text-primary-foreground/70 block">
          The wedding of
        </span>
        <h2 className="font-serif text-3xl tracking-[0.3em] uppercase text-primary-foreground drop-shadow-md">
          {settings.groom?.nickname || "Pria"}&amp;{settings.bride?.nickname || "Nita"}
        </h2>
      </div>

      {/* Spacer pushes bottom text down */}
      <div className="flex-1" />

      {/* Bottom: editorial headline + subtitle */}
      <div className="w-full text-left max-w-md space-y-0.5 mb-28">
        <h1 className="text-6xl font-bold tracking-tighter text-primary-foreground leading-none">
          a new
        </h1>
        <h1 className="text-6xl font-bold tracking-tighter text-primary leading-none">
          chapter
        </h1>
        <h1 className="text-6xl font-bold tracking-tighter text-primary-foreground leading-none">
          begins
        </h1>
        <p className="text-primary-foreground/75 pl-1 text-xs sm:text-sm font-medium tracking-wide pt-2">
          a story years in the making
        </p>
      </div>
    </section>
  );
}
