"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, Heart, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface WishComment {
  id: string;
  name: string;
  message: string;
  createdAt: Date | string;
  likes: number;
  isLiked: boolean;
  replies: Array<{
    name: string;
    message: string;
    createdAt: Date | string;
  }>;
}

interface WishesSectionProps {
  guest: any;
  settings: any;
  invitation: any;
  initialWishes: any[];
}

export function WishesSection({ guest, settings, invitation, initialWishes }: WishesSectionProps) {
  const [wishesList, setWishesList] = useState<WishComment[]>([]);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const bgImage = settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600";

  useEffect(() => {
    if (initialWishes) {
      // Map initial wishes to a rich comment object with mock likes and replies for social interactions
      const formatted: WishComment[] = initialWishes.map((w, idx) => ({
        id: w.id,
        name: w.name,
        message: w.message,
        createdAt: w.createdAt,
        likes: w.likes || Math.floor(Math.random() * 80) + 15,
        isLiked: w.isLiked || false,
        replies: w.replies || [
          {
            name: "Admin",
            message: "Aamiin YRA, terima kasih banyak atas doa restu dan kehadirannya ya!",
            createdAt: new Date(new Date(w.createdAt).getTime() + 1800000)
          }
        ]
      }));
      setWishesList(formatted);
    }
  }, [initialWishes]);

  // Extract initials for the avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Human-readable relative time formatter (e.g. 1 hari, 2 jam, Baru saja)
  const formatRelativeTime = (date: Date | string) => {
    const now = new Date();
    const wishDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - wishDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      if (diffHours === 0) {
        return "Baru saja";
      }
      return `${diffHours} jam`;
    }
    return `${diffDays} hari`;
  };

  // Like toggler
  const handleToggleLike = (id: string) => {
    setWishesList(prevList => 
      prevList.map(item => {
        if (item.id === id) {
          return {
            ...item,
            isLiked: !item.isLiked,
            likes: item.isLiked ? item.likes - 1 : item.likes + 1
          };
        }
        return item;
      })
    );
  };

  // Add sub-comment reply
  const handleAddReply = (id: string) => {
    if (!replyText.trim()) return;

    setWishesList(prevList =>
      prevList.map(item => {
        if (item.id === id) {
          return {
            ...item,
            replies: [
              ...item.replies,
              {
                name: guest?.name || "Tamu Undangan",
                message: replyText,
                createdAt: new Date()
              }
            ]
          };
        }
        return item;
      })
    );

    setReplyText("");
    setActiveReplyId(null);
  };

  return (
    <section id="wishes" className="bg-[#1c1a1a] py-16 px-6 text-white text-center scroll-mt-20 border-t border-white/5">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* 1. Header (Left-aligned) */}
        <div className="flex items-center gap-3 justify-start">
          <MessageSquare className="h-6 w-6 text-white stroke-[2]" />
          <h3 className="text-2xl font-bold text-white tracking-wide font-sans">
            Do'a Restu
          </h3>
        </div>

        {/* 2. Beautiful Main Couple Grayscale Photo Card */}
        <div className="relative aspect-square w-full bg-stone-850 rounded-3xl overflow-hidden border border-white/10 shadow-lg group cursor-pointer">
          <img
            src={bgImage}
            alt="Wedding Couple Doa Restu"
            className="h-full w-full object-cover grayscale contrast-[1.15] brightness-90 group-hover:scale-[1.02] transition-all duration-500"
          />
          <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity">
            <div className="p-3 bg-black/35 backdrop-blur-md rounded-2xl border border-white/20 text-white/90 shadow-md">
              <ImageIcon className="h-5 w-5 stroke-[1.5]" />
            </div>
          </div>
        </div>

        {/* 3. Instagram-Style Guestbook Sheet (Starts under photo, rounded top) */}
        <div className="rounded-t-[36px] bg-white text-stone-900 shadow-2xl -mx-6 p-6 space-y-6 pt-8 pb-16 transition-all duration-300">
          
          {/* Sheet Title */}
          <h4 className="text-xs uppercase font-extrabold tracking-widest text-stone-400 font-sans">
            Do'a Restu
          </h4>

          {/* Scrolling Feed Container */}
          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1 text-left custom-scrollbar">
            {wishesList.length > 0 ? (
              wishesList.map((w) => (
                <div key={w.id} className="flex gap-3 items-start border-b border-stone-100 pb-5 last:border-b-0 last:pb-0">
                  
                  {/* Left Column: Avatar */}
                  <div className="w-10 h-10 rounded-full bg-[#2a302e] text-white flex items-center justify-center font-bold text-xs shrink-0 select-none shadow-sm font-sans">
                    {getInitials(w.name)}
                  </div>
                  
                  {/* Middle Column: Comment Body & nested replies */}
                  <div className="flex-1 space-y-1">
                    <div className="text-xs font-sans">
                      <span className="font-bold text-stone-900 mr-2">{w.name.toLowerCase()}</span>
                      <span className="text-[10px] text-stone-400 font-semibold">{formatRelativeTime(w.createdAt)}</span>
                    </div>
                    
                    <p className="text-xs text-stone-750 leading-relaxed font-sans pr-3 font-normal">
                      "{w.message}"
                    </p>
                    
                    {/* Replies button triggers */}
                    <div className="flex items-center gap-4 pt-1">
                      <button 
                        onClick={() => {
                          setActiveReplyId(activeReplyId === w.id ? null : w.id);
                          setReplyText("");
                        }}
                        className="text-[10px] font-extrabold text-stone-500 hover:text-stone-900 cursor-pointer font-sans"
                      >
                        Balas
                      </button>
                    </div>

                    {/* Sub-replies loop */}
                    {w.replies && w.replies.length > 0 && (
                      <div className="mt-3.5 pl-3.5 border-l-2 border-stone-100 space-y-3.5">
                        {w.replies.map((reply, rIdx) => (
                          <div key={rIdx} className="flex gap-2.5 items-start">
                            <div className="w-6 h-6 rounded-full bg-stone-100 text-stone-700 flex items-center justify-center font-extrabold text-[8px] shrink-0 font-sans shadow-inner">
                              {getInitials(reply.name)}
                            </div>
                            <div className="flex-1 space-y-0.5">
                              <div className="text-[10px] font-sans">
                                <span className="font-bold text-stone-900 mr-1.5">{reply.name.toLowerCase()}</span>
                                <span className="text-[8px] text-stone-400 font-semibold">{formatRelativeTime(reply.createdAt)}</span>
                              </div>
                              <p className="text-[10px] text-stone-600 leading-relaxed font-sans font-normal">
                                {reply.message}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Interactive Inline Input Field for Balas */}
                    {activeReplyId === w.id && (
                      <div className="mt-3 flex gap-2 items-center">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Tulis balasan..."
                          className="flex-1 bg-stone-50 border border-stone-200 rounded-full px-4 py-1.5 text-[11px] text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#67574b] font-sans"
                        />
                        <button 
                          onClick={() => handleAddReply(w.id)}
                          className="text-[10px] font-bold text-[#67574b] hover:text-[#52443a] px-3.5 cursor-pointer font-sans"
                        >
                          Kirim
                        </button>
                      </div>
                    )}

                  </div>

                  {/* Right Column: Heart like trigger */}
                  <div className="flex flex-col items-center gap-0.5 shrink-0 select-none">
                    <button 
                      onClick={() => handleToggleLike(w.id)}
                      className="text-stone-300 hover:text-rose-500 transition-colors duration-200 cursor-pointer"
                    >
                      <Heart 
                        className={cn(
                          "h-4 w-4 transition-all duration-300 stroke-[2]", 
                          w.isLiked ? "fill-rose-500 text-rose-500 scale-110" : "text-stone-700"
                        )} 
                      />
                    </button>
                    <span className="text-[9px] font-extrabold text-stone-500 font-sans tracking-tight">
                      {w.likes}
                    </span>
                  </div>

                </div>
              ))
            ) : (
              <p className="text-xs text-stone-400 text-center py-10 bg-stone-50 rounded-2xl font-sans">
                Belum ada ucapan doa restu tersemat.
              </p>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
