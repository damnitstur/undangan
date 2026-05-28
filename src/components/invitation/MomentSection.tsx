"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

interface MomentSectionProps {
  settings: any;
  invitation: any;
}

export function MomentSection({ settings, invitation }: MomentSectionProps) {
  const galleries = settings.galleries || [];

  // Provide high-fidelity mock fallback photos if the database galleries are empty or single-item
  const weddingPhotos = galleries.length > 1 ? galleries : [
    { id: "p1", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800", title: "Moments 1", aspect: "w-64" },
    { id: "p2", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800", title: "Moments 2", aspect: "w-48" },
    { id: "p3", imageUrl: "https://images.unsplash.com/photo-1519225495810-7517c2479e3e?w=800", title: "Moments 3", aspect: "w-56" },
    { id: "p4", imageUrl: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=800", title: "Moments 4", aspect: "w-60" },
    { id: "p5", imageUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800", title: "Moments 5", aspect: "w-52" }
  ];

  return (
    <section id="mempelai" className="bg-[#1c1a1a] py-16 px-6 text-white scroll-mt-20">
      <div className="max-w-md mx-auto space-y-10">
        
        {/* 1. Section Header */}
        <div className="flex items-center gap-3 justify-start">
          <ImageIcon className="h-6 w-6 text-white stroke-[2]" />
          <h3 className="text-2xl font-bold text-white tracking-wide font-sans">
            Moment
          </h3>
        </div>

        {/* 2. Custom Horizontal Scroll Gallery (Collage format) */}
        <div className="w-full overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory flex gap-4 pr-6">
          {weddingPhotos.map((pic: any, idx: number) => {
            // Alternate horizontal/vertical aspect ratios for a rich custom collage feel
            const widths = ["w-64", "w-44", "w-56", "w-48", "w-60"];
            const cardWidth = pic.aspect || widths[idx % widths.length];

            return (
              <div 
                key={pic.id} 
                className={`${cardWidth} h-64 snap-align-start shrink-0 relative overflow-hidden rounded-3xl border border-white/10 shadow-lg group cursor-pointer`}
              >
                <img
                  src={pic.imageUrl}
                  alt={pic.title || "Wedding Gallery"}
                  className="h-full w-full object-cover grayscale contrast-[1.15] brightness-90 group-hover:scale-[1.03] group-hover:grayscale-0 transition-all duration-500"
                />
                
                {/* Floating Centered Gallery Icon badge */}
                <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                  <div className="p-3 bg-black/35 backdrop-blur-md rounded-2xl border border-white/20 text-white/90 shadow-md transform group-hover:scale-105 transition-transform duration-300">
                    <ImageIcon className="h-4.5 w-4.5 stroke-[1.5]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Dotted border split couple header */}
        <div className="flex items-center justify-between gap-4 text-xs font-serif py-4 w-full max-w-xs mx-auto text-stone-600">
          <span className="flex-1 border-b border-dotted border-stone-600 h-1"></span>
          <span className="uppercase tracking-[0.2em] text-[10px] text-stone-300 font-bold">
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </span>
          <span className="flex-1 border-b border-dotted border-stone-600 h-1"></span>
        </div>

        {/* 4. Groom & Bride detailed portraits & textual bios */}
        <div className="grid grid-cols-2 gap-5 w-full">
          
          {/* Column 1: Groom */}
          <div className="space-y-4">
            <div className="relative aspect-[0.75] w-full bg-stone-850 rounded-3xl overflow-hidden border border-white/10 shadow-md group cursor-pointer">
              <img
                src={settings.groom?.photoUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500"}
                alt="Groom Portrait"
                className="h-full w-full object-cover grayscale contrast-[1.15] brightness-90 group-hover:scale-[1.03] group-hover:grayscale-0 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity">
                <div className="p-2.5 bg-black/30 backdrop-blur-sm rounded-xl border border-white/10 text-white/80">
                  <ImageIcon className="h-4 w-4 stroke-[1.5]" />
                </div>
              </div>
            </div>
            
            <div className="space-y-1 text-left">
              <h4 className="text-lg font-bold font-sans tracking-wide text-white leading-tight">
                {settings.groom?.name || "Pria Ganteng"}
              </h4>
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                {invitation.mempelai.groomParentLabel || "anak pungut dari"}
              </p>
              <p className="text-xs text-stone-300 font-serif leading-relaxed">
                {settings.groom?.fatherName} &amp; {settings.groom?.motherName}
              </p>
            </div>
          </div>

          {/* Column 2: Bride */}
          <div className="space-y-4">
            <div className="relative aspect-[0.75] w-full bg-stone-850 rounded-3xl overflow-hidden border border-white/10 shadow-md group cursor-pointer">
              <img
                src={settings.bride?.photoUrl || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500"}
                alt="Bride Portrait"
                className="h-full w-full object-cover grayscale contrast-[1.15] brightness-90 group-hover:scale-[1.03] group-hover:grayscale-0 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity">
                <div className="p-2.5 bg-black/30 backdrop-blur-sm rounded-xl border border-white/10 text-white/80">
                  <ImageIcon className="h-4 w-4 stroke-[1.5]" />
                </div>
              </div>
            </div>
            
            <div className="space-y-1 text-left">
              <h4 className="text-lg font-bold font-sans tracking-wide text-white leading-tight">
                {settings.bride?.name || "Tipu daya wanita"}
              </h4>
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                {invitation.mempelai.brideParentLabel || "anak kedua dari"}
              </p>
              <p className="text-xs text-stone-300 font-serif leading-relaxed">
                {settings.bride?.fatherName} &amp; {settings.bride?.motherName}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
