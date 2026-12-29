import React from "react";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
  status?: "completed" | "current" | "pending" | string;
  icon?: React.ReactNode;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <div className={cn("relative pl-6 space-y-6 text-left", className)}>
      {/* Vertical Track */}
      <div
        className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-nc-border"
        aria-hidden="true"
      />

      {items.map((item, index) => {
        const isCurrent = item.status === "current" || item.status === "in_progress";
        const isCompleted = item.status === "completed" || item.status === "done" || item.status === "verified";

        return (
          <div key={item.id || index} className="relative flex items-start group">
            {/* Node Pin */}
            <div
              className={cn(
                "absolute -left-6 mt-1 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-nc-surface transition-all",
                isCurrent
                  ? "border-nc-pink-500 ring-4 ring-nc-pink-500/20 bg-nc-pink-500 text-white"
                  : isCompleted
                  ? "border-nc-success bg-nc-success text-white"
                  : "border-nc-border bg-nc-bg text-nc-gray"
              )}
            >
              {item.icon ? (
                <span className="h-3 w-3 flex items-center justify-center">{item.icon}</span>
              ) : (
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isCurrent || isCompleted ? "bg-white" : "bg-nc-gray"
                  )}
                />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 rounded-xl bg-nc-bg/40 p-3.5 border border-nc-border/60 hover:bg-nc-bg/80 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <h5 className="text-body-sm font-bold text-nc-navy">
                  {item.title}
                </h5>
                <span className="text-caption text-nc-gray">
                  {item.timestamp}
                </span>
              </div>
              {item.description && (
                <p className="mt-1.5 text-body-sm text-nc-slate">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
