"use client";

import Link from "next/link";
import { Bird } from "lucide-react";
import { useRef, useEffect } from "react";
import { motion, useInView } from "motion/react";
import animConfig from "@/data/animation-config.json";

// Module-level constants — stable references, tidak dibuat ulang tiap render
const IF_cfg = (animConfig.sections as any).footer;
const IF_DIVIDER_I = { opacity: 0, scaleX: 0.6 } as const;
const IF_DIVIDER_A = { opacity: 1, scaleX: 1 } as const;
const IF_CREDIT_I = { opacity: 0, y: 12 } as const;
const IF_CREDIT_A = { opacity: 1, y: 0 } as const;
const IF_DIVIDER_T = { duration: (IF_cfg?.elements?.divider?.duration ?? 0.5) as number, ease: "easeOut" } as const;
const IF_CREDIT_T = { duration: (IF_cfg?.elements?.credit?.duration ?? 0.55) as number, ease: "easeOut", delay: (IF_cfg?.elements?.credit?.delay ?? 0.1) as number } as const;

export function InvitationFooter({ onInView }: { onInView?: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.5 });

  useEffect(() => {
    if (isInView) onInView?.();
  }, [isInView]);


  return (
    <footer ref={ref} className="w-full py-16 max-w-md flex flex-col items-center gap-3 select-none snap-start snap-always border-t">
      <motion.div
        className="flex items-center w-full"
        initial={IF_DIVIDER_I}
        animate={isInView ? IF_DIVIDER_A : IF_DIVIDER_I}
        transition={IF_DIVIDER_T}
      >
        <div className="flex-1 h-px border" />
        <Bird className="stroke-[1.2] w-5" />
        <Bird className="stroke-[1.2] w-5 scale-x-[-1]" />
        <div className="flex-1 h-px border" />
      </motion.div>

      <motion.div
        className="text-center space-y-1"
        initial={IF_CREDIT_I}
        animate={isInView ? IF_CREDIT_A : IF_CREDIT_I}
        transition={IF_CREDIT_T}
      >
        <small className="text-xs font-sans tracking-wide">
          A digital experience by{" "}
        </small>
        <div className="flex gap-1">
          <p className="text-xs font-sans tracking-wide">
            <Link
              href="https://instagram.com/damnitstur"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-green-600 hover:text-green-500 transition-colors"
            >
              It's Tur
            </Link>
          </p>
          <p className="text-xs font-sans tracking-wide">

            | Graphic & Web Designers</p>
        </div>
        <p className="text-xs font-sans text-muted-foreground tracking-wide">
          2026 ©{" "}
          <Link
            href="https://vilarian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:text-white/70 transition-colors"
          >
            Team V.R.
          </Link>
        </p>
      </motion.div>

      {/* Bottom padding for nav */}
      <div className="h-14" />

    </footer>
  );
}
