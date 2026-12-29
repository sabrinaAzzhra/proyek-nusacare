"use client";

import React from "react";
import { Plus, Minus, Compass, Layers } from "lucide-react";

import { cn } from "@/lib/utils";

export interface MapControlsProps {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetView?: () => void;
  onToggleLayer?: () => void;
  className?: string;
}

export function MapControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleLayer,
  className,
}: MapControlsProps) {
  return (
    <div
      role="group"
      aria-label="Kontrol Navigasi Peta"
      className={cn(
        "flex flex-col gap-1.5 rounded-xl border border-nc-border bg-nc-surface/95 p-1.5 shadow-nc-md backdrop-blur-xs",
        className
      )}
    >
      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Perbesar peta"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-nc-navy hover:bg-nc-bg active:bg-nc-border/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Perkecil peta"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-nc-navy hover:bg-nc-bg active:bg-nc-border/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="my-0.5 h-px w-full bg-nc-border" />

      <button
        type="button"
        onClick={onResetView}
        aria-label="Pusatkan posisi"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-nc-navy hover:bg-nc-bg active:bg-nc-border/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
      >
        <Compass className="h-4 w-4 text-nc-blue-500" aria-hidden="true" />
      </button>

      {onToggleLayer && (
        <button
          type="button"
          onClick={onToggleLayer}
          aria-label="Ganti layer peta"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-nc-navy hover:bg-nc-bg active:bg-nc-border/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
        >
          <Layers className="h-4 w-4 text-nc-gray" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
