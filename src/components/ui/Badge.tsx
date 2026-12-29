import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "gradient"
    | "pink"
    | "blue"
    | "purple"
    | "green"
    | "warning"
    | "critical"
    | "neutral";
  size?: "sm" | "md" | "lg";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-nc-navy text-white",
    secondary: "bg-nc-bg text-nc-navy border border-nc-border",
    outline: "border border-nc-border text-nc-gray bg-white",
    gradient: "bg-nc-gradient text-white",
    pink: "bg-nc-pink-50 text-nc-pink-600 border border-nc-pink-200",
    blue: "bg-nc-blue-50 text-nc-blue-600 border border-nc-blue-200",
    purple: "bg-nc-purple-50 text-nc-purple-700 border border-nc-purple-200",
    green: "bg-green-50 text-green-700 border border-green-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    critical: "bg-red-50 text-red-700 border border-red-200",
    neutral: "bg-nc-surface text-nc-slate border border-nc-border",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-0.5 text-caption",
    lg: "px-3 py-1 text-xs",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill font-semibold whitespace-nowrap shrink-0 transition-colors",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
