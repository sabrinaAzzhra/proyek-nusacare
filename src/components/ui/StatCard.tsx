import React from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: string;
    isUp: boolean;
  };
  subtitle?: string;
  variant?: "default" | "pink" | "blue" | "purple";
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  variant = "default",
  interactive = false,
  onClick,
  className,
}: StatCardProps) {
  const iconTints = {
    default: "bg-nc-bg text-nc-navy",
    pink: "bg-nc-pink-50 text-nc-pink-500",
    blue: "bg-nc-blue-50 text-nc-blue-500",
    purple: "bg-nc-purple-50 text-nc-purple-500",
  };

  return (
    <Card
      interactive={interactive}
      onClick={onClick}
      className={cn("flex flex-col justify-between", className)}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-body-sm font-semibold text-nc-gray">{title}</p>
          <h4 className="mt-2 text-metric font-extrabold text-nc-navy">{value}</h4>
        </div>
        {Icon && (
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-2xl",
              iconTints[variant]
            )}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
        )}
      </div>

      {(trend || subtitle) && (
        <div className="mt-4 flex items-center gap-2 border-t border-nc-border/40 pt-3">
          {trend && (
            <div
              className={cn(
                "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[11px] font-bold",
                trend.isUp
                  ? "bg-emerald-50 text-nc-success"
                  : "bg-red-50 text-nc-critical"
              )}
            >
              {trend.isUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{trend.value}</span>
            </div>
          )}
          {subtitle && (
            <span className="text-caption text-nc-gray truncate">{subtitle}</span>
          )}
        </div>
      )}
    </Card>
  );
}
