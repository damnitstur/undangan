"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useEffect, useRef, useState } from "react";
import {
  Home, Calendar, MapPin, Heart, Camera,
  Mail, Gift, LayoutGrid, Plus, BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
const LiquidGlass = dynamic(() => import("liquid-glass-react"), { ssr: false });
import animConfig from "@/data/animation-config.json";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  { icon: BookOpen, targetId: "story", seekTime: _st.story ?? 0, label: "Cerita" },
  { icon: Mail, targetId: "rsvp", seekTime: _st.rsvp ?? 0, label: "Pesan" },
  { icon: Gift, targetId: "ampau", seekTime: _st.ampau ?? 0, label: "Ampau" },
  { icon: LayoutGrid, targetId: "wishes", seekTime: _st.wishes ?? 0, label: "Ucapan" },
];

const NAV_HEIGHT = 64;

interface BottomNavProps {
  /** Called with the target section id AND the section's audio seek time. */
  onNavigate?: (targetId: string, seekTime: number) => void;
  /** Dev-only: seek audio without triggering navigation logic. */
  onSeekAudio?: (time: number) => void;
  /** When true, dropdown auto-opens when scroll lands on a drop section (rsvp/ampau/wishes). */
  isAutoScrolling?: boolean;
  /** When true, animations/auto-scroll are disabled entirely. */
  animationsDisabled?: boolean;
}

const BOTTOM_NAV_GLASS_STYLE = {
  position: "fixed",
  top: "93%",
  left: "50%",
  zIndex: 50,
} as const;

let lastClickTime = 0;
let lastClickTarget = "";

function checkDoubleClick(targetId: string, delay = 350): boolean {
  const now = Date.now();
  const isDouble = lastClickTarget === targetId && (now - lastClickTime) < delay;
  if (isDouble) {
    lastClickTime = 0;
    lastClickTarget = "";
  } else {
    lastClickTime = now;
    lastClickTarget = targetId;
  }
  return isDouble;
}

