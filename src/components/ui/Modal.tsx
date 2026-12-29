"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { modalOverlayVariants, modalContentVariants } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  bodyClassName?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  size?: "sm" | "md" | "lg" | "xl";
  closeButtonAriaLabel?: string;
  closeOnBackdropClick?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  headerExtra,
  footer,
  children,
  className,
  containerClassName,
  bodyClassName,
  maxWidth = "md",
  size,
  closeButtonAriaLabel = "Tutup dialog",
  closeOnBackdropClick = true,
}: ModalProps) {
  const effectiveMaxW = size || maxWidth;
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (isOpen) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = "hidden";

      // Focus first focusable element inside modal only on initial open if not already focused inside modal
      const timer = setTimeout(() => {
        if (modalRef.current) {
          // If focus is already inside modal (e.g. user already clicked or is typing in an input), do not steal focus
          if (modalRef.current.contains(document.activeElement)) {
            return;
          }
          const focusable = modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length > 0) {
            focusable[0].focus();
          } else {
            modalRef.current.focus();
          }
        }
      }, 50);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onCloseRef.current();
          return;
        }

        if (e.key === "Tab" && modalRef.current) {
          const focusables = modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;

          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstEl) {
              e.preventDefault();
              lastEl.focus();
            }
          } else {
            if (document.activeElement === lastEl) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
        window.removeEventListener("keydown", handleKeyDown);
        if (previouslyFocusedElement.current?.focus) {
          previouslyFocusedElement.current.focus();
        }
      };
    }
  }, [isOpen]);

  const maxWClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto",
            containerClassName
          )}
        >
          {/* Backdrop Overlay */}
          <motion.div
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => {
              if (closeOnBackdropClick) onClose();
            }}
            aria-hidden="true"
            className="fixed inset-0 bg-nc-navy/40 backdrop-blur-xs"
          />

          {/* Modal Dialog Content */}
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
            aria-describedby={description ? "modal-desc" : undefined}
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "relative z-10 w-full max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3.5rem)] my-auto flex flex-col rounded-card border border-nc-border bg-nc-surface p-5 sm:p-6 shadow-nc-lg outline-none",
              maxWClasses[effectiveMaxW],
              className
            )}
          >
            {/* Header */}
            <div className="shrink-0 pb-2.5 border-b border-nc-border/50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {title && (
                    <h3 id="modal-title" className="text-h3 font-bold text-nc-navy leading-tight">
                      {title}
                    </h3>
                  )}
                  {description && (
                    <p id="modal-desc" className="mt-1 text-body-sm text-nc-gray leading-relaxed">
                      {description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeButtonAriaLabel}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-nc-gray hover:bg-nc-bg hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {headerExtra && <div className="mt-3">{headerExtra}</div>}
            </div>

            {/* Body */}
            <div className={cn("mt-3 flex-1 overflow-y-auto pr-1 -mr-1", bodyClassName)}>
              {children}
            </div>

            {/* Sticky Footer */}
            {footer && (
              <div className="mt-3 shrink-0 border-t border-nc-border/70 pt-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
