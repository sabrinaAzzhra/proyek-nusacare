"use client";

import React, { forwardRef, useId } from "react";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ className, label, helperText, error, id, required, ...props }, ref) => {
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
          <div className="pointer-events-none absolute left-3.5 flex items-center text-nc-gray">
            <Calendar className="h-4 w-4" aria-hidden="true" />
          </div>

          <input
            id={inputId}
            ref={ref}
            type="date"
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              "h-12 w-full rounded-input border border-nc-border bg-nc-surface pl-10 pr-4 py-2 text-body-sm text-nc-navy transition-all",
              "focus-visible:border-nc-blue-500 focus-visible:ring-2 focus-visible:ring-nc-blue-500/20",
              error && "border-nc-critical focus-visible:border-nc-critical",
              className
            )}
            {...props}
          />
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

DatePicker.displayName = "DatePicker";
