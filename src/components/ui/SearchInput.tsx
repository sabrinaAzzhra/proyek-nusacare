"use client";

import React, { forwardRef, useRef, useEffect, useCallback } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  onFilterClick?: () => void;
  hasActiveFilters?: boolean;
  onDebouncedChange?: (value: string) => void;
  debounceMs?: number;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      className,
      value,
      onChange,
      onClear,
      onFilterClick,
      hasActiveFilters = false,
      onDebouncedChange,
      debounceMs = 300,
      placeholder = "Cari bencana, lokasi, atau info...",
      ...props
    },
    ref
  ) => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Clean up timer on unmount
    useEffect(() => {
      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }, []);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange?.(e);

        if (onDebouncedChange) {
          if (timerRef.current) {
            clearTimeout(timerRef.current);
          }
          const val = e.target.value;
          timerRef.current = setTimeout(() => {
            onDebouncedChange(val);
          }, debounceMs);
        }
      },
      [onChange, onDebouncedChange, debounceMs]
    );

    const handleClear = useCallback(() => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      onDebouncedChange?.("");
      onClear?.();
    }, [onClear, onDebouncedChange]);

    return (
      <div className="relative flex w-full items-center">
        <div className="pointer-events-none absolute left-3.5 flex items-center text-nc-gray">
          <Search className="h-4 w-4" aria-hidden="true" />
        </div>

        <input
          ref={ref}
          type="search"
          aria-label={props["aria-label"] || placeholder || "Pencarian"}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={cn(
            "h-11 w-full rounded-input border border-nc-border bg-nc-surface pl-10 pr-16 text-body-sm text-nc-navy transition-all placeholder:text-nc-gray/60",
            "focus-visible:border-nc-blue-500 focus-visible:ring-2 focus-visible:ring-nc-blue-500/20",
            className
          )}
          {...props}
        />

        <div className="absolute right-2 flex items-center gap-1">
          {Boolean(value) && onClear && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Bersihkan pencarian"
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center text-nc-gray hover:text-nc-navy rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {onFilterClick && (
            <button
              type="button"
              onClick={onFilterClick}
              aria-label="Filter hasil pencarian"
              className={cn(
                "p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-nc-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                hasActiveFilters
                  ? "bg-nc-blue-500 text-white border-nc-blue-500"
                  : "text-nc-gray hover:text-nc-navy hover:bg-nc-bg"
              )}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
