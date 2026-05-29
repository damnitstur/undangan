"use client";

import React from "react";
import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";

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
        className="w-full aspect-[0.75] bg-foreground shadow-md"
      />
      <div className="space-y-1 text-left">
        <h4 className="text-lg font-bold font-sans tracking-wide text-primary-foreground leading-tight">
          {name}
        </h4>
        <p className="text-xs text-primary-foreground/60 font-mono uppercase tracking-wider">
          {parentLabel}
        </p>
        {(fatherName || motherName) && (
          <p className="text-xs text-primary-foreground/60 font-mono leading-relaxed">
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

  return (
    <section id="mempelai" className="bg-foreground py-16 px-6 text-primary-foreground scroll-mt-20">
      <div className="max-w-md mx-auto space-y-10">

        {/* 1. Section Header */}
        <div className="flex items-center gap-3 justify-start">
          <ImageIcon className="h-6 w-6 text-primary-foreground stroke-[2]" />
          <h3 className="text-2xl font-bold text-primary-foreground tracking-wide font-sans">
            Moment
          </h3>
        </div>

        {/* 2. Custom Mosaic Gallery Layout: 3 Top (2 Columns: Stacked & Full Portrait) and Remaining Bottom (Horizontal Scroll) */}
        <div className="space-y-4 w-full">
          {/* Top Mosaic: 3 Photos in 2 Columns */}
          <div className="grid grid-cols-2 gap-4 w-full h-[320px]">
            {/* Kolom 1: 2 Landscape Photos Stacked Vertically */}
            <div className="flex flex-col gap-4 h-full">
              {weddingPhotos.slice(0, 2).map((pic: any) => (
                <GalleryImage
                  key={pic.id}
                  src={pic.imageUrl}
                  alt={pic.title || "Wedding Gallery"}
                  className="flex-1 shadow-md"
                />
              ))}
            </div>

            {/* Kolom 2: 1 Portrait Photo (Takes full height) */}
            {weddingPhotos.slice(2, 3).map((pic: any) => (
              <GalleryImage
                key={pic.id}
                src={pic.imageUrl}
                alt={pic.title || "Wedding Gallery"}
                className="h-full shadow-lg"
              />
            ))}
          </div>

          {/* Bottom Row: Scrollable Images (Slices from index 3 onward) */}
          <div className="w-full overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory flex gap-4 pr-6">
            {weddingPhotos.slice(3).map((pic: any, idx: number) => {
              // Custom widths for bottom items to keep a premium collage feel while scrolling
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
          </div>
        </div>

        {/* 3. Dotted border split couple header */}
        <div className="flex items-center justify-between gap-4 text-xs font-serif py-4 w-full max-w-xs mx-auto text-primary-foreground/60">
          <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
          <span className="uppercase tracking-[0.2em] text-[10px] text-primary-foreground/90 font-bold">
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </span>
          <span className="flex-1 border-b border-dotted border-primary-foreground/30 h-1"></span>
        </div>

        {/* 4. Groom & Bride detailed portraits & textual bios */}
        <div className="grid grid-cols-2 gap-5 w-full">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              name={profile.name}
              photoUrl={profile.photoUrl}
              alt={profile.alt}
              parentLabel={profile.parentLabel}
              fatherName={profile.fatherName}
              motherName={profile.motherName}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
