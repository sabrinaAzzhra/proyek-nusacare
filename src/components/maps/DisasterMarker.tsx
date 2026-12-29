"use client";

import React from "react";
import { AlertCircle, Flame, Waves, Mountain, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import { DisasterType } from "@/types/common";

export type MarkerStatus = "critical" | "active" | "recovery" | "closed";

export interface DisasterMarkerProps {
  id: string;
  type: DisasterType;
  title: string;
  status: MarkerStatus;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function DisasterMarker({
  type,
  title,
  status,
  isSelected = false,
  onClick,
  className,
}: DisasterMarkerProps) {
  const statusStyles: Record<
    MarkerStatus,
    { core: string; ring: string; pulse: string }
  > = {
    critical: {
      core: "bg-nc-critical text-white",
      ring: "border-nc-critical",
      pulse: "bg-nc-critical/30",
    },
    active: {
      core: "bg-nc-pink-500 text-white",
      ring: "border-nc-pink-500",
      pulse: "bg-nc-pink-500/30",
    },
    recovery: {
      core: "bg-nc-blue-500 text-white",
      ring: "border-nc-blue-500",
      pulse: "bg-nc-blue-500/30",
    },
    closed: {
      core: "bg-nc-gray text-white",
      ring: "border-nc-gray",
      pulse: "bg-nc-gray/20",
    },
  };

  const style = statusStyles[status] || statusStyles.active;

  const renderIcon = () => {
    const iconClass = isSelected ? "h-4 w-4" : "h-3.5 w-3.5";
    switch (type) {
      case "banjir":
      case "tsunami":
        return <Waves className={iconClass} aria-hidden="true" />;
      case "kebakaran_hutan":
        return <Flame className={iconClass} aria-hidden="true" />;
      case "gempa_bumi":
      case "tanah_longsor":
      case "erupsi_gunung":
        return <Mountain className={iconClass} aria-hidden="true" />;
      case "angin_puting_beliung":
        return <Wind className={iconClass} aria-hidden="true" />;
      default:
        return <AlertCircle className={iconClass} aria-hidden="true" />;
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Marker bencana: ${title} (${status})`}
      data-scale={isSelected ? "1.15" : "1.0"}
      className={cn(
        "group relative flex min-h-[44px] min-w-[44px] items-center justify-center p-2 rounded-full cursor-pointer transition-transform duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 focus-visible:ring-offset-2",
        isSelected ? "scale-[1.15] z-30" : "hover:scale-105 z-10",
        className
      )}
    >
      {/* Pulse Aura */}
      {(status === "critical" || status === "active" || isSelected) && (
        <span
          className={cn(
            "absolute -inset-2 rounded-full animate-marker-pulse",
            style.pulse
          )}
          aria-hidden="true"
        />
      )}

      {/* Selected 2-Ring Halo (Inner Ring + Outer Ring) */}
      {isSelected && (
        <>
          <span
            className={cn(
              "absolute -inset-2 rounded-full border-2 opacity-80",
              style.ring
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              "absolute -inset-3.5 rounded-full border border-dashed opacity-50",
              style.ring
            )}
            aria-hidden="true"
          />
        </>
      )}

      {/* Main Core Circle: Normal 20px (h-5 w-5), Selected 28px (h-7 w-7) */}
      <span
        className={cn(
          "relative flex items-center justify-center rounded-full border-2 border-white shadow-nc-md transition-all",
          isSelected ? "h-7 w-7" : "h-5 w-5",
          style.core
        )}
      >
        {renderIcon()}
      </span>
    </button>
  );
}
