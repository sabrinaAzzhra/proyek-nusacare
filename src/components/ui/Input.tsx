"use client";

import React, { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      helperText,
      error,
      id,
      required,
      disabled,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-body-sm font-semibold text-nc-navy"
          >
            {label}
            {required && <span className="ml-1 text-nc-critical" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="pointer-events-none absolute left-3.5 flex items-center text-nc-gray" aria-hidden="true">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            type={type}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              "h-12 w-full rounded-input border border-nc-border bg-nc-surface px-4 py-2 text-body-sm text-nc-navy transition-all placeholder:text-nc-gray/60",
              "focus-visible:border-nc-blue-500 focus-visible:ring-2 focus-visible:ring-nc-blue-500/20",
              "disabled:cursor-not-allowed disabled:bg-nc-bg disabled:opacity-60",
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-nc-critical focus-visible:border-nc-critical focus-visible:ring-nc-critical/20",
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-nc-gray">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-caption font-medium text-nc-critical">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-caption text-nc-gray">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
