/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Users } from "lucide-react";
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

interface ProfileCardProps {
  name: string;
  photoUrl: string;
  alt: string;
  parentLabel: string;
  fatherName?: string;
  motherName?: string;
}

function ProfileCard({
  name,
  photoUrl,
  alt,
  parentLabel,
  fatherName,
  motherName,
}: ProfileCardProps) {
  return (
    <div className="space-y-3">
      <GalleryImage
        src={photoUrl}
        alt={alt}
        className="w-full aspect-[0.75] shadow-md"
      />
      <div className="space-y-0.5 text-left text-white">
        <h4 className="text-base font-bold font-sans tracking-wide text-white leading-tight">
          {name}
        </h4>
        <p className="text-[10px] text-white/60 font-mono uppercase tracking-wider">
          {parentLabel}
        </p>
        {(fatherName || motherName) && (
          <p className="text-[10px] text-green-500 font-mono leading-relaxed">
            {fatherName} &amp; {motherName}
          </p>
        )}
      </div>
    </div>
  );
}

interface BrideGroomSectionProps {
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

export function BrideGroomSection({ settings, invitation, onRegisterPause, isPlaying = false, beatCount = 0, detectedBpmRef }: BrideGroomSectionProps) {
  const bgImage =
    settings.galleries?.[1]?.imageUrl ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  // Create profiles array completely DRY
  const profiles = [
    {
      id: "groom",
      name: settings.groom?.name || "Pria Ganteng",
      photoUrl: settings.groom?.photoUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500",
      alt: "Groom Portrait",
      parentLabel: invitation.mempelai.groomParentLabel || "anak pungut dari",
      fatherName: settings.groom?.fatherName,
      motherName: settings.groom?.motherName,
    },
    {
      id: "bride",
      name: settings.bride?.name || "Tipu daya wanita",
      photoUrl: settings.bride?.photoUrl || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500",
      alt: "Bride Portrait",
      parentLabel: invitation.mempelai.brideParentLabel || "anak kedua dari",
      fatherName: settings.bride?.fatherName,
      motherName: settings.bride?.motherName,
    }
  ];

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

  const headerType = useTypewriter("Bride & Groom", eighthBeatMs, halfBeatMs, isInView);
  const line1 = useTypewriter("Two Hearts", eighthBeatMs, halfBeatMs, headerType.done);
  const line2 = useTypewriter("One Journey", eighthBeatMs, halfBeatMs, line1.done);

  useEffect(() => {
    const shouldPause = (isInView && !headerType.done) || (isInView && !line2.done);
    onRegisterPause?.("bride-groom-section", shouldPause);
    return () => {
      onRegisterPause?.("bride-groom-section", false);
    };
  }, [isInView, headerType.done, line2.done, onRegisterPause]);

  return (
    <section
      ref={sectionRef}
      id="mempelai"
      className="h-full min-h-svh relative flex flex-col justify-between py-2.5 px-6 text-white overflow-hidden snap-start snap-always w-full"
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
        <div className="absolute inset-0 bg-black/75 z-0" />
      </div>

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col py-2.5 gap-6 z-10">

        {/* 1. Section Header */}
        <motion.div
          className="flex items-center gap-3 justify-start mt-2"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Users className="h-6 w-6 text-white stroke-[2]" />
          <h3 className="text-xl font-bold text-white tracking-wide font-sans min-h-[1.75rem] flex items-center">
            <span>
              {headerType.displayed}
              {isInView && !headerType.done && <Cursor />}
            </span>
          </h3>
        </motion.div>

        {/* 2. Groom & Bride detailed portraits & bio details */}
        <div className="grid grid-cols-2 gap-5 w-full">
          {profiles.map((profile, i) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, y: 28 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.15 + i * 0.1 }}
            >
              <ProfileCard
                name={profile.name}
                photoUrl={profile.photoUrl}
                alt={profile.alt}
                parentLabel={profile.parentLabel}
                fatherName={profile.fatherName}
                motherName={profile.motherName}
              />
            </motion.div>
          ))}
        </div>

        {/* 3. Dotted border split couple header */}
        <motion.div
          className="flex items-center justify-between gap-4 text-xs font-serif py-1 w-full max-w-xs mx-auto text-white/50"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
        >
          <span className="flex-1 border-b border-dotted border-white/20 h-1"></span>
          <span className="uppercase tracking-[0.2em] text-[10px] text-white/80 font-bold">
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </span>
          <span className="flex-1 border-b border-dotted border-white/20 h-1"></span>
        </motion.div>

        {/* 4. Typewriter Bottom Text like in Hero */}
        <div className="w-full text-left pt-2">
          <h1 className="text-6xl font-bold tracking-tighter text-white leading-none min-h-[3.75rem]">
            {line1.displayed}
            {headerType.done && !line1.done && <Cursor />}
          </h1>
          <h1 className="text-6xl font-bold tracking-tighter text-primary leading-none min-h-[3.75rem]">
            {line2.displayed}
            {line1.done && !line2.done && <Cursor />}
          </h1>
        </div>

      </div>
    </section>
  );
}
