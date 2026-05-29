"use client";

import React, { useEffect, useState, useRef } from "react";
import { Home, Calendar, MapPin, Image, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import LiquidGlass from "liquid-glass-react";

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  targetId: string;
}

const navItems: NavItem[] = [
  { href: "#hero", icon: Home, targetId: "hero" },
  { href: "#event", icon: Calendar, targetId: "event" },
  { href: "#acara", icon: MapPin, targetId: "acara" },
  { href: "#mempelai", icon: Image, targetId: "mempelai" },
  { href: "#rsvp", icon: Mail, targetId: "rsvp" },
];

// Nav height = 64px, bottom spacing = 24px
// Library centers the element at top+left using transform translate(-50%,-50%)
// So: top = 100vh - 24px (bottom) - 64px/2 (half height) = 100vh - 56px
const NAV_HEIGHT = 64;
const NAV_BOTTOM = 24;
const NAV_TOP = `calc(100vh - ${NAV_BOTTOM + NAV_HEIGHT / 2}px)`; // = calc(100vh - 56px)

export function BottomNav() {
  const [activeSection, setActiveSection] = useState("hero");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // We need a ref to the page body so mouseContainer works correctly for the elastic effect
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (containerRef as any).current = document.body;
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight / 2;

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

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, targetId: string) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(targetId);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: `${NAV_BOTTOM}px`,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(90vw, 384px)",
        height: `${NAV_HEIGHT}px`,
        zIndex: 40,
      }}
    >
      <LiquidGlass
        cornerRadius={32}
        padding="2px"
        mode="standard"
        mouseContainer={containerRef}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
        }}
      >
        <div
          className="flex items-center rounded-[32px] px-1.5"
          style={{ width: "min(90vw, 384px)", height: `${NAV_HEIGHT}px` }}
        >
          {navItems.map((item, idx) => {
            const isActive = activeSection === item.targetId;
            const Icon = item.icon;

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href, item.targetId)}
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
    </div>
  );
}
