/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Check, Gift } from "lucide-react";
import { toast } from "sonner";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, parseBarBeat } from "@/lib/beat-utils";
import { Button } from "@/components/ui/button";

interface AmpauSectionProps {
  settings: any;
  bgOverride?: string;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isAutoScrolling?: boolean;
  detectedBpm?: number;
  animationsDisabled?: boolean;
}

const AM_VISIBLE = { opacity: 1, y: 0 } as const;
const AM_HIDDEN_Y16 = { opacity: 0, y: 16 } as const;
const AM_HIDDEN_Y24 = { opacity: 0, y: 24 } as const;
const AM_T0 = { duration: 0 } as const;
const AM_T50 = { duration: 0.5, ease: "easeOut" } as const;
const AM_T50_D15 = { duration: 0.5, ease: "easeOut", delay: 0.15 } as const;

function useTypewriter(text: string, speed = 75, startDelay = 80, trigger = false) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!trigger) { setDisplayed(""); setDone(false); return; }
    let i = 0;
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(interval); setDone(true); }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [trigger]);
  return { displayed, done };
}

function Cursor() {
  return <span className="inline-block w-[2px] h-[0.85em] bg-current ml-0.5 align-middle animate-pulse opacity-70" />;
}

export const AmpauSection = React.memo(function AmpauSection({
  settings,
  bgOverride,
  onRegisterPause,
  onSectionComplete,
  isAutoScrolling = false,
  detectedBpm = 113.994,
  animationsDisabled = false,
}: AmpauSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  const cfg = animConfig.sections.ampau as any;
  const headerTrigger = isInView;
  const headerType = useTypewriter(
    "Amplop Digital",
    parseBeatMs(cfg.header.charSpeed, detectedBpm),
    animationsDisabled ? 0 : parseBeatMs(cfg.header.startDelay, detectedBpm),
    !animationsDisabled && headerTrigger
  );
  const headerText = animationsDisabled ? "Amplop Digital" : headerType.displayed;
  const headerDone = animationsDisabled || headerType.done;

  // Section-driven completion: setTimeout based on totalBars × beat duration.
  const TS = animConfig.audio.timeSignature[0] as number;
  const ampauCompletedRef = useRef(false);
  useEffect(() => {
    if (!isInView) { ampauCompletedRef.current = false; return; }
    if (!isAutoScrolling) return;
    const beatMs = 60000 / detectedBpm;
    const totalMs = parseBarBeat(cfg.totalBars, TS) * beatMs;
    const timer = setTimeout(() => {
      if (!ampauCompletedRef.current) {
        ampauCompletedRef.current = true;
        onSectionComplete?.();
      }
    }, totalMs);
    return () => clearTimeout(timer);
  }, [isInView, isAutoScrolling, detectedBpm]);

  useEffect(() => {
    if (isInView && !headerDone) {
      onRegisterPause?.("ampau-section", true);
    } else {
      onRegisterPause?.("ampau-section", false);
    }
    return () => {
      onRegisterPause?.("ampau-section", false);
    };
  }, [isInView, headerDone, onRegisterPause]);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Nomor rekening berhasil disalin!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const bgImage =
    bgOverride ||
    settings.galleries?.[3]?.imageUrl ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  if (!settings.gifts || settings.gifts.length === 0) return null;

  return (
    <section
      id="ampau"
      ref={sectionRef}
      className="min-h-svh flex flex-col justify-start items-center py-6 px-6 text-center relative overflow-hidden snap-start snap-always w-full border-t border-border scroll-mt-20"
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
        <div className="absolute inset-0 bg-card/80 z-0" />
      </div>

      <div className="w-full max-w-md mx-auto space-y-8 z-10">
        {/* Title Block */}
        <div className="space-y-4">
          <motion.div
            className="flex items-center gap-3 justify-start"
            initial={animationsDisabled ? AM_VISIBLE : AM_HIDDEN_Y16}
            animate={(animationsDisabled || isInView) ? AM_VISIBLE : AM_HIDDEN_Y16}
            transition={animationsDisabled ? AM_T0 : AM_T50}
          >
            <Gift className="h-5 w-5 text-foreground stroke-[2] fill-green-600" />
            <h3 className="text-sm font-bold tracking-wide font-sans min-h-[2rem] flex items-center">
              <span>
                {headerText}
                {!animationsDisabled && isInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </motion.div>

          <motion.p
            className="text-xs text-foreground/70 leading-relaxed font-sans text-left"
            initial={animationsDisabled ? AM_VISIBLE : AM_HIDDEN_Y16}
            animate={(animationsDisabled || isInView) ? AM_VISIBLE : AM_HIDDEN_Y16}
            transition={animationsDisabled ? AM_T0 : AM_T50_D15}
          >
            Bagi bapak/ibu/rekan sekalian yang ingin mengirimkan kado amplop digital secara online dapat menggunakan opsi berikut:
          </motion.p>
        </div>

        {/* Grid of Bank accounts */}
        <div className="grid grid-cols-2 gap-4 w-full text-left">
          {settings.gifts.map((item: any, idx: number) => (
            <motion.div
              key={item.id}
              initial={animationsDisabled ? AM_VISIBLE : AM_HIDDEN_Y24}
              animate={(animationsDisabled || isInView) ? AM_VISIBLE : AM_HIDDEN_Y24}
              transition={animationsDisabled ? AM_T0 : { duration: 0.45, ease: "easeOut", delay: 0.1 + idx * 0.1 }}
              className="bg-card rounded-3xl p-5 flex flex-col justify-between items-center text-center shadow-xs border border-border space-y-4 min-h-[190px]"
            >
              <span className="text-[9px] uppercase font-extrabold tracking-widest px-3 py-1 leading-none bg-foreground/5 text-foreground rounded-full">
                Bank
              </span>

              <div className="space-y-1 w-full max-w-full">
                <span className="font-bold text-sm block font-mono truncate">
                  {item.bankName?.replace("Bank Central Asia (BCA)", "BCA") || "BCA"}
                </span>
                <div className="bg-foreground/5 py-2 px-3.5 rounded font-mono text-xs tracking-wider font-bold shadow-inner max-w-full truncate">
                  {item.accountNumber}
                </div>
                <span className="text-[10px] text-foreground/70 font-bold block max-w-full truncate">
                  a.n {item.accountHolder}
                </span>
              </div>

              <Button
                onClick={() => handleCopyText(item.accountNumber, item.id)}
                className="w-full bg-primary"
              >
                {copiedId === item.id ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                <span>{copiedId === item.id ? "tersalin" : "salin"}</span>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
});
