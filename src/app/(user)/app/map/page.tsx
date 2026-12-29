"use client";

import React, { useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { MapContainer } from "@/components/maps/MapContainer";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { MapPin, ShieldAlert, Sparkles, Navigation } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { CreateReportModal } from "@/features/reports/components/ReportForm";

export default function UserDisasterMapPage() {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  return (
    <MobileShell title="Peta Bencana">
      <div className="space-y-5 text-left pb-16">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-nc-blue-600 via-purple-600 to-nc-pink-600 p-5 text-white shadow-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-caption font-bold text-white mb-2 backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5" />
              <span>Peta Tanggap Darurat Warga</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Peta Sebaran Bencana & Posko Terdekat
            </h1>
            <p className="text-xs sm:text-body-sm text-white/90 mt-1 max-w-xl">
              Pantau titik kejadian bencana terverifikasi, status posko pengungsian, dan distribusi kebutuhan darurat di sekitar wilayah Anda.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setIsReportModalOpen(true)}
              className="font-bold text-xs"
            >
              Laporkan Titik Bencana
            </Button>
            <Link href="/app/explore">
              <Button size="sm" variant="outline" className="border-white/40 text-white hover:bg-white/10 text-xs">
                Daftar Insiden
              </Button>
            </Link>
          </div>
        </div>

        {/* Map Viewport Container */}
        <div className="overflow-hidden rounded-2xl border border-nc-border bg-nc-surface shadow-xs">
          <ErrorBoundary moduleName="Peta Bencana Warga" category="map">
            <MapContainer isDashboard={true} />
          </ErrorBoundary>
        </div>

        {/* Informative Guidance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
            <div className="flex items-center gap-2 text-nc-navy font-bold text-xs mb-1">
              <ShieldAlert className="h-4 w-4 text-nc-pink-500" />
              <span>Titik Terverifikasi</span>
            </div>
            <p className="text-[11px] text-nc-gray">
              Hanya laporan yang telah diverifikasi oleh Petugas NusaCare yang ditampilkan sebagai insiden aktif di peta publik.
            </p>
          </div>

          <div className="rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
            <div className="flex items-center gap-2 text-nc-navy font-bold text-xs mb-1">
              <Navigation className="h-4 w-4 text-nc-blue-500" />
              <span>Jalur Akses & Posko</span>
            </div>
            <p className="text-[11px] text-nc-gray">
              Gunakan fitur filter peta untuk melihat lokasi posko medis, dapur umum pengungsi, serta status akses jalur evakuasi.
            </p>
          </div>

          <div className="rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
            <div className="flex items-center gap-2 text-nc-navy font-bold text-xs mb-1">
              <Sparkles className="h-4 w-4 text-nc-purple-500" />
              <span>Pembaruan Berkala</span>
            </div>
            <p className="text-[11px] text-nc-gray">
              Data spasial diperbarui secara otomatis setiap kali ada pembaruan resmi situasi lapangan dari tim posko komando.
            </p>
          </div>
        </div>
      </div>

      <CreateReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </MobileShell>
  );
}
