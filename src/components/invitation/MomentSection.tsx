/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { motion, useInView } from "motion/react";

interface GalleryImageProps {
  src: string;
  alt: string;
  className?: string;
}

function GalleryImage({ src, alt, className = "" }: GalleryImageProps) {
  return (
    <div className={`relative overflow-hidden rounded-3xl border border-white/10 group cursor-pointer ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 50vw, 33vw"
        className="object-cover grayscale contrast-[1.15] brightness-90 group-hover:scale-[1.03] group-hover:grayscale-0 transition-all duration-500"
      />
    </div>
  );
}

interface MomentSectionProps {
  settings: any;
  invitation: any;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  isPlaying?: boolean;
  beatCount?: number;
  detectedBpmRef?: React.RefObject<number>;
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

export function MomentSection({ settings, invitation, onRegisterPause, isPlaying = false, beatCount = 0, detectedBpmRef }: MomentSectionProps) {
  const galleries = settings.galleries || [];

  // Guarantee a minimum of 6 high-fidelity photos by combining database galleries with curated fallbacks
  const fallbackPhotos = [
    { id: "p1", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800", title: "Moments 1" },
    { id: "p2", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800", title: "Moments 2" },
    { id: "p3", imageUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800", title: "Moments 3" },
    { id: "p4", imageUrl: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=800", title: "Moments 4" },
    { id: "p5", imageUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800", title: "Moments 5" },
    { id: "p6", imageUrl: "https://images.unsplash.com/photo-1507504038482-76210f5c0f5a?w=800", title: "Moments 6" }
  ];

  let weddingPhotos = [...galleries];
  if (weddingPhotos.length < 6) {
    const needed = 6 - weddingPhotos.length;
    weddingPhotos = [...weddingPhotos, ...fallbackPhotos.slice(0, needed)];
  }

  const bgImage =
    settings.galleries?.[2]?.imageUrl ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1600";

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.15 });

  // ── Sync BPM ref → state on each beat (no ref reads during render) ───────────
  const [detectedBpm, setDetectedBpm] = useState(103.334);
  useEffect(() => {
    if (detectedBpmRef?.current && detectedBpmRef.current > 0) {
      setDetectedBpm(detectedBpmRef.current);
    }
  }, [beatCount]);
  const beatMs       = (60 / detectedBpm) * 1000;
  const eighthBeatMs = beatMs / 8;  // 1/8 beat per char
  const halfBeatMs   = beatMs / 2;  // 1/2 beat inter-phrase delay

  const headerType = useTypewriter("Our Moments", eighthBeatMs, halfBeatMs, isInView);

  useEffect(() => {
    if (isInView && !headerType.done) {
      onRegisterPause?.("moment-section", true);
    } else {
      onRegisterPause?.("moment-section", false);
    }
    return () => {
      onRegisterPause?.("moment-section", false);
    };
  }, [isInView, headerType.done, onRegisterPause]);

  return (
    <section
      ref={sectionRef}
      id="moment"
      className="h-full min-h-svh relative flex flex-col justify-start py-4 px-6 text-white overflow-hidden snap-start snap-always w-full"
    >
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Backdrop"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/80 z-0" />
      </div>

      <div className="max-w-md mx-auto space-y-8 w-full z-10">

        {/* 1. Section Header */}
        <motion.div
          className="flex items-center gap-3 justify-start"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Camera className="h-6 w-6 text-white stroke-[2]" />
          <h3 className="text-2xl font-bold text-white tracking-wide font-sans min-h-[2rem] flex items-center">
            <span>
              {headerType.displayed}
              {isInView && !headerType.done && <Cursor />}
            </span>
          </h3>
        </motion.div>

        {/* 2. Custom Mosaic Gallery Layout */}
        <div className="space-y-4 w-full">
          {/* Top Mosaic: 3 Photos in 2 Columns */}
          <div className="grid grid-cols-2 gap-4 w-full h-[320px]">
            {/* Kolom 1: 2 Landscape Photos Stacked Vertically */}
            <div className="flex flex-col gap-4 h-full">
              {weddingPhotos.slice(0, 2).map((pic: any, i: number) => (
                <motion.div
                  key={pic.id}
                  className="flex-1"
                  initial={{ opacity: 0, x: -30 }}
                  animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
                  transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 + i * 0.12 }}
                >
                  <GalleryImage
                    src={pic.imageUrl}
                    alt={pic.title || "Wedding Gallery"}
                    className="w-full h-full shadow-md"
                  />
                </motion.div>
              ))}
            </div>

            {/* Kolom 2: 1 Portrait Photo (Takes full height) */}
            {weddingPhotos.slice(2, 3).map((pic: any) => (
              <motion.div
                key={pic.id}
                className="h-full"
                initial={{ opacity: 0, x: 30 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.3 }}
              >
                <GalleryImage
                  src={pic.imageUrl}
                  alt={pic.title || "Wedding Gallery"}
                  className="h-full shadow-lg"
                />
              </motion.div>
            ))}
          </div>

          {/* Bottom Row: Scrollable Images */}
          <motion.div
            className="w-full overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory flex gap-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.4 }}
          >
            {weddingPhotos.slice(3).map((pic: any, idx: number) => {
              const widths = ["w-48", "w-56", "w-52", "w-60"];
              const cardWidth = pic.aspect || widths[idx % widths.length];
              return (
                <GalleryImage
                  key={pic.id}
                  src={pic.imageUrl}
                  alt={pic.title || "Wedding Gallery"}
                  className={`${cardWidth} h-48 snap-align-start shrink-0 shadow-lg`}
                />
              );
            })}
          </motion.div>
        </div>

      </div>
    </section>
  );
}
