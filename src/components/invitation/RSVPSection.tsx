/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import React, { useState, useTransition, useEffect, useRef } from "react";
import { Mail, Check, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { submitRSVP } from "@/lib/actions/rsvp";
import { submitWish } from "@/lib/actions/wishes";
import { PushNotificationRegister } from "./PushNotificationRegister";
import { cn } from "@/lib/utils";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import animConfig from "@/data/animation-config.json";
import { parseBeatMs, parseBarBeat } from "@/lib/beat-utils";

// Import shadcn UI components
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel
} from "@/components/ui/select";

interface RSVPSectionProps {
  guest: any;
  settings: any;
  invitation: any;
  rsvp: any | null;
  bgOverride?: string;
  onRSVPChange?: (rsvp: any) => void;
  setLocalWishes?: React.Dispatch<React.SetStateAction<any[]>>;
  isVerified?: boolean;
  onRegisterPause?: (id: string, isPaused: boolean) => void;
  onSectionComplete?: () => void;
  isPlaying?: boolean;
  isAutoScrolling?: boolean;
  beatCount?: number;
  detectedBpm?: number;
  animationsDisabled?: boolean;
}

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

export const RSVPSection = React.memo(function RSVPSection({
  guest,
  settings,
  invitation,
  rsvp,
  onRSVPChange,
  setLocalWishes,
  isVerified = false,
  onRegisterPause,
  onSectionComplete,
  isPlaying = false,
  isAutoScrolling = false,
  beatCount = 0,
  detectedBpm = 103.334,
  animationsDisabled = false,
  bgOverride,
}: RSVPSectionProps) {
  const [rsvpStatus, setRsvpStatus] = useState<"HADIR" | "TIDAK_HADIR">("HADIR");
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-20% 0px -20% 0px" });

  const cfg = animConfig.sections.rsvp as any;
  // Typewriter: bypass when animationsDisabled
  const headerTrigger = isInView;
  const headerType = useTypewriter("RSVP", parseBeatMs(cfg.header.charSpeed, detectedBpm), animationsDisabled ? 0 : parseBeatMs(cfg.header.startDelay, detectedBpm), !animationsDisabled && headerTrigger);
  const headerText = animationsDisabled ? "RSVP" : headerType.displayed;
  const headerDone = animationsDisabled || headerType.done;

  // Section-driven completion: call onSectionComplete when totalBars beats have elapsed.
  // RSVPSection has no audioBeatsDiff clock, so uses beatCount + entry-beat tracking.
  const TS = animConfig.audio.timeSignature[0] as number;
  const rsvpEntryBeatRef = useRef<number | null>(null);
  const rsvpCompletedRef = useRef(false);
  useEffect(() => {
    if (isInView) {
      if (rsvpEntryBeatRef.current === null) rsvpEntryBeatRef.current = beatCount;
    } else {
      rsvpEntryBeatRef.current = null;
      rsvpCompletedRef.current = false;
    }
  }, [isInView]);
  useEffect(() => {
    if (!isAutoScrolling || !isInView || rsvpCompletedRef.current || rsvpEntryBeatRef.current === null) return;
    const totalBeats = parseBarBeat(cfg.totalBars, TS);
    if (beatCount - rsvpEntryBeatRef.current >= totalBeats) {
      rsvpCompletedRef.current = true;
      onSectionComplete?.();
    }
  }, [beatCount, isAutoScrolling, isInView]);

  const giftsRef = useRef<HTMLElement>(null);
  const isGiftsInView = useInView(giftsRef, { once: false, amount: 0.15 });

  useEffect(() => {
    if (isInView && !headerDone) {
      onRegisterPause?.("rsvp-section", true);
    } else {
      onRegisterPause?.("rsvp-section", false);
    }
    return () => {
      onRegisterPause?.("rsvp-section", false);
    };
  }, [isInView, headerDone, onRegisterPause]);

  // ── Gifts section: 4-beat dwell then fire onSectionComplete to advance auto-scroll
  const giftsEntryBeatRef = useRef<number | null>(null);
  const [giftsDwelling, setGiftsDwelling] = useState(false);
  const giftsCompletedRef = useRef(false);

  useEffect(() => {
    if (isGiftsInView && giftsEntryBeatRef.current === null) {
      giftsEntryBeatRef.current = beatCount;
      setGiftsDwelling(true);
    }
    if (!isGiftsInView) {
      giftsEntryBeatRef.current = null;
      giftsCompletedRef.current = false;
      setGiftsDwelling(false);
    }
  }, [isGiftsInView]);

  useEffect(() => {
    if (!isGiftsInView || giftsEntryBeatRef.current === null || !giftsDwelling) return;
    if (beatCount - giftsEntryBeatRef.current >= 4) { // 4 beats ≈ 2.3s reading time
      setGiftsDwelling(false);
      if (isAutoScrolling && !giftsCompletedRef.current) {
        giftsCompletedRef.current = true;
        onSectionComplete?.();
      }
    }
  }, [beatCount, isGiftsInView, giftsDwelling, isAutoScrolling]);

  useEffect(() => {
    onRegisterPause?.("gifts-section", giftsDwelling);
    return () => onRegisterPause?.("gifts-section", false);
  }, [giftsDwelling, onRegisterPause]);

  // Sync state with existing rsvp
  useEffect(() => {
    if (rsvp) {
      setRsvpStatus(rsvp.status);
      setRsvpCount(rsvp.guestsCount ?? 2);
      setRsvpNotes(rsvp.notes || "");
    }
  }, [rsvp]);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Nomor rekening berhasil disalin!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRSVPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guest) return;

    startTransition(async () => {
      // 1. Submit RSVP Confirmation
      const rsvpRes = await submitRSVP(guest.id, guest.slug, {
        name: guest.name,
        status: rsvpStatus,
        guestsCount: rsvpStatus === "HADIR" ? rsvpCount : 0,
        notes: rsvpNotes,
      });

      // 2. Submit Wish/Guestbook (hanya jika ucapan baru diisi dan berbeda dengan ucapan sebelumnya)
      let wishRes = { success: true };
      const isNewNote = rsvpNotes.trim() && (!rsvp || rsvp.notes?.trim() !== rsvpNotes.trim());
      if (isNewNote) {
        wishRes = await submitWish(
          {
            name: guest.name,
            message: rsvpNotes,
          },
          guest.id,
          guest.slug
        );
      }

      if (rsvpRes.success && wishRes.success) {
        toast.success("Konfirmasi kehadiran & Doa Restu berhasil dikirim!");
        setIsEditing(false);

        // Update local client state
        if (onRSVPChange) {
          onRSVPChange({
            id: rsvpRes.data?.id || `local-rsvp-${Date.now()}`,
            status: rsvpStatus,
            guestsCount: rsvpStatus === "HADIR" ? rsvpCount : 0,
            notes: rsvpNotes,
          });
        }

        // 3. Instantly update the wishes board at the bottom
        if (rsvpNotes.trim() && setLocalWishes) {
          const mockNewWish = {
            id: `local-wish-${Date.now()}`,
            name: guest.name,
            message: rsvpNotes,
            status: "APPROVED",
            createdAt: new Date(),
          };
          setLocalWishes((prev: any[]) => [mockNewWish, ...prev]);
        }
      } else {
        toast.error("Gagal mengirim konfirmasi");
      }
    });
  };

  const bgImage =
    bgOverride ||
    settings.galleries?.[3]?.imageUrl ||
    settings.galleries?.[0]?.imageUrl ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  return (
    <div id="rsvp" className="scroll-mt-20 w-full" ref={sectionRef}>

      {/* 1. Unified RSVP & Doa Restu Form Section */}
      <section className="min-h-svh flex flex-col justify-start items-center py-10 px-6 text-center relative overflow-hidden snap-start snap-always w-full">
        {/* Background Image with Dark Overlay */}
        <div className="absolute inset-0 -z-10 select-none overflow-hidden">
          <Image
            src={bgImage}
            alt="Wedding Backdrop"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-card/80 z-0" />
        </div>

        <div className="w-full max-w-md mx-auto space-y-6 z-10">

          {/* Section title header */}
          <motion.div
            className="flex items-center gap-3 justify-start"
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 16 }}
            animate={(animationsDisabled || isInView) ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: animationsDisabled ? 0 : 0.5, ease: "easeOut" }}
          >
            <Mail className="h-6 w-6 text-foreground stroke-[2]" />
            <h3 className="text-2xl font-bold tracking-wide font-sans min-h-[2rem] flex items-center">
              <span>
                {headerText}
                {!animationsDisabled && isInView && !headerType.done && <Cursor />}
              </span>
            </h3>
          </motion.div>

          <motion.div
            initial={{ opacity: animationsDisabled ? 1 : 0, y: animationsDisabled ? 0 : 24 }}
            animate={(animationsDisabled || isInView) ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: animationsDisabled ? 0 : 0.5, ease: "easeOut", delay: animationsDisabled ? 0 : 0.15 }}
          >
            {!isVerified ? (
              /* Tampilan jika tautan tidak valid / tidak terverifikasi (Locked Mode) */
              <div className="bg-card rounded-3xl p-6 border space-y-6 text-left max-w-sm mx-auto shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                    <Mail className="h-5 w-5 stroke-[2]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground font-sans text-sm">
                      Tautan Pribadi Diperlukan
                    </h4>
                    <p className="text-xs text-foreground/60 font-sans leading-relaxed mt-0.5">
                      Silakan gunakan tautan undangan resmi yang dikirimkan oleh pengantin untuk melakukan konfirmasi RSVP.
                    </p>
                  </div>
                </div>

                <div className="bg-foreground/[0.03] border rounded-2xl p-4 text-[11px] text-foreground/50 leading-relaxed font-sans">
                  Tautan unik dengan CUID acak yang tidak dapat ditebak diperlukan untuk memverifikasi identitas tamu sebelum memproses data kehadiran dan ucapan demi keamanan.
                </div>

                <Button
                  type="button"
                  disabled
                  size='lg'
                  className="w-full opacity-50 cursor-not-allowed"
                >
                  Form RSVP Terkunci
                </Button>
              </div>
            ) : rsvp && !isEditing ? (
              /* Tampilan jika sudah mengisi (Success Card) */
              <div className="bg-card rounded-3xl p-6 border space-y-6 text-left max-w-sm mx-auto shadow-lg animate-in fade-in duration-300">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Check className="h-5 w-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground font-sans text-sm">
                      Konfirmasi Kehadiran Terkirim
                    </h4>
                    <p className="text-xs text-foreground/60 font-sans">
                      Terima kasih atas konfirmasi Anda!
                    </p>
                  </div>
                </div>
                {/* Push Notification Opt-in for Guest */}
                <div className="pt-4.5 border-t  space-y-2">
                  <p className="text-[10px] text-foreground/50 font-sans text-center leading-relaxed">
                    Aktifkan notifikasi pengingat!
                  </p>
                  <PushNotificationRegister role="GUEST" guestId={guest?.id} className="w-full" />
                </div>

                <Button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  size='lg'
                  className="w-full"
                >
                  Sunting Kehadiran
                </Button>
              </div>
            ) : (
              <form onSubmit={handleRSVPSubmit} className="space-y-6 text-left max-w-sm mx-auto">

                <h4 className="text-xl font-bold tracking-wide font-sans mb-6">
                  Konfirmasi RSVP &amp; Doa Restu
                </h4>

                {/* Nama Tamu Field */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                    Nama tamu
                  </Label>
                  <Input
                    type="text"
                    value={guest?.name || ""}
                    disabled
                    className="w-full bg-foreground/5 border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                {/* Konfirmasi Kehadiran Field */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                    konfirmasi kehadiran
                  </Label>
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      type="button"
                      onClick={() => setRsvpStatus("HADIR")}
                      className={cn(
                        "rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm",
                        rsvpStatus === "HADIR"
                          ? "bg-primary hover:bg-primary/90 text-foreground border-primary"
                          : "bg-foreground/10 text-foreground hover:bg-foreground/20 border-border"
                      )}
                    >
                      Saya hadir
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setRsvpStatus("TIDAK_HADIR")}
                      className={cn(
                        "rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm",
                        rsvpStatus === "TIDAK_HADIR"
                          ? "bg-primary hover:bg-primary/90 text-foreground border-primary"
                          : "bg-foreground/10 text-foreground hover:bg-foreground/20 border-border"
                      )}
                    >
                      Berhalangan
                    </Button>
                  </div>
                </div>

                {/* Jumlah Pax Field (Only shown if attending) */}
                {rsvpStatus === "HADIR" && (
                  <div className="space-y-1.5">
                    <Label className="text-xs text-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                      Jumlah pax / Jumlah tamu
                    </Label>
                    <Select
                      value={rsvpCount.toString()}
                      onValueChange={(value) => setRsvpCount(parseInt(value))}
                    >
                      <SelectTrigger className="w-full bg-foreground/5 border-border text-foreground">
                        <SelectValue placeholder="Pilih jumlah pax" />
                      </SelectTrigger>
                      <SelectContent className="bg-card text-foreground border">
                        <SelectGroup>
                          <SelectLabel>jumlah tamu</SelectLabel>
                          <SelectItem value="1">1 orang</SelectItem>
                          <SelectItem value="2">2 orang</SelectItem>
                          <SelectItem value="3">3 orang</SelectItem>
                          <SelectItem value="4">4 orang</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Doa Restu Field */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                    Doa Restu
                  </Label>
                  <Textarea
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder="Tulis ucapan selamat & doa restu Anda..."
                    className="w-full bg-foreground/5 border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                {/* Submit & Batal Buttons */}
                <div className="space-y-3 pt-2">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="w-full bg-primary"
                    size="lg"
                  >
                    {isPending ? (
                      <span className="flex items-center gap-1.5">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Mengirim...</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Send className="h-5 w-4" />
                        <span>Kirim RSV</span>
                      </span>
                    )}
                  </Button>

                  {isEditing && (
                    <Button
                      type="button"
                      onClick={() => {
                        // Reset to saved values
                        setRsvpStatus(rsvp.status);
                        setRsvpCount(rsvp.guestsCount ?? 2);
                        setRsvpNotes(rsvp.notes || "");
                        setIsEditing(false);
                      }}
                      className="w-full bg-transparent text-foreground/60 hover:text-foreground hover:bg-foreground/5 font-semibold py-4 px-6 rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-xs h-auto"
                    >
                      Batal
                    </Button>
                  )}
                </div>

              </form>
            )}
          </motion.div>

        </div>
      </section>

      {/* 3. Amplop Digital Gifts Section */}
      {settings.gifts?.length > 0 && (
        <section id="ampau" ref={giftsRef} className="min-h-svh flex flex-col justify-start items-center py-10 px-6 text-center relative overflow-hidden snap-start snap-always w-full border-t border-border">
          {/* Background Image with Dark Overlay */}
          <div className="absolute inset-0 -z-10 select-none overflow-hidden">
            <Image
              src={bgImage}
              alt="Wedding Backdrop"
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-card/80 z-0" />
          </div>

          <div className="w-full max-w-md mx-auto space-y-8 z-10">

            {/* Title Block */}
            <motion.div
              className="space-y-2 animate-fade-in"
              initial={{ opacity: 0, y: 16 }}
              animate={isGiftsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <h4 className="text-xl font-bold tracking-wide font-sans">
                Amplop Digital
              </h4>
              <p className="text-xs text-foreground/70 leading-relaxed font-sans max-w-sm mx-auto">
                Bagi bapak/ibu/rekan sekalian yang ingin mengirimkan kado amplop digital secara online dapat menggunakan opsi berikut:
              </p>
            </motion.div>

            {/* Grid of Bank accounts */}
            <div className="grid grid-cols-2 gap-4 w-full text-left">
              {settings.gifts.map((item: any, idx: number) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={isGiftsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 + idx * 0.1 }}
                  className="bg-foreground/10 backdrop-blur-sm rounded-3xl p-5 flex flex-col justify-between items-center text-center shadow-lg border border-border space-y-4 min-h-[190px]"
                >
                  <span className="text-[9px] uppercase font-extrabold tracking-widest px-3 py-1 bg-foreground/20 text-foreground rounded-full">
                    Bank
                  </span>

                  <div className="space-y-1">
                    <span className="font-bold text-sm block font-mono">
                      {item.bankName?.replace("Bank Central Asia (BCA)", "BCA") || "BCA"}
                    </span>
                    <div className="bg-foreground/10 py-2 px-3.5 rounded-xl font-mono text-xs tracking-wider font-bold shadow-inner max-w-full truncate">
                      {item.accountNumber}
                    </div>
                    <span className="text-[10px] text-foreground/70 font-bold block max-w-full truncate">
                      a.n {item.accountHolder}
                    </span>
                  </div>

                  <Button
                    onClick={() => handleCopyText(item.accountNumber, item.id)}
                    className="w-full bg-primary hover:bg-primary/90 text-foreground text-[10px] font-bold py-2 px-4 rounded-full flex items-center justify-center gap-1 transition-all duration-300 cursor-pointer shadow-sm h-auto"
                  >
                    {copiedId === item.id ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                    <span>{copiedId === item.id ? "tersalin" : "salin"}</span>
                  </Button>
                </motion.div>
              ))}
            </div>

          </div>
        </section>
      )}

    </div>
  );
});
