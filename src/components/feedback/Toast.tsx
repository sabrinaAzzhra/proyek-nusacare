"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { toastVariants } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, "id">) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, title, message, duration = 4000 }: Omit<ToastItem, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const success = useCallback(
    (message: string, title?: string) => showToast({ type: "success", title, message }),
    [showToast]
  );
  const error = useCallback(
    (message: string, title?: string) => showToast({ type: "error", title, message }),
    [showToast]
  );
  const warning = useCallback(
    (message: string, title?: string) => showToast({ type: "warning", title, message }),
    [showToast]
  );
  const info = useCallback(
    (message: string, title?: string) => showToast({ type: "info", title, message }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info, removeToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItemComponent key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function ToastItemComponent({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: () => void;
}) {
  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-nc-success" aria-hidden="true" />,
    error: <AlertCircle className="h-5 w-5 text-nc-critical" aria-hidden="true" />,
    warning: <AlertTriangle className="h-5 w-5 text-nc-warning" aria-hidden="true" />,
    info: <Info className="h-5 w-5 text-nc-info" aria-hidden="true" />,
  };

  const borders = {
    success: "border-l-4 border-nc-success",
    error: "border-l-4 border-nc-critical",
    warning: "border-l-4 border-nc-warning",
    info: "border-l-4 border-nc-info",
  };

  return (
    <motion.div
      variants={toastVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      role="status"
      className={cn(
        "pointer-events-auto flex items-start gap-3 rounded-lg border border-nc-border bg-nc-surface p-4 shadow-nc-md",
        borders[toast.type]
      )}
    >
      <div className="flex-shrink-0 pt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 pr-2">
        {toast.title && <h5 className="text-body-sm font-semibold text-nc-navy">{toast.title}</h5>}
        <p className="text-body-sm text-nc-slate">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-nc-gray hover:bg-nc-bg hover:text-nc-navy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
