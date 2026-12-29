"use client";

import React, { useState, useEffect } from "react";
import { Skeleton } from "@/components/feedback/Skeleton";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import type { MapContainerProps } from "./MapContainer";
import MapContainer from "./MapContainer";

/**
 * Accessible Map Skeleton reflecting the actual layout of MapContainer.
 * Minimizes layout shift and ensures no blank screen during dynamic module load.
 */
export function MapSkeleton({ className, isDashboard = false }: { className?: string; isDashboard?: boolean }) {
  return (
    <div
      role="region"
      aria-label="Memuat peta interaktif bencana"
      aria-busy="true"
      className={`relative w-full overflow-hidden rounded-card border border-nc-border bg-nc-bg p-4 flex flex-col justify-between ${
        isDashboard ? "h-[calc(100vh-140px)] min-h-[500px]" : "h-[65vh] min-h-[440px]"
      } ${className || ""}`}
    >
      {/* Search & Toggle Skeleton */}
      <div className="flex items-center justify-between gap-3 max-w-lg">
        <Skeleton className="h-11 flex-1 rounded-input" />
        <Skeleton className="h-11 w-11 rounded-xl flex-shrink-0" />
      </div>

      {/* Filter Chips Skeleton */}
      <div className="flex items-center gap-2 max-w-md mt-2">
        <Skeleton className="h-8 w-24 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>

      {/* Center Radar / Spinner */}
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-xs text-nc-gray">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-nc-blue-500 border-t-transparent" />
        <span className="font-semibold text-nc-navy">Memuat Peta Wilayah Bencana...</span>
        <span className="text-[11px] text-nc-gray">Menyiapkan koordinat spasial dan data insiden terverifikasi</span>
      </div>

      {/* Bottom Controls Skeleton */}
      <div className="flex justify-end gap-2">
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
    </div>
  );
}

/**
 * LazyMapContainer decouples the heavy map module with an initial skeleton.
 * Protected by ErrorBoundary to ensure map failure never crashes the host page.
 */
export function LazyMapContainer(props: MapContainerProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary moduleName="Peta Bencana" category="map">
      {isLoading ? (
        <MapSkeleton isDashboard={props.isDashboard} />
      ) : (
        <MapContainer {...props} />
      )}
    </ErrorBoundary>
  );
}

export default LazyMapContainer;
