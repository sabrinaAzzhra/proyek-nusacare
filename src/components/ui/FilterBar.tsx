"use client";

import React from "react";
import { SearchInput } from "./SearchInput";
import { cn } from "@/lib/utils";

export interface FilterChip {
  id: string;
  label: string;
  count?: number;
}

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSearchClear?: () => void;
  chips?: FilterChip[];
  activeChipId?: string;
  onChipSelect?: (id: string) => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  onSearchClear,
  chips = [],
  activeChipId,
  onChipSelect,
  rightAction,
  className,
}: FilterBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-card border border-nc-border bg-nc-surface p-4 shadow-nc-sm sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        {onSearchChange && (
          <div className="w-full sm:max-w-xs">
            <SearchInput
              value={searchValue}
              onChange={onSearchChange}
              onClear={onSearchClear}
            />
          </div>
        )}

        {chips.length > 0 && (
          <div role="group" aria-label="Filter kategori" className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {chips.map((chip) => {
              const isActive = activeChipId === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onChipSelect?.(chip.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-3 py-1.5 text-caption font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                    isActive
                      ? "bg-nc-navy text-white border-nc-navy shadow-nc-sm"
                      : "bg-nc-surface text-nc-navy border-nc-border hover:bg-nc-bg"
                  )}
                >
                  <span>{chip.label}</span>
                  {chip.count !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px]",
                        isActive ? "bg-white/20 text-white" : "bg-nc-bg text-nc-gray"
                      )}
                    >
                      {chip.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {rightAction && <div className="flex items-center gap-2">{rightAction}</div>}
    </div>
  );
}
