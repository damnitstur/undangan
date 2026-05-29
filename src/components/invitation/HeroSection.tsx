"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Bell, Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import LiquidGlass from "liquid-glass-react";

interface HeroSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  settings: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  invitation?: any;
  timeLeft?: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
}

export function HeroSection({ settings }: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState(0); // 0: Akad, 1: Resepsi
  const [alarm1Active, setAlarm1Active] = useState(true);
  const [alarm2Active, setAlarm2Active] = useState(false);
  const [calendarActive, setCalendarActive] = useState(true);

  // Day list scrolling and snapping logic
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const scrollToSelected = (behavior: ScrollBehavior = "smooth") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // The selected day is at index 3 in the dayWheel array
    const selectedElement = container.children[3] as HTMLElement;
    if (!selectedElement) return;

    const targetScrollTop =
      selectedElement.offsetTop +
      selectedElement.offsetHeight / 2 -
      container.offsetHeight / 2;

    container.scrollTo({
      top: targetScrollTop,
      behavior
    });
  };

  const handleScroll = () => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      scrollToSelected("smooth");
    }, 600); // Snap back 600ms after scroll stops
  };

  React.useEffect(() => {
    const timer = setTimeout(() => {
      scrollToSelected("instant" as ScrollBehavior);
    }, 150);
    return () => {
      clearTimeout(timer);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [activeTab]);

  React.useEffect(() => {
    const handleResize = () => scrollToSelected("instant" as ScrollBehavior);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Get active event from settings
  const events = settings.events || [];
  const activeEvent = events[activeTab] || events[0] || {
    title: "Akad Nikah",
    startTime: "08:00",
    endTime: "09:00",
    date: new Date()
  };

  const bgImage = settings.galleries?.[0]?.imageUrl || "https://uleman.villapuncak.store/images/sample/fdbf49cbf3214553286e0d106d7740d6.jpg";
  const eventDateObj = new Date(activeEvent.date);
  const eventMonthYear = eventDateObj.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric"
  }).toUpperCase();
  const indonesianDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  // Generate the day wheel dynamically centered around the actual event date!
  const dayWheel = Array.from({ length: 7 }, (_, i) => {
    const offset = i - 3;
    const targetDate = new Date(eventDateObj);
    targetDate.setDate(eventDateObj.getDate() + offset);
    return indonesianDays[targetDate.getDay()];
  });

  const handleRememberMe = () => {
    toast.success("Pengingat berhasil diaktifkan! Anda akan menerima notifikasi calendar.", {
      icon: <Bell className="h-4 w-4 text-primary fill-primary" />,
      description: `Acara: ${activeEvent.title} - ${eventMonthYear}`
    });
  };

  // Scroll Parallax Logic
  const sectionRef = React.useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const cardsY = useTransform(scrollYProgress, [0, 1], [0, -35]);

  const editorialEase = [0.16, 1, 0.3, 1] as const;

  // Stagger reveal animations for headers
  const textContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.15
      }
    }
  };

  const textMaskVariants = {
    hidden: { y: "100%" },
    visible: {
      y: 0,
      transition: { duration: 0.8, ease: editorialEase }
    }
  };

  // Stagger reveal animations for card grid items
  const gridContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.3
      }
    }
  };

  const cardEntranceVariants = {
    hidden: { y: 35, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 110,
        damping: 14
      }
    }
  };

  const textSwitchVariants = {
    initial: { opacity: 0, y: 8, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -8, filter: "blur(6px)" },
  };

  const textSwitchTransition = {
    duration: 0.28,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="min-h-screen relative flex flex-col items-center justify-between text-center px-4 py-6 text-primary-foreground overflow-hidden"
    >
      <div className="absolute inset-0 -z-10 select-none overflow-hidden">
        <Image
          src={bgImage}
          alt="Wedding Background"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={textContainerVariants}
        className="space-y-1.5"
      >
        <div className="overflow-hidden h-5">
          <motion.span
            variants={textMaskVariants}
            className="font-mono text-sm tracking-wider text-primary-foreground/80 block"
          >
            THE WEDDING OF
          </motion.span>
        </div>
        <div className="overflow-hidden">
          <motion.h2
            variants={textMaskVariants}
            className="font-serif text-3xl tracking-[0.25em] uppercase text-primary-foreground drop-shadow-md"
          >
            {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
          </motion.h2>
        </div>
      </motion.div>
      <motion.div
        style={{ y: titleY, opacity: titleOpacity }}
        initial="hidden"
        animate="visible"
        variants={textContainerVariants}
        className="w-full bold text-left my-12 max-w-md space-y-0.5"
      >
        <div className="overflow-hidden h-14">
          <motion.h1
            variants={textMaskVariants}
            className="text-6xl font-bold tracking-tighter text-primary-foreground leading-8"
          >
            A NEW
          </motion.h1>
        </div>
        <div className="overflow-hidden h-14">
          <motion.h1
            variants={textMaskVariants}
            className="text-6xl font-bold tracking-tighter text-primary leading-none"
          >
            CHAPTER
          </motion.h1>
        </div>
        <div className="overflow-hidden h-14">
          <motion.h1
            variants={textMaskVariants}
            className="text-6xl font-bold tracking-tighter text-primary-foreground leading-8"
          >
            BEGINS
          </motion.h1>
        </div>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6 }}
          className="text-primary-foreground/75 pl-1 text-xs sm:text-sm font-medium tracking-wide pt-2"
        >
          a story years in the making
        </motion.p>
      </motion.div>
      <div className="inline-flex items-center mt-2.5 bg-primary-foreground/20 backdrop-blur-sm rounded-full p-1 relative z-10">
        <button
          onClick={() => setActiveTab(0)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-colors duration-300 cursor-pointer relative",
            activeTab === 0
              ? "text-foreground font-bold"
              : "text-primary-foreground/60 hover:text-primary-foreground"
          )}
        >
          {activeTab === 0 && (
            <motion.span
              layoutId="activeTabIndicator"
              className="absolute inset-0 bg-primary-foreground rounded-full shadow-md -z-10"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
          <span>Akad</span>
        </button>
        <button
          onClick={() => setActiveTab(1)}
          className={cn(
            "px-6 py-2 text-xs font-semibold rounded-full transition-colors duration-300 cursor-pointer relative",
            activeTab === 1
              ? "text-foreground font-bold"
              : "text-primary-foreground/60 hover:text-primary-foreground"
          )}
        >
          {activeTab === 1 && (
            <motion.span
              layoutId="activeTabIndicator"
              className="absolute inset-0 bg-primary-foreground rounded-full shadow-md -z-10"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
          <span>Resepsi</span>
        </button>
      </div>
      <div className="w-full bold text-left mt-6 max-w-md space-y-4">
        <h3 className="text-lg uppercase font-extrabold tracking-widest text-primary-foreground block">
          {eventMonthYear}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-4">
            <div className="relative w-full h-[130px]">
              <LiquidGlass
                cornerRadius={24}
                padding="0"
                displacementScale={40}
                blurAmount={0.1}
                saturation={160}
                aberrationIntensity={2}
                elasticity={0.25}
                style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer"
              >
                <div className="w-full h-full flex flex-col justify-between text-primary-foreground p-4">
                  {/* Row 1: Toggle */}
                  <div className="flex justify-end w-full">
                    <button
                      type="button"
                      onClick={() => setAlarm1Active(!alarm1Active)}
                      className={cn(
                        "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                        alarm1Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                      )}
                    >
                      <span
                        className={cn(
                          "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                          alarm1Active
                            ? "bg-foreground translate-x-3.5 scale-100"
                            : "bg-primary-foreground translate-x-0 scale-90"
                        )}
                      />
                    </button>
                  </div>

                  {/* Row 2 & 3: Time and Label */}
                  <div className="mt-1 text-left space-y-1">
                    <div className="h-8 flex items-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeTab}
                          variants={textSwitchVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={textSwitchTransition}
                          className="text-2xl font-bold font-sans tracking-tight text-primary-foreground block"
                        >
                          {activeEvent.startTime || "08:00"}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div className="h-5 flex items-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeTab}
                          variants={textSwitchVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={textSwitchTransition}
                          className="text-xs text-primary-foreground/60 font-semibold tracking-wide block"
                        >
                          {activeTab === 0 ? "Akad Alert" : "Resepsi Alert"}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </LiquidGlass>
            </div>

            {/* Card 2 Wrapper */}
            <div className="relative w-full h-[130px]">
              <LiquidGlass
                cornerRadius={24}
                padding="0"
                displacementScale={40}
                blurAmount={0.1}
                saturation={160}
                aberrationIntensity={2}
                elasticity={0.25}
                style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
                className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none cursor-pointer"
              >
                <div className="w-full h-full flex flex-col justify-between text-primary-foreground p-4">
                  {/* Row 1: Toggle */}
                  <div className="flex justify-end w-full">
                    <button
                      type="button"
                      onClick={() => setAlarm2Active(!alarm2Active)}
                      className={cn(
                        "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                        alarm2Active ? "bg-primary-foreground" : "bg-primary-foreground/20"
                      )}
                    >
                      <span
                        className={cn(
                          "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                          alarm2Active
                            ? "bg-foreground translate-x-3.5 scale-100"
                            : "bg-primary-foreground translate-x-0 scale-90"
                        )}
                      />
                    </button>
                  </div>

                  {/* Row 2 & 3: Time and Label */}
                  <div className="mt-1 text-left space-y-1">
                    <div className="h-8 flex items-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeTab}
                          variants={textSwitchVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={textSwitchTransition}
                          className="text-2xl font-bold font-sans tracking-tight text-primary-foreground block"
                        >
                          {activeEvent.endTime || "09:00"}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div className="h-5 flex items-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeTab}
                          variants={textSwitchVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={textSwitchTransition}
                          className="text-xs text-primary-foreground/60 font-semibold tracking-wide block"
                        >
                          {activeTab === 0 ? "Akad Alert" : "Resepsi Alert"}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </LiquidGlass>
            </div>
          </div>

          {/* Column 2 Wrapper: Day Wheel — matches combined height of Card 1 + gap + Card 2 */}
          <div className="relative w-full h-[274px]">
            <LiquidGlass
              cornerRadius={24}
              padding="0"
              displacementScale={40}
              blurAmount={0.1}
              saturation={160}
              aberrationIntensity={2}
              elasticity={0.25}
              style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%" }}
              className="[&>.glass]:!block [&>.glass]:w-full [&>.glass]:h-full select-none"
            >
              <div className="w-full h-full flex flex-col justify-between text-primary-foreground p-4">
                <div className="flex justify-between items-start">
                  <Calendar className="h-4.5 w-4.5 text-primary-foreground/80" />
                  {/* Custom Toggle Switch 3 */}
                  <button
                    type="button"
                    onClick={() => setCalendarActive(!calendarActive)}
                    className={cn(
                      "w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer flex items-center shadow-inner",
                      calendarActive ? "bg-primary-foreground" : "bg-primary-foreground/20"
                    )}
                  >
                    <span
                      className={cn(
                        "w-3.5 h-3.5 rounded-full shadow transform transition-all duration-300",
                        calendarActive
                          ? "bg-foreground translate-x-3.5 scale-100"
                          : "bg-primary-foreground translate-x-0 scale-90"
                      )}
                    />
                  </button>
                </div>

                {/* Scrolling Day List */}
                <div className="relative flex-1 overflow-hidden w-full mt-2">
                  <div className="absolute top-0 left-0 right-0 h-6 pointer-events-none z-10" />
                  <div className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none z-10" />

                  <div
                    ref={scrollContainerRef}
                    onScroll={handleScroll}
                    className="h-full overflow-y-auto snap-y snap-mandatory scrollbar-none flex flex-col space-y-2 text-xl text-primary-foreground/40 font-semibold select-none"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {dayWheel.map((day, idx) => {
                      const isSelected = idx === 3;

                      if (isSelected) {
                        return (
                          <div
                            key={idx}
                            className="bg-primary text-primary-foreground flex justify-between items-center px-3 py-1 rounded-xl font-bold shadow-md snap-center shrink-0 mx-1"
                          >
                            <span>{day}</span>
                            <Check className="h-4 w-4 stroke-[3]" />
                          </div>
                        );
                      }

                      return (
                        <div
                          key={idx}
                          className="px-3 py-1 snap-center shrink-0 flex items-center justify-start text-primary-foreground/40"
                        >
                          {day}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </LiquidGlass>
          </div>
        </div>
      </div>

      {/* 5. Animated "REMEMBER ME" Button with Premium Subtle Shimmer */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.75, type: "spring" as const, stiffness: 100, damping: 15 }}
        className="w-full flex justify-center mt-6"
      >
        <Button
          onClick={handleRememberMe}
          className="relative overflow-hidden bg-primary hover:bg-primary/95 text-primary-foreground font-bold py-3.5 px-8 rounded-full shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-97 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider cursor-pointer h-auto"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2.8s_infinite]" />
          <Bell className="h-4 w-4" />
          <span>REMEMBER ME</span>
        </Button>
      </motion.div>
    </section>
  );
}
