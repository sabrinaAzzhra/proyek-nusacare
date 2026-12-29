"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
  color?: string;
}

export interface DistributionBarChartProps {
  title?: string;
  subtitle?: string;
  items: DistributionItem[];
  emptyMessage?: string;
  className?: string;
}

const DEFAULT_COLORS = [
  "#3B82F6", // nc-blue
  "#E83E8C", // nc-pink
  "#A855F7", // nc-purple
  "#16A34A", // nc-success
  "#F59E0B", // nc-warning
  "#06B6D4", // nc-info
];

export function DistributionBarChart({
  title,
  subtitle,
  items,
  emptyMessage = "Tidak ada data distribusi yang tersedia.",
  className,
}: DistributionBarChartProps) {
  if (!items || items.length === 0) {
    return (
      <div className={cn("p-6 text-center text-xs text-nc-gray rounded-xl border border-dashed border-nc-border", className)}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={title ? `Grafik Distribusi: ${title}` : "Grafik Distribusi Data"}
      className={cn("w-full space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-5 shadow-nc-xs", className)}
    >
      {(title || subtitle) && (
        <div className="flex items-center justify-between pb-1 border-b border-nc-border/40">
          {title && <h3 className="text-sm font-bold text-nc-navy">{title}</h3>}
          {subtitle && <span className="text-caption text-nc-gray">{subtitle}</span>}
        </div>
      )}

      {/* Visual Bar Stack */}
      <div className="space-y-3">
        {items.map((item, idx) => {
          const barColor = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-nc-navy">
                <span className="flex items-center gap-2 truncate">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: barColor }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-nc-gray flex-shrink-0 font-medium">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${Math.max(4, Math.min(100, item.percentage))}%`,
                    backgroundColor: barColor,
                  }}
                  role="progressbar"
                  aria-valuenow={item.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.label}: ${item.percentage} persen`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Screen-reader Accessible Data Table */}
      <div className="pt-2">
        <details className="text-caption text-nc-gray group">
          <summary className="cursor-pointer font-medium hover:text-nc-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded p-1">
            Lihat Ringkasan Tabel Data
          </summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs border-t border-nc-border pt-2">
              <thead className="text-[10px] uppercase font-bold text-nc-gray">
                <tr>
                  <th className="py-1.5">Kategori</th>
                  <th className="py-1.5 text-right">Jumlah</th>
                  <th className="py-1.5 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border/40">
                {items.map((item) => (
                  <tr key={item.label} className="text-nc-navy font-medium">
                    <td className="py-1">{item.label}</td>
                    <td className="py-1 text-right font-bold">{item.count}</td>
                    <td className="py-1 text-right text-nc-gray">{item.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}

export default DistributionBarChart;
