"use client";

import React from "react";
import { ChevronUp } from "lucide-react";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: () => void;
}

export function WelcomeScreen({ guest, onOpen }: WelcomeScreenProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-10 bg-primary text-white text-left select-none"
    >
      {/* Top spacing / blank area */}
      <div className="flex-1 flex flex-col justify-center max-w-sm mt-16 space-y-4">
        {/* Guest Greeting line */}
        <span className="text-2xl sm:text-3xl font-sans tracking-wide text-primary-foreground font-semibold block leading-tight">
          Welcome, {guest?.name || "Tur"}
        </span>

        {/* Large premium title stacked below */}
        <h1 className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-white leading-tight">
          A special day, thoughtfully shared.
        </h1>
      </div>

      {/* Centered circular Starts button at the bottom */}
      <div className="w-full flex justify-center pb-8">
        <button
          onClick={onOpen}
          className="w-24 h-24 rounded-full bg-foreground text-primary-foreground flex flex-col items-center justify-center gap-1.5 shadow-2xl transition-shadow cursor-pointer hover:shadow-black/25 active:scale-95 border-none outline-none z-10"
        >
          <ChevronUp className="h-6 w-6 text-primary-foreground stroke-[3.5]" />
          <span className="text-xs uppercase font-extrabold tracking-wider font-sans leading-none">
            Starts
          </span>
        </button>
      </div>
    </div>
  );
}
