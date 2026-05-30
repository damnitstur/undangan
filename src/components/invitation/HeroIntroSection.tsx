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
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center px-4 text-foreground overflow-hidden"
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
      <div className="mt-6">
        <span className="font-mono text-sm tracking-wider text-foreground/70 block">
          The wedding of
        </span>
        <h2 className="font-serif text-3xl tracking-[0.3em] uppercase text-foreground drop-shadow-md">
          {settings.groom?.nickname || "Pria"}&amp;{settings.bride?.nickname || "Nita"}
        </h2>
      </div>
      <div className="flex-1" />
      <div className="w-full text-left max-w-md space-y-0.5 mb-36">
        <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-8">
          a new
        </h1>
        <h1 className="text-6xl font-bold tracking-tighter text-primary leading-none">
          chapter
        </h1>
        <h1 className="text-6xl font-bold tracking-tighter text-foreground leading-none">
          begins
        </h1>
        <p className="text-foreground/70 border-l-4 border-foreground/70 pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2">
          a story years in the making
        </p>
      </div>

    </section>
  );
}
