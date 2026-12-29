"use client";

import React, { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setIsChecking(true);
    setTimeout(() => {
      if (typeof window !== "undefined") {
        setIsOffline(!navigator.onLine);
      }
      setIsChecking(false);
    }, 600);
  };

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-3 bg-amber-500 text-slate-950 px-4 py-2 text-center text-body-sm font-semibold shadow-nc-md border-b border-amber-600"
    >
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 shrink-0 text-slate-950" aria-hidden="true" />
        <span>Anda sedang offline. Beberapa data mungkin belum diperbarui. Perubahan belum terkirim ke server.</span>
      </div>
      <button
        type="button"
        onClick={handleRetry}
        disabled={isChecking}
        className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950 text-white text-caption font-bold hover:bg-slate-800 transition-colors shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isChecking ? "animate-spin" : ""}`} aria-hidden="true" />
        Coba Cek
      </button>
    </div>
  );
}