export function BottomNav({
  onNavigate,
  onSeekAudio,
  isAutoScrolling = false,
  animationsDisabled = false,
}: BottomNavProps) {
  const [activeSection, setActiveSection] = useState("hero");
  const [activeDropSection, setActiveDropSection] = useState<string | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  // Track auto-opened state to avoid force-closing user-triggered opens
  const autoOpenedRef = useRef(false);
  // Ref so scroll handler always reads current isAutoScrolling without re-subscribing
  const isAutoScrollingRef = useRef(isAutoScrolling);
  useEffect(() => { isAutoScrollingRef.current = isAutoScrolling; }, [isAutoScrolling]);

  const isProgrammaticRef = useRef(false);
  const programmaticTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (programmaticTimeoutRef.current) clearTimeout(programmaticTimeoutRef.current);
    };
  }, []);

  const useDoubleClick = !animationsDisabled && isAutoScrolling;

  // Close auto-opened dropdown when auto-scroll ends
  useEffect(() => {
    if (!isAutoScrolling && autoOpenedRef.current) {
      setDropOpen(false);
      autoOpenedRef.current = false;
    }
  }, [isAutoScrolling]);

  // Scroll-based active section detection
  useEffect(() => {
    const container = document.querySelector(".snap-y");
    if (!container) return;

    const handleScroll = () => {
      if (isProgrammaticRef.current) return;
      const scrollPosition = container.scrollTop + container.clientHeight / 2;
      let inNavSection = false;

      for (const item of navItems) {
        const element = document.getElementById(item.targetId);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(item.targetId);
            setActiveDropSection(null);
            inNavSection = true;
            // Back in main nav — close auto-opened dropdown
            if (autoOpenedRef.current) {
              setDropOpen(false);
              autoOpenedRef.current = false;
            }
            break;
          }
        }
      }

      if (!inNavSection) {
        // Check drop sections (rsvp / ampau / wishes) — use CLOSEST match,
        // not first-match, since #ampau may be a subsection inside #rsvp.
        let closest: DropItem | null = null;
        let closestDist = Infinity;
        for (const item of dropItems) {
          const element = document.getElementById(item.targetId);
          if (element) {
            const { offsetTop, offsetHeight } = element;
            const elementCenter = offsetTop + offsetHeight / 2;
            const dist = Math.abs(scrollPosition - elementCenter);
            if (dist < closestDist) {
              closestDist = dist;
              closest = item;
            }
          }
        }
        if (closest) {
          setActiveSection("");
          setActiveDropSection(closest.targetId);
          if (isAutoScrollingRef.current && !autoOpenedRef.current) {
            setDropOpen(true);
            autoOpenedRef.current = true;
          }
        }
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (
    targetId: string,
    seekTime: number,
  ) => {
    const execute = () => {
      isProgrammaticRef.current = true;
      setActiveSection(targetId);
      setDropOpen(false);
      if (programmaticTimeoutRef.current) clearTimeout(programmaticTimeoutRef.current);
      programmaticTimeoutRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 1000);
      onNavigate?.(targetId, seekTime);
    };

    if (useDoubleClick) {
      if (checkDoubleClick(targetId)) {
        execute();
      }
    } else {
      execute();
    }
  };

  const handleDropClick = (targetId: string, seekTime: number) => {
    const execute = () => {
      isProgrammaticRef.current = true;
      setActiveSection("");
      setActiveDropSection(targetId);
      setDropOpen(false);
      if (programmaticTimeoutRef.current) clearTimeout(programmaticTimeoutRef.current);
      programmaticTimeoutRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 1000);
      onNavigate?.(targetId, seekTime);
    };

    if (useDoubleClick) {
      if (checkDoubleClick(targetId)) {
        execute();
      }
    } else {
      execute();
    }
  };

  return (
    <>
      {/* ── Floating dropdown trigger — shadcn DropdownMenu ─────────────── */}
      <div className="fixed bottom-[176px] right-6 sm:bottom-[104px] z-40 flex flex-col items-center">
        <DropdownMenu open={dropOpen} onOpenChange={(open) => {
          setDropOpen(open);
          // If user manually closes, clear auto-opened flag
          if (!open) autoOpenedRef.current = false;
        }}>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              className="rounded-full relative"
              aria-label={dropOpen ? "Tutup menu" : "Buka menu"}
            >
              <div
                className={cn(
                  "p-1 rounded-lg transition-all duration-300",
                  activeDropSection
                    ? "text-primary-foreground"
                    : "text-primary-foreground hover:text-primary/80"
                )}
                style={{
                  transform: dropOpen ? "rotate(45deg)" : "rotate(0deg)",
                  transition: "transform 0.22s ease",
                }}
              >
                <Plus className="h-5 w-5" />
              </div>
              {activeDropSection && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full animate-pulse" />
              )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side="top"
            align="center"
            sideOffset={12}
            className="bg-transparent backdrop-blur-xl border-white/10 text-primary rounded-xl p-1.5 min-w-0 w-auto"
          >
            {dropItems.map((item) => {
              const Icon = item.icon;
              const isDropActive = activeDropSection === item.targetId;
              return (
                <DropdownMenuItem
                  key={item.targetId}
                  onSelect={(e) => {
                    if (useDoubleClick) {
                      e.preventDefault();
                    }
                    handleDropClick(item.targetId, item.seekTime);
                  }}
                  title={item.label}
                  className={cn(
                    "flex items-center justify-center p-2.5 rounded-lg cursor-pointer transition-colors duration-200 focus:bg-white/10",
                    isDropActive
                      ? "text-foreground bg-card"
                      : "text-foreground/50 hover:text-primary hover:bg-white/8"
                  )}
                >
                  <Icon className={cn(
                    "h-5 w-5 shrink-0 transition-all duration-200",
                    isDropActive && "scale-110"
                  )} />
                  {isDropActive && (
                    <span className="absolute ml-8 mb-4 w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Main bottom nav ─────────────────────────────────────────────── */}
      <LiquidGlass
        cornerRadius={32}
        padding="0"
        displacementScale={100}
        blurAmount={0}
        saturation={130}
        aberrationIntensity={0}
        elasticity={0}
        style={BOTTOM_NAV_GLASS_STYLE}
        className="rounded-[32px] bg-white/10"
      >
        <div
          className="flex items-center rounded-[32px] px-1.5"
          style={{ width: "min(90vw, 384px)", height: NAV_HEIGHT }}
        >
          {navItems.map((item, idx) => {
            const isActive = activeSection === item.targetId;
            const Icon = item.icon;

            return (
              <button
                key={item.targetId}
                type="button"
                title={`${item.label} · ${item.seekTime.toFixed(2)}s`}
                onClick={() => handleNavClick(item.targetId, item.seekTime)}
                className={cn(
                  "flex flex-col items-center justify-center py-2.5 transition-all duration-300 flex-1 text-center relative cursor-pointer",
                  idx < navItems.length - 1 && "border-r"
                )}
              >
                <div
                  className={cn(
                    "p-1 rounded-lg transition-all duration-300",
                    isActive
                      ? "text-foreground scale-110 "
                      : "text-border"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-1 bg-foreground rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </LiquidGlass>
    </>
  );
}
