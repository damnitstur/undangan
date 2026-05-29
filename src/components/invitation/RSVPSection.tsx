"use client";

import React, { useState, useTransition } from "react";
import { Mail, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitRSVP } from "@/lib/actions/rsvp";
import { submitWish } from "@/lib/actions/wishes";
import { cn } from "@/lib/utils";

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
} from "@/components/ui/select";

interface RSVPSectionProps {
  guest: any;
  settings: any;
  invitation: any;
  setLocalWishes?: React.Dispatch<React.SetStateAction<any[]>>;
}

export function RSVPSection({ guest, settings, invitation, setLocalWishes }: RSVPSectionProps) {
  const [rsvpStatus, setRsvpStatus] = useState<"HADIR" | "TIDAK_HADIR">("HADIR");
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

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
      const rsvpRes = await submitRSVP(guest.id, {
        name: guest.name,
        status: rsvpStatus,
        guestsCount: rsvpStatus === "HADIR" ? rsvpCount : 0,
        notes: rsvpNotes,
      });

      // 2. Submit Wish/Guestbook (if they wrote any Doa Restu!)
      let wishRes = { success: true };
      if (rsvpNotes.trim()) {
        wishRes = await submitWish({
          name: guest.name,
          message: rsvpNotes,
        });
      }

      if (rsvpRes.success && wishRes.success) {
        toast.success("Konfirmasi kehadiran & Doa Restu berhasil dikirim!");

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

  return (
    <div id="rsvp" className="scroll-mt-20">

      {/* 1. Unified RSV & Doa Restu Form Section */}
      <section className="bg-foreground py-16 px-6 text-primary-foreground text-center">
        <div className="max-w-md mx-auto space-y-8">

          {/* Section title header */}
          <div className="flex items-center gap-3 justify-start">
            <Mail className="h-6 w-6 text-primary-foreground stroke-[2]" />
            <h3 className="text-2xl font-bold text-primary-foreground tracking-wide font-sans">
              RSV
            </h3>
          </div>

          {/* Form container */}
          <form onSubmit={handleRSVPSubmit} className="space-y-6 text-left max-w-sm mx-auto">

            <h4 className="text-xl font-bold text-primary-foreground tracking-wide font-sans mb-6">
              Konfirmasi RSV &amp; DOA Restu
            </h4>

            {/* Nama Tamu Field */}
            <div className="space-y-1.5">
              <Label className="text-xs text-primary-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                Nama tamu
              </Label>
              <Input
                type="text"
                value={guest?.name || ""}
                disabled
                className="w-full bg-primary-foreground text-foreground border-none rounded-full px-5 py-6 text-sm font-medium focus-visible:ring-0 disabled:opacity-100 disabled:cursor-not-allowed"
              />
            </div>

            {/* Konfirmasi Kehadiran Field */}
            <div className="space-y-1.5">
              <Label className="text-xs text-primary-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                konfirmasi kehadiran
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  type="button"
                  onClick={() => setRsvpStatus("HADIR")}
                  className={cn(
                    "py-6 px-6 rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm h-auto",
                    rsvpStatus === "HADIR"
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
                      : "bg-primary-foreground text-foreground hover:bg-primary-foreground/90 border-transparent"
                  )}
                >
                  Saya hadir
                </Button>
                <Button
                  type="button"
                  onClick={() => setRsvpStatus("TIDAK_HADIR")}
                  className={cn(
                    "py-6 px-6 rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm h-auto",
                    rsvpStatus === "TIDAK_HADIR"
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
                      : "bg-primary-foreground text-foreground hover:bg-primary-foreground/90 border-transparent"
                  )}
                >
                  Berhalangan
                </Button>
              </div>
            </div>

            {/* Jumlah Pax Field (Only shown if attending) */}
            {rsvpStatus === "HADIR" && (
              <div className="space-y-1.5">
                <Label className="text-xs text-primary-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                  Jumlah pax / Jumlah tamu
                </Label>
                <Select
                  value={rsvpCount.toString()}
                  onValueChange={(value) => setRsvpCount(parseInt(value))}
                >
                  <SelectTrigger className="w-full bg-primary-foreground text-foreground border-none rounded-full px-5 py-6 text-sm font-medium focus:ring-0 cursor-pointer h-auto [&>span]:flex [&>span]:items-center [&>svg]:text-foreground/50 [&>svg]:h-4 [&>svg]:w-4">
                    <SelectValue placeholder="Pilih jumlah pax" />
                  </SelectTrigger>
                  <SelectContent className="bg-primary-foreground border border-foreground/10 rounded-2xl shadow-xl text-foreground">
                    <SelectItem value="1" className="cursor-pointer focus:bg-foreground/5 focus:text-foreground font-medium">1 orang</SelectItem>
                    <SelectItem value="2" className="cursor-pointer focus:bg-foreground/5 focus:text-foreground font-medium">2 orang</SelectItem>
                    <SelectItem value="3" className="cursor-pointer focus:bg-foreground/5 focus:text-foreground font-medium">3 orang</SelectItem>
                    <SelectItem value="4" className="cursor-pointer focus:bg-foreground/5 focus:text-foreground font-medium">4 orang</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Doa Restu Field */}
            <div className="space-y-1.5">
              <Label className="text-xs text-primary-foreground/80 font-semibold uppercase tracking-wider font-sans block ml-2">
                Doa Restu
              </Label>
              <Textarea
                value={rsvpNotes}
                onChange={(e) => setRsvpNotes(e.target.value)}
                placeholder="Tulis ucapan selamat & doa restu Anda..."
                className="w-full bg-primary-foreground text-foreground border-none rounded-3xl p-5 text-sm min-h-[120px] focus-visible:ring-0 placeholder:text-foreground/40 font-sans"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 px-6 rounded-full transition-all duration-300 hover:scale-[1.01] active:scale-99 flex items-center justify-center gap-2 cursor-pointer text-sm shadow-md h-auto"
              >
                {isPending ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mengirim...</span>
                  </span>
                ) : (
                  <span>Kirim RSV</span>
                )}
              </Button>
            </div>

          </form>

        </div>
      </section>

      {/* 2. Dotted divider line */}
      <div className="flex items-center justify-between gap-4 text-xs font-serif py-4 w-full max-w-xs mx-auto text-primary-foreground/30">
        <span className="flex-1 border-b border-dotted border-primary-foreground/20 h-1"></span>
        <span className="uppercase tracking-[0.2em] text-[10px] text-primary-foreground font-bold">
          {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
        </span>
        <span className="flex-1 border-b border-dotted border-primary-foreground/20 h-1"></span>
      </div>

      {/* 3. Amplop Digital Gifts Section */}
      {settings.gifts?.length > 0 && (
        <section className="bg-foreground py-16 px-6 text-primary-foreground text-center border-t border-primary-foreground/5">
          <div className="max-w-md mx-auto space-y-8">

            {/* Title Block */}
            <div className="space-y-2">
              <h4 className="text-xl font-bold text-primary-foreground tracking-wide font-sans">
                Kado Pernikahan (Amplop Digital)
              </h4>
              <p className="text-xs text-primary-foreground/60 leading-relaxed font-sans max-w-sm mx-auto">
                Bagi bapak/ibu/rekan sekalian yang ingin mengirimkan kado amplop digital secara online dapat menggunakan opsi berikut:
              </p>
            </div>

            {/* Grid of Bank accounts */}
            <div className="grid grid-cols-2 gap-4 w-full text-left">
              {settings.gifts.map((item: any) => (
                <div
                  key={item.id}
                  className="bg-primary-foreground rounded-3xl p-5 flex flex-col justify-between items-center text-center shadow-lg border border-primary-foreground/5 space-y-4 min-h-[190px]"
                >
                  <span className="text-[9px] uppercase font-extrabold tracking-widest px-3 py-1 bg-foreground text-primary-foreground rounded-full">
                    Bank
                  </span>

                  <div className="space-y-1">
                    <span className="font-bold text-foreground text-sm block font-mono">
                      {item.bankName?.replace("Bank Central Asia (BCA)", "BCA") || "BCA"}
                    </span>
                    <div className="bg-foreground text-primary-foreground py-2 px-3.5 rounded-xl font-mono text-xs tracking-wider font-bold shadow-inner max-w-full truncate">
                      {item.accountNumber}
                    </div>
                    <span className="text-[10px] text-foreground/60 font-bold block max-w-full truncate">
                      a.n {item.accountHolder}
                    </span>
                  </div>

                  <Button
                    onClick={() => handleCopyText(item.accountNumber, item.id)}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-[10px] font-bold py-2 px-4 rounded-full flex items-center justify-center gap-1 transition-all duration-300 cursor-pointer shadow-sm h-auto"
                  >
                    {copiedId === item.id ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                    <span>{copiedId === item.id ? "tersalin" : "salin"}</span>
                  </Button>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
