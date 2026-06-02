"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Home, Calendar, MapPin, Heart, Camera,
  MessageSquare, Gift, LayoutGrid, Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import LiquidGlass from "liquid-glass-react";
import animConfig from "@/data/animation-config.json";

// Baca seekTime langsung dari config — hardcoded per section di animation-config.json
const _st = animConfig.scroll.sectionSeekTimes as Record<string, number>;

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  targetId: string;
  seekTime: number;
  label: string;
}

const navItems: NavItem[] = [
  { href: "#hero", icon: Home, targetId: "hero", seekTime: _st.hero ?? 0, label: "Intro" },
  { href: "#event", icon: Calendar, targetId: "event", seekTime: _st.event ?? 0, label: "Akad" },
  { href: "#acara", icon: MapPin, targetId: "acara", seekTime: _st.acara ?? 0, label: "Lokasi" },
  { href: "#mempelai", icon: Heart, targetId: "mempelai", seekTime: _st.mempelai ?? 0, label: "Kami" },
  { href: "#moment", icon: Camera, targetId: "moment", seekTime: _st.moment ?? 0, label: "Momen" },
];

interface DropItem {
  icon: React.ComponentType<{ className?: string }>;
  targetId: string;
  seekTime: number;
  label: string;
}

const dropItems: DropItem[] = [
  { icon: MessageSquare, targetId: "rsvp", seekTime: _st.rsvp ?? 0, label: "Pesan" },
  { icon: Gift, targetId: "ampau", seekTime: _st.ampau ?? 0, label: "Ampau" },
  { icon: LayoutGrid, targetId: "wishes", seekTime: _st.wishes ?? 0, label: "Ucapan" },
];

const NAV_HEIGHT = 64;

interface BottomNavProps {
  /** Called with the target section id AND the section's audio seek time. */
  onNavigate?: (targetId: string, seekTime: number) => void;
  /** Dev-only: seek audio without triggering navigation logic. */
  onSeekAudio?: (time: number) => void;
}

export function BottomNav({ onNavigate, onSeekAudio }: BottomNavProps) {
  const [activeSection, setActiveSection] = useState("hero");
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = document.querySelector(".snap-y");
    if (!container) return;

    const handleScroll = () => {
      const scrollPosition = container.scrollTop + container.clientHeight / 2;
      for (const item of navItems) {
        const element = document.getElementById(item.targetId);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(item.targetId);
            break;
          }
        }
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!dropOpen) return;
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
    seekTime: number,
  ) => {
    e.preventDefault();
    setActiveSection(targetId);
    setDropOpen(false);
    onNavigate?.(targetId, seekTime);
  };

  const handleDropClick = (targetId: string, seekTime: number) => {
    setDropOpen(false);
    onNavigate?.(targetId, seekTime);
  };

  return (
    <>
      {/* ── Floating dropdown trigger — tepat di atas tombol auto-scroll ─── */}
      <div
        ref={dropRef}
        className="fixed bottom-[216px] right-6 sm:bottom-[144px] z-40 flex flex-col items-center gap-2"
      >
        {/* Dropdown items */}
        <div
          className="flex flex-col items-center gap-2 mb-2"
          style={{
            opacity: dropOpen ? 1 : 0,
            transform: dropOpen ? "scale(1) translateY(0)" : "scale(0.85) translateY(10px)",
            pointerEvents: dropOpen ? "auto" : "none",
            transition: "opacity 0.22s ease, transform 0.22s cubic-bezier(0.34,1.56,0.64,1)",
            transformOrigin: "bottom center",
          }}
        >
          {dropItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.targetId}
                onClick={() => handleDropClick(item.targetId, item.seekTime)}
                className="flex flex-col items-center gap-0.5 group"
              >
                <div className="p-1 rounded-lg text-white/50 hover:text-white/80 hover:scale-110 transition-all duration-300">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[9px] text-white/40 font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Trigger button */}
        <button
          onClick={() => setDropOpen((v) => !v)}
          className="w-12 h-12 border  rounded-full flex items-center justify-center"
          aria-label={dropOpen ? "Tutup menu" : "Buka menu"}
        >
          <div
            className="p-1 rounded-lg text-white/75  hover:text-white/80 transition-all duration-300"
            style={{
              transform: dropOpen ? "rotate(45deg)" : "rotate(0deg)",
              transition: "transform 0.22s ease",
            }}
          >
            <Plus className="h-5 w-5" />
          </div>
        </button>
      </div>

      {/* ── Main bottom nav ─────────────────────────────────────────────── */}
      <LiquidGlass
        cornerRadius={32}
        padding="0"
        mode="standard"
        elasticity={0}
        style={{ position: "fixed", top: "93%", left: "50%", zIndex: 50 }}
        className="bg-primary-foreground/10 rounded-[32px]"
      >
        <div
          className="flex items-center rounded-[32px] px-1.5"
          style={{ width: "min(90vw, 384px)", height: NAV_HEIGHT }}
        >
          {navItems.map((item, idx) => {
            const isActive = activeSection === item.targetId;
            const Icon = item.icon;

            return (
              <a
                key={item.href}
                href={item.href}
                title={`${item.label} · ${item.seekTime.toFixed(2)}s`}
                onClick={(e) => handleNavClick(e, item.targetId, item.seekTime)}
                className={cn(
                  "flex flex-col items-center justify-center py-2.5 rounded-2xl transition-all duration-300 flex-1 text-center relative cursor-pointer",
                  idx < navItems.length - 1 && "border-r border-white/10"
                )}
              >
                <div
                  className={cn(
                    "p-1 rounded-lg transition-all duration-300",
                    isActive
                      ? "text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
                      : "text-white/50 hover:text-white/80"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full shadow-md animate-pulse" />
                )}
              </a>
            );
          })}
        </div>
      </LiquidGlass>
    </>
  );
}
