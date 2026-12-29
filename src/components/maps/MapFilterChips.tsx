"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface MapFilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface MapFilterChipsProps {
  options: MapFilterOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function MapFilterChips({
  options,
  selectedId,
  onSelect,
  className,
}: MapFilterChipsProps) {
  return (
    <div
      role="group"
      aria-label="Filter status bencana"
      className={cn(
        "flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none",
        className
      )}
    >
      {options.map((opt) => {
        const isSelected = selectedId === opt.id;

        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            aria-pressed={isSelected}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-3.5 py-1.5 text-caption font-semibold transition-all cursor-pointer shadow-nc-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
              isSelected
                ? "bg-nc-gradient text-white border-transparent shadow-nc-md scale-[1.02]"
                : "bg-nc-surface/90 text-nc-navy border-nc-border hover:bg-nc-surface hover:border-nc-blue-300 backdrop-blur-xs"
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px] font-bold",
                  isSelected ? "bg-white/25 text-white" : "bg-nc-bg text-nc-gray"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
