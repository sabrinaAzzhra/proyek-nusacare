"use client";

import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-semibold text-button rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-nc-blue-500",
  {
    variants: {
      variant: {
        primary:
          "bg-nc-pink-500 text-white hover:bg-nc-pink-600 active:bg-nc-pink-700 shadow-nc-sm",
        secondary:
          "bg-nc-blue-500 text-white hover:bg-nc-blue-600 active:bg-nc-blue-700 shadow-nc-sm",
        navy:
          "bg-nc-navy text-white hover:bg-slate-900 active:bg-slate-950 shadow-nc-sm",
        gradient:
          "bg-nc-gradient text-white hover:opacity-95 shadow-nc-sm",
        outline:
          "bg-nc-surface text-nc-blue-600 border-2 border-nc-blue-500 hover:bg-nc-blue-50 active:bg-nc-blue-100",
        subtle:
          "bg-nc-surface text-nc-navy border border-nc-border hover:border-nc-blue-500 hover:text-nc-blue-600 hover:bg-nc-blue-50/40",
        ghost:
          "bg-transparent text-nc-navy hover:bg-nc-bg hover:text-nc-blue-600 active:bg-nc-border/40",
        danger:
          "bg-nc-critical text-white hover:bg-red-700 active:bg-red-800 shadow-nc-sm",
      },
      size: {
        sm: "h-9 px-3.5 text-caption font-semibold rounded-lg",
        md: "h-11 px-5 text-button",
        lg: "h-12 px-7 text-body font-semibold rounded-xl",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {!isLoading && leftIcon && (
          <span className="mr-2 inline-flex items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        {children}
        {!isLoading && rightIcon && (
          <span className="ml-2 inline-flex items-center" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
