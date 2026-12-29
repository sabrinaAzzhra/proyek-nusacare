"use client";

import React from "react";
import { motion } from "framer-motion";
import { ENV } from "@/config/env";
import { floatVariants } from "@/lib/motion/variants";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { Logo } from "@/components/ui/Logo";

export interface LoadingScreenProps {
  message?: string;
  text?: string;
  fullScreen?: boolean;
}

export function LoadingScreen({
  message,
  text,
  fullScreen = true,
}: LoadingScreenProps) {
  const displayMessage = message || text;
  const isReduced = useReducedMotion();

  const containerClasses = fullScreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-nc-bg p-6"
    : "flex min-h-[380px] w-full flex-col items-center justify-center bg-nc-bg p-6";

  return (
    <div
      role="progressbar"
      aria-label="Memuat NusaCare"
      className={containerClasses}
    >
      {/* Centered Logo with Soft Gradient Aura */}
      <div className="relative flex items-center justify-center">
        {/* Soft Radial Gradient Aura */}
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full bg-gradient-to-tr from-nc-pink-500/20 via-nc-purple-500/20 to-nc-blue-500/20 blur-2xl"
        />

        {/* Floating Logo Container */}
        <motion.div
          variants={isReduced ? undefined : floatVariants}
          initial="initial"
          animate="animate"
          className="relative z-10 flex items-center justify-center"
        >
          <Logo size="xl" variant="badge" />
        </motion.div>
      </div>

      {/* Brand Title & Tagline */}
      <div className="mt-6 text-center">
        <h2 className="text-h2 font-extrabold tracking-tight text-nc-navy">
          {ENV.APP_NAME}
        </h2>
        <p className="mt-1 text-body-sm font-medium text-nc-gray">
          {ENV.APP_TAGLINE}
        </p>
      </div>

      {/* Loading Dots Indicator */}
      <div className="mt-6 flex items-center gap-2" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-nc-pink-500 to-nc-blue-500"
            animate={
              isReduced
                ? undefined
                : {
                    scale: [0.8, 1.2, 0.8],
                    opacity: [0.5, 1, 0.5],
                  }
            }
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Optional Context Message */}
      {displayMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-caption font-medium text-nc-gray"
        >
          {displayMessage}
        </p>
      )}
    </div>
  );
}
