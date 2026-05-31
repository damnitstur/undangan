"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useRef } from "react";
import { motion, useInView } from "motion/react";

export function InvitationFooter() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.5 });

  return (
    <footer ref={ref} className="w-full py-10 px-6 flex flex-col items-center gap-3 select-none">

      {/* Divider with heart */}
      <motion.div
        className="flex items-center gap-3 w-full max-w-md"
        initial={{ opacity: 0, scaleX: 0.6 }}
        animate={isInView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.6 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex-1 h-px bg-foreground/8" />
        <Heart className="h-3 w-3 text-foreground/20 fill-foreground/20" />
        <div className="flex-1 h-px bg-foreground/8" />
      </motion.div>

      {/* Credit block */}
      <motion.div
        className="text-center space-y-1.5"
        initial={{ opacity: 0, y: 12 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
      >
        <p className="text-xs text-foreground font-sans tracking-wide">
          A digital experience by{" "}
          <Link
            href="https://instagram.com/damnitstur"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-foreground hover:text-foreground/80 transition-colors"
          >
            it's Tur
          </Link>
        </p>
        <p className="text-xs text-foreground font-sans tracking-wide">
          Developer @{" "}
          <Link
            href="https://vilarian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-foreground/40 hover:text-foreground/70 transition-colors"
          >
            vilarian.com
          </Link>
        </p>
      </motion.div>

      {/* Bottom padding for nav */}
      <div className="h-14" />

    </footer>
  );
}
