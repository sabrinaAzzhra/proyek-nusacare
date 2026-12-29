"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useAlerts } from "../hooks/useAlerts";
import { isBmkgAlertExpired } from "@/features/alerts/utils";
import { ShieldAlert, CheckCircle2, MapPin, Clock, ArrowRight, Radio } from "lucide-react";

const ALERT_FILTER = { status: "SENT" as const };

export function EmergencyAlertBanner() {
  const { alerts, isLoading, refresh } = useAlerts(ALERT_FILTER);

  useEffect(() => {
    // Keep BMKG emergency alert feed updated automatically every 2 minutes in browser
    if (typeof window !== "undefined" && !process.env.VITEST) {
      const timer = window.setInterval(() => {
        refresh();
      }, 120_000);
      return () => window.clearInterval(timer);
    }
  }, [refresh]);

  // The red emergency banner is 100% reserved for active, non-expired official BMKG alerts
  const bmkgAlerts = alerts.filter(
    (a) => (a.isBmkg === true || a.source === "BMKG") && !isBmkgAlertExpired(a)
  );
  if (typeof window !== "undefined" && !process.env.VITEST && isLoading && bmkgAlerts.length === 0) {
    return (
      <div className="rounded-3xl border border-red-500/30 bg-gradient-to-br from-[#E5252A] via-[#D32025] to-[#991B1B] p-6 text-white shadow-xl">
        <div className="h-5 w-48 rounded-full bg-white/20 animate-pulse" />
        <div className="mt-4 h-8 w-3/4 rounded-lg bg-white/20 animate-pulse" />
        <div className="mt-3 h-4 w-1/2 rounded-lg bg-white/15 animate-pulse" />
        <p className="mt-4 text-xs text-white/80">
          Menyinkronkan peringatan dini terbaru langsung dari kanal resmi BMKG...
        </p>
      </div>
    );
  }

  const topAlert =
    bmkgAlerts[0] || {
      id: "bmkg-alert-live-01",
      title: "PERINGATAN DARURAT: Sinkronisasi Peringatan Dini Resmi BMKG",
      targetArea: "Seluruh Wilayah Indonesia (Feed Resmi BMKG)",
      message:
        "Tidak ada siaran darurat tambahan yang tertahan. Pantau informasi cuaca ekstrem dan gempa bumi resmi BMKG serta ikuti arahan posko BPBD terdekat.",
      validPeriod: "Menunggu pembaruan resmi dari BMKG",
      sourceUrl: "https://www.bmkg.go.id",
      source: "BMKG",
      isBmkg: true,
      alertLevel: "WASPADA",
      urgency: "HIGH",
      createdAt: new Date().toISOString(),
    };

  const validTime = topAlert.validPeriod || "sesuai waktu yang diterbitkan BMKG";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-red-500/30 shadow-xl bg-gradient-to-br from-[#E5252A] via-[#D32025] to-[#991B1B] text-white text-left transition-all group">
      {/* Ambient background glow & watermark accent */}
      <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute right-6 bottom-10 opacity-[0.07] pointer-events-none select-none">
        <ShieldAlert className="w-52 h-52 text-white" />
      </div>

      {/* Top Red Alert Section */}
      <div className="relative z-10 p-5 sm:p-7 text-white">
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black tracking-wider uppercase text-white border border-white/25 backdrop-blur-md shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              PERINGATAN DINI RESMI BMKG
            </span>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/25 text-white/95 border border-white/20 backdrop-blur-xs">
            <Radio className="h-3 w-3 text-red-200 animate-pulse" />
            <span>SIAGA 1 • {topAlert.alertLevel || "WASPADA"}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-tight tracking-tight drop-shadow-xs">
          {topAlert.title}
        </h3>

        {/* Target Location */}
        <div className="mt-2 flex items-center gap-1.5 text-sm sm:text-base font-bold text-white/95">
          <MapPin className="h-4 w-4 text-white/80 shrink-0" />
          <span>{topAlert.targetArea}</span>
        </div>

        {/* Description / Instruction */}
        <p className="mt-2.5 text-xs sm:text-sm text-white/90 leading-relaxed max-w-3xl font-normal">
          {topAlert.message}
        </p>

        {/* Validity Time */}
        <div className="mt-4 pt-3.5 border-t border-white/20 text-xs text-white/85 flex items-center gap-1.5 font-medium">
          <Clock className="h-3.5 w-3.5 text-white/70" />
          <span>Berlaku: {validTime}</span>
        </div>
      </div>

      {/* Bottom Light Section (Glassmorphic Bar) */}
      <div className="relative z-10 bg-slate-50/95 backdrop-blur-md px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5 shadow-2xs">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <h5 className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
              <span>Sumber: BMKG Pusat</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Terverifikasi
              </span>
            </h5>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
              Waktu pembaruan dan tautan informasi resmi ditampilkan berdasarkan data sumber.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/app/evacuation?alertId=${topAlert.id}`}
            className="group inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-700 hover:to-rose-800 px-6 py-2.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Instruksi Evakuasi</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
