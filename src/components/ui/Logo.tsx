"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * NusaCare Logo Component
 *
 * Source of Truth: NusaCare_Design_System.md (Section 17 - Logo usage)
 * - Primary logo: Pink/blue full-color mark on white/light background.
 * - Dark background: Displayed inside a high-contrast container/badge when over dark surfaces.
 * - Monochrome: Restricted to single-color production mediums.
 * - Recommended safe area:
 *   • At least 16px around logo on mobile (e.g., MobileShell header px-4)
 *   • At least 24px on dashboard header (e.g., Sidebar header px-6)
 *
 * Note: Component props ('card', 'plain', 'dark', 'badge') are UI component implementation
 * presentation modes to guarantee contrast and clear space across application layouts.
 */
export interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl";
  /** UI implementation variant: 'card' (default), 'plain', 'dark' (on navy), or 'badge' (elevated) */
  variant?: "card" | "plain" | "dark" | "badge";
  showText?: boolean;
  /** Layout orientation: 'horizontal' (default, side-by-side) or 'vertical' (logo above text) */
  orientation?: "horizontal" | "vertical";
  tagline?: string;
  taglineClassName?: string;
  className?: string;
  imageClassName?: string;
}

const sizeConfig = {
  sm: {
    box: "h-8 w-8",
    mark: 24,
    markClass: "h-6 w-6",
    text: "text-body font-extrabold",
    tag: "text-[9px]",
  },
  md: {
    box: "h-10 w-10",
    mark: 32,
    markClass: "h-8 w-8",
    text: "text-h4 font-extrabold",
    tag: "text-[10px]",
  },
  lg: {
    box: "h-14 w-14",
    mark: 48,
    markClass: "h-12 w-12",
    text: "text-h3 font-extrabold",
    tag: "text-caption",
  },
  xl: {
    box: "h-28 w-28",
    mark: 80,
    markClass: "max-h-20 max-w-20",
    text: "text-h2 font-extrabold",
    tag: "text-body-sm",
  },
};

const variantConfig = {
  card: "rounded-xl bg-white p-1 shadow-nc-sm border border-nc-border/40",
  plain: "bg-transparent p-0",
  dark: "rounded-xl bg-white p-1 shadow-nc-md border border-white/20",
  badge: "rounded-2xl bg-white p-2 shadow-nc-md border border-nc-border/60",
};

export function Logo({
  size = "md",
  variant = "card",
  showText = false,
  orientation = "horizontal",
  tagline,
  taglineClassName,
  className,
  imageClassName,
  ...props
}: LogoProps) {
  const cfg = sizeConfig[size];
  const isVertical = orientation === "vertical";

  return (
    <div
      className={cn(
        "inline-flex select-none",
        isVertical ? "flex-col items-center gap-2 text-center" : "items-center gap-2.5",
        className
      )}
      {...props}
    >
      {/* Mark container providing 1:1 aspect containment and internal clear spacing */}
      <div
        className={cn(
          "relative flex items-center justify-center flex-shrink-0 transition-transform",
          cfg.box,
          variantConfig[variant]
        )}
      >
        <Image
          src="/docs/logo.png"
          alt="NusaCare Logo"
          width={cfg.mark}
          height={cfg.mark}
          priority
          className={cn(
            "object-contain aspect-square",
            cfg.markClass,
            imageClassName
          )}
        />
      </div>

      {showText && (
        <div className={cn("flex flex-col", isVertical ? "text-center items-center" : "text-left")}>
          <span
            className={cn("tracking-tight text-nc-navy leading-none", cfg.text)}
          >
            NusaCare
          </span>
          {tagline && (
            <span
              className={cn(
                "mt-1 font-semibold text-nc-gray leading-none",
                cfg.tag,
                taglineClassName
              )}
            >
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
