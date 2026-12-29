import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: string | number;
  label?: string;
  title?: string;
  description?: string;
}

export interface StepIndicatorProps {
  steps: Step[];
  currentStep: number; // 0-indexed
  onStepClick?: (stepIndex: number) => void;
  className?: string;
}

export function StepIndicator({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepIndicatorProps) {
  return (
    <div className={cn("w-full py-2", className)}>
      <ol className="flex items-center justify-between w-full">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <li
              key={step.id}
              className={cn(
                "relative flex flex-1 items-center",
                index === steps.length - 1 ? "flex-none" : "w-full"
              )}
            >
              <div
                onClick={() => onStepClick?.(index)}
                className={cn(
                  "flex items-center gap-2 select-none",
                  onStepClick ? "cursor-pointer" : "cursor-default"
                )}
              >
                {/* Circle indicator */}
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-caption font-bold transition-all",
                    isCompleted
                      ? "bg-nc-success text-white shadow-nc-sm"
                      : isCurrent
                      ? "bg-nc-pink-500 text-white shadow-nc-pink ring-4 ring-nc-pink-500/20"
                      : "bg-nc-bg text-nc-gray border border-nc-border"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Label on larger screens */}
                <div className="hidden sm:block text-left">
                  <p
                    className={cn(
                      "text-caption font-bold",
                      isCurrent
                        ? "text-nc-navy"
                        : isCompleted
                        ? "text-nc-navy"
                        : "text-nc-gray"
                    )}
                  >
                    {step.label || step.title}
                  </p>
                  {step.description && (
                    <p className="text-[11px] text-nc-gray truncate max-w-[100px]">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector bar */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "mx-3 h-0.5 flex-1 transition-colors",
                    isCompleted ? "bg-nc-success" : "bg-nc-border"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
