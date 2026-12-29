"use client";

import React, { useState, useRef, useEffect, UIEvent } from "react";
import { cn } from "@/lib/utils";

export interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string | number;
  maxHeight?: number | string;
  threshold?: number;
  overscan?: number;
  listAriaLabel?: string;
  className?: string;
  emptyState?: React.ReactNode;
}

/**
 * VirtualList component for bounded DOM node rendering of large datasets.
 * Respects performance principle: only virtualizes when dataset exceeds threshold
 * to avoid virtualization overhead on small lists.
 * Preserves accessibility (role="list", role="listitem", aria-rowcount, keyboard tabability).
 */
export function VirtualList<T>({
  items,
  itemHeight,
  renderItem,
  keyExtractor,
  maxHeight = 400,
  threshold = 30,
  overscan = 3,
  listAriaLabel = "Daftar data virtual",
  className,
  emptyState,
}: VirtualListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(
    typeof maxHeight === "number" ? maxHeight : 400
  );

  useEffect(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight || 400);
    }
  }, [maxHeight]);

  if (items.length === 0) {
    return emptyState ? <>{emptyState}</> : null;
  }

  // Principle: Only virtualize when necessary. Small lists render directly.
  if (items.length < threshold) {
    return (
      <div
        role="list"
        aria-label={listAriaLabel}
        className={cn("w-full divide-y divide-nc-border/40", className)}
      >
        {items.map((item, idx) => (
          <div key={keyExtractor(item, idx)} role="listitem">
            {renderItem(item, idx)}
          </div>
        ))}
      </div>
    );
  }

  // Calculate virtualized slice
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(containerHeight / itemHeight) + 2 * overscan;
  const endIndex = Math.min(items.length, startIndex + visibleCount);

  const topOffset = startIndex * itemHeight;
  const bottomOffset = Math.max(0, (items.length - endIndex) * itemHeight);
  const visibleItems = items.slice(startIndex, endIndex);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      role="list"
      aria-label={`${listAriaLabel} (${items.length} item)`}
      style={{
        maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
      }}
      className={cn(
        "w-full overflow-y-auto overflow-x-hidden rounded-card border border-nc-border bg-nc-surface scrollbar-thin",
        className
      )}
    >
      {/* Top buffer spacer */}
      {topOffset > 0 && (
        <div style={{ height: `${topOffset}px` }} aria-hidden="true" />
      )}

      {/* Visible DOM nodes */}
      {visibleItems.map((item, localIdx) => {
        const actualIdx = startIndex + localIdx;
        return (
          <div
            key={keyExtractor(item, actualIdx)}
            role="listitem"
            aria-posinset={actualIdx + 1}
            aria-setsize={items.length}
            style={{ minHeight: `${itemHeight}px` }}
          >
            {renderItem(item, actualIdx)}
          </div>
        );
      })}

      {/* Bottom buffer spacer */}
      {bottomOffset > 0 && (
        <div style={{ height: `${bottomOffset}px` }} aria-hidden="true" />
      )}
    </div>
  );
}
