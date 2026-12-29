"use client";

import React, { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      helperText,
      error,
      id,
      required,
      disabled,
      options,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-body-sm font-semibold text-nc-navy"
          >
            {label}
            {required && <span className="ml-1 text-nc-critical" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              "h-12 w-full appearance-none rounded-input border border-nc-border bg-nc-surface px-4 py-2 pr-10 text-body-sm text-nc-navy transition-all",
              "focus-visible:border-nc-blue-500 focus-visible:ring-2 focus-visible:ring-nc-blue-500/20",
              "disabled:cursor-not-allowed disabled:bg-nc-bg disabled:opacity-60",
              error && "border-nc-critical focus-visible:border-nc-critical focus-visible:ring-nc-critical/20",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-nc-gray">
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </div>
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

Select.displayName = "Select";
