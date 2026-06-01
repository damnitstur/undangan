"use client";

import React, { useEffect, useState } from "react";
import { Home, Calendar, MapPin, Image, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import LiquidGlass from "liquid-glass-react";

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  targetId: string;
  /** Seek the audio to this time (seconds) when navigating. Debug feature. */
  seekTime: number;
  label: string;
}

const navItems: NavItem[] = [
  { href: "#hero",      icon: Home,     targetId: "hero",     seekTime: 0,     label: "Intro"    },
  { href: "#event",     icon: Calendar, targetId: "event",    seekTime: 11.61, label: "Hero"     },
  { href: "#acara",     icon: MapPin,   targetId: "acara",    seekTime: 20.90, label: "Lokasi"   },
  { href: "#mempelai",  icon: Image,    targetId: "mempelai", seekTime: 27.87, label: "Mempelai" },
  { href: "#rsvp",      icon: Mail,     targetId: "rsvp",     seekTime: 46.44, label: "RSVP"     },
];

const NAV_HEIGHT = 64;

interface BottomNavProps {
  onNavigate?: (targetId: string) => void;
  /** Called with the section's seek time (seconds) alongside scroll navigation. */
  onSeekAudio?: (time: number) => void;
}

export function BottomNav({ onNavigate, onSeekAudio }: BottomNavProps) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const container = document.querySelector('.snap-y');
    if (!container) return;

    const handleScroll = () => {
      const scrollPosition = container.scrollTop + container.clientHeight / 2;

      for (const item of navItems) {
        const element = document.getElementById(item.targetId);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;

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

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
    seekTime: number,
  ) => {
    e.preventDefault();
    setActiveSection(targetId); // optimistic update
    onNavigate?.(targetId);     // scroll to section
    onSeekAudio?.(seekTime);    // seek music to section start time
  };

  return (
    <LiquidGlass
      cornerRadius={32}
      padding="0"
      mode="standard"
      elasticity={0}
      style={{ position: 'fixed', top: '93%', left: '50%', zIndex: 50 }}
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
  );
}
