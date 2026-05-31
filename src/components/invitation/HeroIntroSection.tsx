/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import Image from "next/image";

interface HeroIntroSectionProps {
  settings: any;
  onAllDone?: () => void;
  isPlaying?: boolean;
  beatCount?: number;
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

export function HeroIntroSection({
  settings,
  onAllDone,
  isPlaying = false,
  beatCount = 0,
}: HeroIntroSectionProps) {
  const bgImage =
    settings.galleries?.[0]?.imageUrl ||
    "https://uleman.villapuncak.store/images/sample/d5ca4b67089b4808b6c79535a67aae03.jpg";
  const groomName = settings.groom?.nickname || "Pria";
  const brideName = settings.bride?.nickname || "Nita";
  const coupleName = `${groomName} & ${brideName}`;

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  const [isFirstTime, setIsFirstTime] = useState(true);

  // Typewriter speeds and start delays locked perfectly to a calm, relaxed musical pacing (1/8 beat = 72.6ms, 1 beat = 580ms)
  const initialDelay = isFirstTime ? 2320 : 0;
  const label = useTypewriter("The wedding of", 72.6, initialDelay, isInView); // 2320ms = 4 beats (1 Bar) music breathing space only on first load
  const name = useTypewriter(coupleName, 72.6, 580, label.done); // 580ms = 1 beat delay
  const topDone = label.done && name.done;

  const [showBottom, setShowBottom] = useState(false);



  useEffect(() => {
    if (!isInView) {
      setShowBottom(false);
    }
  }, [isInView]);

  const line1 = useTypewriter("a new", 72.6, 580, showBottom); // 580ms = 1 beat delay
  const line2 = useTypewriter("chapter", 72.6, 290, line1.done); // 290ms = 1/2 beat delay
  const line3 = useTypewriter("begins", 72.6, 290, line2.done); // 290ms = 1/2 beat delay
  const tagline = useTypewriter("a story years in the making", 72.6, 580, line3.done); // 580ms = 1 beat delay

  // Fire onAllDone once tagline finishes
  const onAllDoneCalledRef = useRef(false);
  useEffect(() => {
    if (tagline.done) {
      setIsFirstTime(false);
      if (!onAllDoneCalledRef.current) {
        onAllDoneCalledRef.current = true;
        onAllDone?.();
      }
    }
    if (!isInView) {
      onAllDoneCalledRef.current = false;
    }
  }, [tagline.done, isInView]);

  const slideUp = (triggered: boolean) => ({
    initial: { opacity: 0, y: 28 },
    animate: (isInView && triggered) ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: 0.58, ease: "easeOut" as const }, // 0.58s = 1 beat duration
  });

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="h-full min-h-svh relative flex flex-col items-center justify-between text-center px-4 text-foreground overflow-hidden snap-start snap-always"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Base overlay: transitions from pure black to dark clear locked to 2 beat duration (1.16s) */}
        <motion.div
          initial={{ backgroundColor: "rgba(0, 0, 0, 1.0)" }}
          animate={{
            backgroundColor: (isInView && topDone) ? "rgba(0, 0, 0, 0.45)" : "rgba(0, 0, 0, 1.0)"
          }}
          transition={{ duration: 1.16, ease: "easeInOut" }}
          className="absolute inset-0 z-0"
        />
        {/* Intro typewriter overlay: fades out locked to 3 beat duration (1.74s) */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={topDone ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 1.74, ease: "easeInOut" }}
          className="absolute inset-0 bg-black/88 z-10 pointer-events-none"
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isInView ? 1 : 0 }}
        transition={{ duration: 0.58, ease: "easeInOut" }} // 1 beat transition
        className="w-full h-full flex flex-col items-center justify-between flex-1 relative z-20 pointer-events-none"
      >
        <motion.div
          initial={{ y: "38vh" }}
          animate={{ y: (isInView && topDone) ? 0 : "38vh" }}
          transition={{ duration: 0.58, ease: "easeOut" }} // 1 beat slide
          onAnimationComplete={() => { if (topDone && isInView) setShowBottom(true); }}
          className="mt-6 pointer-events-auto"
        >
          {/* Main Couple Name remains static and peaceful (no blinking pulsing) */}
          <span className="font-mono text-sm tracking-wider text-foreground/70 block min-h-[1.25rem]">
            {label.displayed}
            {isInView && !label.done && <Cursor />}
          </span>
          <h2 className="font-serif text-3xl tracking-[0.3em] uppercase text-foreground drop-shadow-md min-h-[2.5rem]">
            {name.displayed}
            {label.done && !name.done && <Cursor />}
          </h2>
        </motion.div>

        <div className="flex-1" />

        <div className="w-full text-left max-w-md space-y-0.5 mb-36 pointer-events-auto">
          {/* Tagline block remains static and peaceful (no blinking pulsing) */}
          <motion.h1
            {...slideUp(showBottom)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-8"
          >
            {line1.displayed}
            {showBottom && !line1.done && <Cursor />}
          </motion.h1>

          <motion.h1
            {...slideUp(line1.done)}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            {line2.displayed}
            {line1.done && !line2.done && <Cursor />}
          </motion.h1>

          <motion.h1
            {...slideUp(line2.done)}
            className="text-6xl font-bold tracking-tighter text-foreground leading-none"
          >
            {line3.displayed}
            {line2.done && !line3.done && <Cursor />}
          </motion.h1>
          <motion.p
            {...slideUp(line3.done)}
            className="text-foreground/70 border-l-4 border-foreground/70 pl-2.5 text-xs sm:text-sm font-medium tracking-wide py-2"
          >
            {tagline.displayed}
          </motion.p>
        </div>
      </motion.div>


    </section>
  );
}

