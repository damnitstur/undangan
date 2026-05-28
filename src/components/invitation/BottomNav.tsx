import React, { useEffect, useState } from "react";
import { Home, Calendar, MapPin, Image, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  targetId: string;
}

export function BottomNav() {
  const [activeSection, setActiveSection] = useState("hero");

  const navItems: NavItem[] = [
    { href: "#hero", icon: Home, targetId: "hero" },
    { href: "#mempelai", icon: Calendar, targetId: "mempelai" },
    { href: "#acara", icon: MapPin, targetId: "acara" },
    { href: "#gallery", icon: Image, targetId: "gallery" },
    { href: "#rsvp", icon: Mail, targetId: "rsvp" },
  ];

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
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[90%] bg-[#1a1512]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-1.5 flex justify-between items-center transition-all duration-300">
      {navItems.map((item, idx) => {
        const isActive = activeSection === item.targetId;
        const Icon = item.icon;

        return (
          <a
            key={item.href}
            href={item.href}
            onClick={(e) => handleNavClick(e, item.href, item.targetId)}
            className={cn(
              "flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-300 group flex-1 text-center relative cursor-pointer",
              idx < navItems.length - 1 && "border-r border-white/5"
            )}
          >
            <div
              className={cn(
                "p-1 rounded-lg transition-all duration-300",
                isActive
                  ? "text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                  : "text-white/40 hover:text-white/80"
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            
            {isActive && (
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full shadow-md animate-pulse" />
            )}
          </a>
        );
      })}
    </div>
  );
}
