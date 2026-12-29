"use client";

import React, { useMemo, useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useVolunteerCampaigns } from "@/features/volunteers/hooks/useVolunteers";
import { VolunteerActivityCard } from "@/features/volunteers/components/VolunteerActivityCard";
import {
  Activity,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";

export default function UserVolunteerIndexPage() {
  const { campaigns, isLoading } = useVolunteerCampaigns();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const visibleCampaigns = useMemo(
    () => campaigns.filter((c) => c.status !== "DRAFT"),
    [campaigns]
  );

  const disasterOptions = useMemo(() => {
    const types = Array.from(
      new Set(
        visibleCampaigns
          .map((c) => c.disasterType || "Kegiatan Kemanusiaan")
          .filter(Boolean)
      )
    );
    return [
      { label: "Semua Jenis Kegiatan", value: "ALL" },
      ...types.map((t) => ({ label: t, value: t })),
    ];
  }, [visibleCampaigns]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleCampaigns.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      const dtype = c.disasterType || "Kegiatan Kemanusiaan";
      if (typeFilter !== "ALL" && dtype !== typeFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.location || "").toLowerCase().includes(q) ||
        c.incidentTitle.toLowerCase().includes(q)
      );
    });
  }, [visibleCampaigns, statusFilter, typeFilter, search]);

  const activeCount = visibleCampaigns.filter(
    (c) => c.status === "ACTIVE" || c.status === "IN_OPERATION"
  ).length;
  const completedCount = visibleCampaigns.filter(
    (c) => c.status === "COMPLETED" || c.status === "CLOSED"
  ).length;

  return (
    <MobileShell title="Informasi & Pemantauan Relawan">
      <div className="space-y-6 pb-16 text-left">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-nc-blue-600 via-nc-purple-600 to-nc-pink-500 p-6 text-white shadow-md">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Informasi & Pemantauan Relawan NusaCare</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
              Pemantauan Kegiatan & Aksi Relawan Bencana
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              Pantau kegiatan relawan yang sedang berjalan, kebutuhan keahlian di lapangan, perkembangan harian, serta dokumentasi hasil aksi kemanusiaan.
            </p>
          </div>
          <Users className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-36 text-white/10" />
        </div>

        {/* Info Banner: Mobile-only volunteer registration */}
        <Card className="rounded-[20px] border border-nc-blue-200/80 bg-nc-blue-50/40 p-4 flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-blue-100 text-nc-blue-600">
            <Smartphone className="h-4 w-4" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-nc-navy">Pendaftaran Relawan Melalui Aplikasi Mobile</p>
            <p className="text-nc-slate leading-relaxed">
              Halaman website menyajikan informasi dan pemantauan kegiatan secara publik tanpa menyimpan atau menampilkan data pribadi relawan. Pendaftaran relawan dilakukan melalui aplikasi mobile resmi NusaCare.
            </p>
          </div>
        </Card>

        {/* Summary KPI */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Total Kegiatan</span>
              <Users className="h-4 w-4 text-nc-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-black text-nc-navy tabular-nums">
              {visibleCampaigns.length}
            </p>
            <span className="text-[11px] text-nc-gray">Kegiatan terpublikasi</span>
          </Card>

          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Sedang Berlangsung</span>
              <Activity className="h-4 w-4 text-nc-pink-500" />
            </div>
            <p className="mt-2 text-2xl font-black text-nc-navy tabular-nums">{activeCount}</p>
            <span className="text-[11px] text-nc-gray">Aktif & dalam operasi lapangan</span>
          </Card>

          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Selesai / Ditutup</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-black text-nc-navy tabular-nums">
              {completedCount}
            </p>
            <span className="text-[11px] text-nc-gray">Dokumentasi & hasil tersedia</span>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <SearchInput
                placeholder="Cari kegiatan, lokasi, atau kejadian bencana..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch("")}
              />
            </div>
            <div className="w-full md:w-56">
              <Select
                options={disasterOptions}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {[
              { value: "ALL", label: "Semua Status" },
              { value: "ACTIVE", label: "Aktif" },
              { value: "IN_OPERATION", label: "Dalam Operasi" },
              { value: "RECRUITMENT_CLOSED", label: "Rekrutmen Tutup" },
              { value: "COMPLETED", label: "Selesai" },
              { value: "CLOSED", label: "Ditutup" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  statusFilter === item.value
                    ? "bg-nc-blue-500 text-white shadow-xs"
                    : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-[20px] bg-nc-navy/5 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="rounded-[20px] border border-dashed border-nc-border p-10 text-center text-xs text-nc-gray space-y-2">
            <Users className="mx-auto h-9 w-9 text-nc-blue-300" />
            <p className="font-bold text-sm text-nc-navy">Belum ada kegiatan relawan ditemukan</p>
            <p>Sesuaikan pencarian atau filter status untuk melihat kegiatan lainnya.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((camp) => (
              <VolunteerActivityCard
                key={camp.id}
                campaign={camp}
                detailHref={`/app/volunteer/${camp.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
