"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { dropdownVariants } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

export interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  className?: string;
}

export function Dropdown({
  trigger,
  items,
  align = "right",
  className,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or Escape key, returning focus
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => setIsOpen((prev) => !prev);

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggle();
    }
  };

  interface TriggerProps {
    onClick?: React.MouseEventHandler;
    onKeyDown?: React.KeyboardEventHandler;
    [key: string]: unknown;
  }

  const triggerElement = React.isValidElement<TriggerProps>(trigger) ? (
    React.cloneElement(trigger, {
      ref: triggerRef,
      "aria-haspopup": "menu",
      "aria-expanded": isOpen,
      onClick: (e: React.MouseEvent) => {
        trigger.props.onClick?.(e);
        handleToggle();
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        trigger.props.onKeyDown?.(e);
        handleTriggerKeyDown(e);
      },
    })
  ) : (
    <button
      ref={triggerRef as unknown as React.RefObject<HTMLButtonElement>}
      type="button"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      onClick={handleToggle}
      onKeyDown={handleTriggerKeyDown}
      className="inline-flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded-xl"
    >
      {trigger}
    </button>
  );

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {triggerElement}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "absolute z-50 mt-2 min-w-[200px] rounded-xl border border-nc-border bg-nc-surface p-1.5 shadow-nc-md focus:outline-none",
              align === "right" ? "right-0" : "left-0",
              className
            )}
          >
            <div role="menu" className="space-y-0.5">
              {items.map((item, idx) => (
                <button
                  key={idx}
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    item.onClick();
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-body-sm font-medium transition-colors text-left disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
                    item.danger
                      ? "text-nc-critical hover:bg-red-50"
                      : "text-nc-navy hover:bg-nc-bg hover:text-nc-blue-600"
                  )}
                >
                  {item.icon && <span className="h-4 w-4" aria-hidden="true">{item.icon}</span>}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
