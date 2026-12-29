"use client";

import React, { useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { SearchInput } from "@/components/ui/SearchInput";
import { Button } from "@/components/ui/Button";
import { IncidentCard } from "@/features/incidents/components/IncidentCard";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { Card } from "@/components/ui/Card";
import { AlertCircle, PlusCircle, ShieldAlert } from "lucide-react";
import { CreateReportModal } from "@/features/reports/components/ReportForm";
import { cn } from "@/lib/utils";

const DISASTER_TABS = [
  { id: "ALL", label: "Semua Bencana" },
  { id: "Gempa Bumi", label: "Gempa Bumi" },
  { id: "Banjir", label: "Banjir" },
  { id: "Tsunami", label: "Tsunami" },
  { id: "Tanah Longsor", label: "Tanah Longsor" },
  { id: "Cuaca Ekstrim", label: "Cuaca Ekstrem" },
];

export default function PublicIncidentsPage() {
  const { incidents, isLoading, error } = useIncidents();
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const filtered = incidents.filter((inc) => {
    const matchesSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.address.toLowerCase().includes(search.toLowerCase()) ||
      inc.disasterType.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      selectedType === "ALL" ||
      inc.disasterType.toLowerCase() === selectedType.toLowerCase() ||
      (selectedType === "Cuaca Ekstrim" &&
        (inc.disasterType.toLowerCase().includes("cuaca") ||
          inc.disasterType.toLowerCase().includes("angin")));

    return matchesSearch && matchesType;
  });

  const criticalCount = incidents.filter((i) => i.priority === "Critical").length;
  const verifiedCount = incidents.filter(
    (i) => i.status === "VERIFIED" || i.status === "ASSESSMENT"
  ).length;

  return (
    <MobileShell title="Kasus Bencana">
      <div className="space-y-5 pb-16 text-left">
        {/* Executive Hero Banner in NusaCare Signature Brand Gradient */}
        <div className="relative overflow-hidden rounded-3xl bg-nc-gradient p-6 sm:p-8 text-white shadow-xl border border-white/20">
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute right-8 bottom-4 opacity-15 pointer-events-none select-none">
            <ShieldAlert className="w-48 h-48 text-white" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white border border-white/25 backdrop-blur-md shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                  SISTEM TANGGAP TERPADU NUSACARE
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight drop-shadow-xs">
                Direktori Kasus Bencana
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-white/90 max-w-xl font-normal leading-relaxed drop-shadow-xs">
                Informasi dan penanganan bencana resmi yang telah terverifikasi di lapangan oleh tim tanggap darurat dan mitra kemanusiaan NusaCare.
              </p>
            </div>

            {/* Quick Metrics Capsule */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-white/80 block uppercase tracking-wider">
                  Total Kasus
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {incidents.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-white/80 block uppercase tracking-wider">
                  Kritis
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {criticalCount}
                </span>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-white/80 block uppercase tracking-wider">
                  Terverifikasi
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {verifiedCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar & Lapor Bencana Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <SearchInput
              placeholder="Cari kasus bencana terverifikasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch("")}
            />
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setIsReportModalOpen(true)}
            className="shrink-0 w-full sm:w-auto bg-gradient-to-r from-nc-pink-500 to-rose-600 text-white hover:from-nc-pink-600 hover:to-rose-700 text-xs font-bold shadow-md hover:shadow-lg transition-all rounded-xl py-2 px-4 flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="h-4 w-4" /> Lapor Bencana
          </Button>
        </div>

        {/* Disaster Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {DISASTER_TABS.map((tab) => {
            const isSelected = selectedType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedType(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border",
                  isSelected
                    ? "bg-nc-navy text-white border-nc-navy shadow-xs font-bold"
                    : "bg-white text-nc-slate border-nc-border hover:bg-nc-bg hover:text-nc-navy"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 shadow-xs"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Incidents Card Grid / List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              <div className="h-56 rounded-2xl bg-nc-navy/5 animate-pulse" />
              <div className="h-56 rounded-2xl bg-nc-navy/5 animate-pulse" />
              <div className="h-56 rounded-2xl bg-nc-navy/5 animate-pulse" />
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border border-dashed border-nc-border p-12 text-center rounded-2xl bg-white shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-nc-navy">Tidak ada kasus bencana yang cocok</h4>
              <p className="mt-1 text-xs text-nc-gray max-w-sm mx-auto">
                Silakan periksa kembali kata kunci pencarian Anda atau pilih kategori bencana lainnya.
              </p>
            </Card>
          ) : (
            filtered.map((inc) => (
              <IncidentCard key={inc.id} incident={inc} baseHref="/app/incidents" />
            ))
          )}
        </div>
      </div>

      <CreateReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </MobileShell>
  );
}
