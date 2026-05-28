import React from "react";
import { Heart } from "lucide-react";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: () => void;
}

export function WelcomeScreen({ guest, settings, invitation, onOpen }: WelcomeScreenProps) {
  const bgImage = settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-between text-center p-6 bg-cover bg-center text-white"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.85)), url(${bgImage})`
      }}
    >
      <div className="pt-16 space-y-2">
        <span className="text-sm font-semibold tracking-widest text-pink-300 uppercase block animate-fade-in">
          {invitation.cover.title}
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mt-1 tracking-wider drop-shadow-md">
          {settings.groom?.nickname || "Groom"} &amp; {settings.bride?.nickname || "Bride"}
        </h1>
      </div>

      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/15 max-w-sm w-full space-y-4 shadow-2xl transition-all duration-500 hover:bg-white/15">
        <span className="text-xs text-pink-200 uppercase font-bold tracking-wider block">
          {invitation.cover.specialInvite}
        </span>
        <div className="text-slate-100 font-semibold text-lg drop-shadow-sm">
          {guest?.name || "Tamu Undangan"}
        </div>
        {guest?.category && (
          <span className="inline-flex px-3 py-1 bg-pink-500/25 text-pink-200 text-[10px] uppercase tracking-wider font-bold rounded-full border border-pink-550/30 shadow-sm">
            Kategori: {guest.category}
          </span>
        )}
        
        <button
          onClick={onOpen}
          className="w-full mt-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all hover:scale-[1.03] hover:shadow-pink-500/20 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Heart className="h-5 w-5 fill-white animate-pulse" />
          <span>{invitation.cover.openButton}</span>
        </button>
      </div>

      <div className="pb-10 text-xs text-white/50 tracking-wider">
        {invitation.cover.footer} &bull; {new Date().getFullYear()}
      </div>
    </div>
  );
}
