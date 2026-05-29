"use client";

import React from "react";
import { ChevronUp } from "lucide-react";
import { motion } from "framer-motion";

interface WelcomeScreenProps {
  guest: any;
  settings: any;
  invitation: any;
  onOpen: () => void;
}

export function WelcomeScreen({ guest, settings, invitation, onOpen }: WelcomeScreenProps) {
  // Stagger variants for the entrance animations
  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.18,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 24, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit={{ y: "-100vh" }}
      transition={{
        y: { duration: 0.85, ease: [0.76, 0, 0.24, 1] as const } // premium cubic-bezier exit wipe
      }}
      variants={containerVariants}
      className="fixed inset-0 z-50 flex flex-col justify-between p-10 bg-primary text-white text-left select-none"
    >
      {/* Top spacing / blank area */}
      <div className="flex-1 flex flex-col justify-center max-w-sm mt-16 space-y-4">
        {/* Guest Greeting line */}
        <motion.div variants={itemVariants}>
          <span className="text-2xl sm:text-3xl font-sans tracking-wide text-primary-foreground font-semibold block leading-tight">
            Welcome, {guest?.name || "Tur"}
          </span>
        </motion.div>

        {/* Large premium title stacked below */}
        <motion.div variants={itemVariants}>
          <h1 className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-white leading-tight">
            A special day, thoughtfully shared.
          </h1>
        </motion.div>
      </div>

      {/* Centered circular Starts button at the bottom */}
      <motion.div 
        variants={itemVariants}
        className="w-full flex justify-center pb-8"
      >
        <motion.button
          onClick={onOpen}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={{ y: [0, -6, 0] }}
          transition={{
            y: {
              repeat: Infinity,
              duration: 2.2,
              ease: "easeInOut"
            },
            type: "spring",
            stiffness: 200,
            damping: 10
          }}
          className="w-24 h-24 rounded-full bg-foreground text-primary-foreground flex flex-col items-center justify-center gap-1.5 shadow-2xl transition-shadow cursor-pointer hover:shadow-black/25 active:scale-95 border-none outline-none z-10"
        >
          <ChevronUp className="h-6 w-6 text-primary-foreground stroke-[3.5]" />
          <span className="text-xs uppercase font-extrabold tracking-wider font-sans leading-none">
            Starts
          </span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
