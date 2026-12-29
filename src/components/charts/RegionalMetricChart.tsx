"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { MapPin } from "lucide-react";

export interface RegionalMetricItem {
  region: string;
  metric: number;
  label?: string;
}

export interface RegionalMetricChartProps {
  title?: string;
  items: RegionalMetricItem[];
  emptyMessage?: string;
  className?: string;
}

export function RegionalMetricChart({
  title = "Distribusi Berdasarkan Wilayah",
  items,
  emptyMessage = "Data wilayah belum tersedia.",
  className,
}: RegionalMetricChartProps) {
  if (!items || items.length === 0) {
    return (
      <div className={cn("p-6 text-center text-xs text-nc-gray rounded-xl border border-dashed border-nc-border", className)}>
        {emptyMessage}
      </div>
    );
  }

  const maxMetric = Math.max(...items.map((i) => i.metric), 1);

  return (
    <div
      role="region"
      aria-label={`Grafik Wilayah: ${title}`}
      className={cn("w-full space-y-3 rounded-2xl border border-nc-border bg-nc-surface p-5 shadow-nc-xs", className)}
    >
      <div className="flex items-center gap-2 pb-1 border-b border-nc-border/40">
        <MapPin className="h-4 w-4 text-nc-blue-500" aria-hidden="true" />
        <h3 className="text-sm font-bold text-nc-navy">{title}</h3>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const ratio = Math.round((item.metric / maxMetric) * 100);
          return (
            <div
              key={item.region}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-nc-bg/60 border border-nc-border/40"
            >
              <div className="flex-1 truncate">
                <span className="font-bold text-xs text-nc-navy">{item.region}</span>
                <div className="mt-1 w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-nc-blue-500 transition-all duration-500"
                    style={{ width: `${Math.max(6, ratio)}%` }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-nc-border text-caption font-extrabold text-nc-blue-600 flex-shrink-0">
                {item.metric} {item.label || "Kasus"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RegionalMetricChart;
