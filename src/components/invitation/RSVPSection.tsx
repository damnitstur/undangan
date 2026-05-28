"use client";

import React, { useState, useTransition } from "react";
import { Mail, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitRSVP } from "@/lib/actions/rsvp";
import { submitWish } from "@/lib/actions/wishes";
import { cn } from "@/lib/utils";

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
      <section className="bg-[#1c1a1a] py-16 px-6 text-white text-center">
        <div className="max-w-md mx-auto space-y-8">
          
          {/* Section title header */}
          <div className="flex items-center gap-3 justify-start">
            <Mail className="h-6 w-6 text-white stroke-[2]" />
            <h3 className="text-2xl font-bold text-white tracking-wide font-sans">
              RSV
            </h3>
          </div>

          {/* Form container */}
          <form onSubmit={handleRSVPSubmit} className="space-y-6 text-left max-w-sm mx-auto">
            
            <h4 className="text-xl font-bold text-white tracking-wide font-sans mb-6">
              Konfirmasi RSV &amp; DOA Restu
            </h4>

            {/* Nama Tamu Field */}
            <div className="space-y-1.5">
              <label className="text-xs text-stone-300 font-semibold uppercase tracking-wider font-sans block ml-2">
                Nama tamu
              </label>
              <input
                type="text"
                value={guest?.name || ""}
                disabled
                className="w-full bg-[#f9f9f9] text-stone-900 border-none rounded-full px-5 py-3 text-sm font-medium focus:outline-none"
              />
            </div>

            {/* Konfirmasi Kehadiran Field */}
            <div className="space-y-1.5">
              <label className="text-xs text-stone-300 font-semibold uppercase tracking-wider font-sans block ml-2">
                konfirmasi kehadiran
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("HADIR")}
                  className={cn(
                    "py-3 px-6 rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm",
                    rsvpStatus === "HADIR"
                      ? "bg-[#67574b] text-white border-[#67574b]"
                      : "bg-white text-stone-800 border-transparent hover:bg-stone-50"
                  )}
                >
                  Saya hadir
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("TIDAK_HADIR")}
                  className={cn(
                    "py-3 px-6 rounded-full text-sm font-bold border transition-all duration-300 cursor-pointer shadow-sm",
                    rsvpStatus === "TIDAK_HADIR"
                      ? "bg-[#67574b] text-white border-[#67574b]"
                      : "bg-white text-stone-800 border-transparent hover:bg-stone-50"
                  )}
                >
                  Berhalangan
                </button>
              </div>
            </div>

            {/* Jumlah Pax Field (Only shown if attending) */}
            {rsvpStatus === "HADIR" && (
              <div className="space-y-1.5">
                <label className="text-xs text-stone-300 font-semibold uppercase tracking-wider font-sans block ml-2">
                  Jumlah pax / Jumlah tamu
                </label>
                <div className="relative">
                  <select
                    value={rsvpCount}
                    onChange={(e) => setRsvpCount(parseInt(e.target.value))}
                    className="w-full bg-[#f9f9f9] text-stone-900 border-none rounded-full px-5 py-3 text-sm font-medium focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="1">1 orang</option>
                    <option value="2">2 orang</option>
                    <option value="3">3 orang</option>
                    <option value="4">4 orang</option>
                  </select>
                  <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none text-stone-500 text-xs">
                    ▼
                  </div>
                </div>
              </div>
            )}

            {/* Doa Restu Field */}
            <div className="space-y-1.5">
              <label className="text-xs text-stone-300 font-semibold uppercase tracking-wider font-sans block ml-2">
                Doa Restu
              </label>
              <textarea
                value={rsvpNotes}
                onChange={(e) => setRsvpNotes(e.target.value)}
                placeholder="Tulis ucapan selamat & doa restu Anda..."
                className="w-full bg-[#f9f9f9] text-stone-900 border-none rounded-3xl p-5 text-sm min-h-[120px] focus:outline-none placeholder:text-stone-400 font-sans"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#67574b] hover:bg-[#52443a] text-white font-bold py-3.5 px-6 rounded-full transition-all duration-300 hover:scale-[1.01] active:scale-99 flex items-center justify-center gap-2 cursor-pointer text-sm shadow-md"
              >
                {isPending ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Mengirim...</span>
                  </span>
                ) : (
                  <span>Kirim RSV</span>
                )}
              </button>
            </div>

          </form>

        </div>
      </section>

      {/* 2. Dotted divider line */}
      <div className="flex items-center justify-between gap-4 text-xs font-serif py-4 w-full max-w-xs mx-auto text-stone-600">
        <span className="flex-1 border-b border-dotted border-stone-600 h-1"></span>
        <span className="uppercase tracking-[0.2em] text-[10px] text-stone-300 font-bold">
          {settings.groom?.nickname || "Pria"} &amp; {settings.bride?.nickname || "Nita"}
        </span>
        <span className="flex-1 border-b border-dotted border-stone-600 h-1"></span>
      </div>

      {/* 3. Amplop Digital Gifts Section */}
      {settings.gifts?.length > 0 && (
        <section className="bg-[#1c1a1a] py-16 px-6 text-white text-center border-t border-white/5">
          <div className="max-w-md mx-auto space-y-8">
            
            {/* Title Block */}
            <div className="space-y-2">
              <h4 className="text-xl font-bold text-white tracking-wide font-sans">
                Kado Pernikahan (Amplop Digital)
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed font-sans max-w-sm mx-auto">
                Bagi bapak/ibu/rekan sekalian yang ingin mengirimkan kado amplop digital secara online dapat menggunakan opsi berikut:
              </p>
            </div>

            {/* Grid of Bank accounts */}
            <div className="grid grid-cols-2 gap-4 w-full text-left">
              {settings.gifts.map((item: any) => (
                <div 
                  key={item.id} 
                  className="bg-white rounded-3xl p-5 flex flex-col justify-between items-center text-center shadow-lg border border-white/5 space-y-4 min-h-[190px]"
                >
                  <span className="text-[9px] uppercase font-extrabold tracking-widest px-3 py-1 bg-[#1c1a1a] text-white rounded-full">
                    Bank
                  </span>
                  
                  <div className="space-y-1">
                    <span className="font-bold text-stone-900 text-sm block font-mono">
                      {item.bankName?.replace("Bank Central Asia (BCA)", "BCA") || "BCA"}
                    </span>
                    <div className="bg-[#1c1a1a] text-white py-2 px-3.5 rounded-xl font-mono text-xs tracking-wider font-bold shadow-inner max-w-full truncate">
                      {item.accountNumber}
                    </div>
                    <span className="text-[10px] text-stone-600 font-bold block max-w-full truncate">
                      a.n {item.accountHolder}
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopyText(item.accountNumber, item.id)}
                    className="w-full bg-[#67574b] hover:bg-[#52443a] text-white text-[10px] font-bold py-2 px-4 rounded-full flex items-center justify-center gap-1 transition-all duration-300 cursor-pointer shadow-sm"
                  >
                    {copiedId === item.id ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                    <span>{copiedId === item.id ? "tersalin" : "salin"}</span>
                  </button>
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
