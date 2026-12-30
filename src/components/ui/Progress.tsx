import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showValue?: boolean;
  variant?: "primary" | "blue" | "gradient" | "success" | "warning";
  size?: "sm" | "md" | "lg";
}

export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  variant = "gradient",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizeClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  const variantFills = {
    primary: "bg-nc-pink-500",
    blue: "bg-nc-blue-500",
    gradient: "bg-nc-gradient",
    success: "bg-nc-success",
    warning: "bg-nc-warning",
  };

  return (
    <div className={cn("w-full space-y-1.5 text-left", className)} {...props}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-caption font-semibold text-nc-navy">
          {label && <span>{label}</span>}
          {showValue && <span>{Math.round(percentage)}%</span>}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className={cn(
          "w-full overflow-hidden rounded-pill bg-nc-border/70",
          sizeClasses[size]
        )}
      >
        <div
          className={cn(
            "h-full rounded-pill transition-all duration-300 ease-out",
            variantFills[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
