"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string; // Strict accessibility requirement
  variant?: "ghost" | "outline" | "solid" | "gradient";
  size?: "sm" | "md" | "lg";
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "ghost",
      size = "md",
      "aria-label": ariaLabel,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "min-h-[36px] min-w-[36px] sm:h-8 sm:w-8 text-sm rounded-lg",
      md: "min-h-[44px] min-w-[44px] text-base rounded-xl",
      lg: "min-h-[48px] min-w-[48px] text-lg rounded-2xl",
    };

    const variantClasses = {
      ghost:
        "text-nc-navy hover:bg-nc-bg hover:text-nc-blue-500 active:bg-nc-border/50",
      outline:
        "border border-nc-border text-nc-navy hover:bg-nc-bg hover:border-nc-blue-300",
      solid:
        "bg-nc-surface text-nc-navy shadow-nc-sm hover:shadow-nc-md hover:bg-nc-bg",
      gradient:
        "bg-nc-gradient text-white shadow-nc-md hover:opacity-95 active:scale-95",
    };

    return (
      <button
        ref={ref}
        type={props.type || "button"}
        aria-label={ariaLabel}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        <span aria-hidden="true" className="inline-flex items-center justify-center">
          {children}
        </span>
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
