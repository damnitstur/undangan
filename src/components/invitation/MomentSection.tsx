"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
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
    <div className="space-y-4">
      <GalleryImage
        src={photoUrl}
        alt={alt}
        className="w-full aspect-[0.75] shadow-md"
      />
      <div className="space-y-1 text-left">
        <h4 className="text-lg font-bold font-sans tracking-wide text-foreground leading-tight">
          {name}
        </h4>
        <p className="text-xs text-foreground/60 font-mono uppercase tracking-wider">
          {parentLabel}
        </p>
        {(fatherName || motherName) && (
          <p className="text-xs text-foreground/60 font-mono leading-relaxed">
            {fatherName} &amp; {motherName}
          </p>
        )}
      </div>
    </div>
  );
}

interface MomentSectionProps {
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

export function MomentSection({ settings, invitation }: MomentSectionProps) {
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

  // Create profiles array to render Groom & Bride cards completely DRY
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
  const isInView = useInView(sectionRef, { once: false, amount: 0.4 });
  const headerType = useTypewriter("Moment", 80, 100, isInView);

  return (
    <section ref={sectionRef} id="mempelai" className="py-16 px-6 text-foreground scroll-mt-20">
      <div className="max-w-md mx-auto space-y-10">

        {/* 1. Section Header */}
        <motion.div
          className="flex items-center gap-3 justify-start"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <ImageIcon className="h-6 w-6 text-foreground stroke-[2]" />
          <h3 className="text-2xl font-bold text-foreground tracking-wide font-sans min-h-[2rem] flex items-center">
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
                  transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.12 }}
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
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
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
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.3 }}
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

        {/* 3. Dotted border split couple header */}
        <motion.div
          className="flex items-center justify-between gap-4 text-xs font-serif py-4 w-full max-w-xs mx-auto text-foreground/60"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
        >
          <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
          <span className="uppercase tracking-[0.2em] text-[10px] text-foreground/90 font-bold">
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </span>
          <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
        </motion.div>

        {/* 4. Groom & Bride detailed portraits & textual bios */}
        <div className="grid grid-cols-2 gap-5 w-full">
          {profiles.map((profile, i) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, y: 28 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.45 + i * 0.1 }}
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

      </div>
    </section>
  );
}
