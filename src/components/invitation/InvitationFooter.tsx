"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useRef, useEffect } from "react";
import { motion, useInView } from "motion/react";
import animConfig from "@/data/animation-config.json";

export function InvitationFooter({ onInView }: { onInView?: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.5 });
  const cfg = (animConfig.sections as any).footer;

  useEffect(() => {
    if (isInView) onInView?.();
  }, [isInView]);


  return (
    <footer ref={ref} className="w-full py-16 max-w-md flex flex-col items-center gap-3 select-none snap-start snap-always border-t">

      {/* Divider with heart */}
      <motion.div
        className="flex items-center gap-3 w-full"
        initial={{ opacity: 0, scaleX: 0.6 }}
        animate={isInView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.6 }}
        transition={{ duration: cfg.elements.divider.duration as number, ease: "easeOut" }}
      >
        <div className="flex-1 h-px bg-muted" />
        <Heart className="h-3 w-3 fill-green-600 stroke-none" />
        <div className="flex-1 h-px bg-muted" />
      </motion.div>

      {/* Credit block */}
      <motion.div
        className="text-center space-y-1"
        initial={{ opacity: 0, y: 12 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: cfg.elements.credit.duration as number, ease: "easeOut", delay: cfg.elements.credit.delay as number }}
      >
        <p className="text-xs font-sans tracking-wide">Graphic & Web Designer</p>
        <p className="text-xs font-sans tracking-wide">
          A digital experience by{" "}
          <Link
            href="https://instagram.com/damnitstur"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-green-600 hover:text-green-500 transition-colors"
          >
            it's Tur
          </Link>
        </p>
        <p className="text-xs font-sans tracking-wide">
          2026 ©{" "}
          <Link
            href="https://vilarian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:text-white/70 transition-colors"
          >
            Team V.R
          </Link>
        </p>
      </motion.div>

      {/* Bottom padding for nav */}
      <div className="h-14" />

    </footer>
  );
}
