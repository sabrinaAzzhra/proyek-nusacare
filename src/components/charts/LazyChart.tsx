"use client";

import React, { useState, useEffect } from "react";
import { Skeleton } from "@/components/feedback/Skeleton";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import type { DistributionBarChartProps } from "./DistributionBarChart";
import type { RegionalMetricChartProps } from "./RegionalMetricChart";
import DistributionBarChart from "./DistributionBarChart";
import RegionalMetricChart from "./RegionalMetricChart";

/**
 * Accessible Chart Skeleton mimicking distribution & regional metric shapes
 */
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Memuat grafik analitik"
      aria-busy="true"
      className={`w-full space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-5 shadow-nc-xs ${className || ""}`}
    >
      <div className="space-y-1.5">
        <Skeleton className="h-5 w-40 rounded-md" />
        <Skeleton className="h-3.5 w-64 rounded-md" />
      </div>

      <div className="space-y-3 pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-24 rounded-md" />
              <Skeleton className="h-3.5 w-12 rounded-md" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * LazyDistributionBarChart wraps DistributionBarChart with skeleton transition + ErrorBoundary
 */
export function LazyDistributionBarChart(props: DistributionBarChartProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary moduleName="Grafik Distribusi Analitik">
      {isLoading ? <ChartSkeleton /> : <DistributionBarChart {...props} />}
    </ErrorBoundary>
  );
}

/**
 * LazyRegionalMetricChart wraps RegionalMetricChart with skeleton transition + ErrorBoundary
 */
export function LazyRegionalMetricChart(props: RegionalMetricChartProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary moduleName="Grafik Wilayah Analitik">
      {isLoading ? <ChartSkeleton /> : <RegionalMetricChart {...props} />}
    </ErrorBoundary>
  );
}
