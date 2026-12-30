"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  useVolunteerCampaigns,
  useVolunteerOpportunities,
} from "@/features/volunteers/hooks/useVolunteers";
import { VolunteerActivityCard } from "@/features/volunteers/components/VolunteerActivityCard";
import { SearchInput } from "@/components/ui/SearchInput";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { EmptyState } from "@/components/feedback/EmptyState";
import {
  ArrowRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Users,
  Briefcase,
} from "lucide-react";

export default function PublicVolunteersPage() {
  const { campaigns, isLoading } = useVolunteerCampaigns();
  const { opportunities, isLoading: isOppsLoading } = useVolunteerOpportunities();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const visibleCampaigns = useMemo(
    () => (campaigns || []).filter((c) => c.status !== "DRAFT"),
    [campaigns]
  );

  const filtered = visibleCampaigns.filter((c) => {
    if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q) ||
      c.incidentTitle.toLowerCase().includes(q)
    );
  });

  const filteredOpportunities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (opportunities || []).filter((o) => {
      if (!q) return true;
      return (
        o.taskTitle.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [opportunities, search]);

  const formatShortDate = (iso: string) =>
    new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 text-left">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 border-b border-nc-border pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-nc-navy tracking-tight">
            Pemantauan Kegiatan Relawan Bencana
          </h1>
          <p className="text-body-sm text-nc-gray leading-relaxed">
            Informasi terbuka mengenai misi kemanusiaan, kebutuhan peran relawan, keahlian lapangan, jadwal bertugas, serta dokumentasi operasi NusaCare.
          </p>
        </div>

        <div className="w-full lg:w-80">
          <SearchInput
            placeholder="Cari kegiatan, peran, atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { value: "ALL", label: "Semua Kegiatan" },
          { value: "ACTIVE", label: "Aktif" },
          { value: "IN_OPERATION", label: "Dalam Operasi" },
          { value: "COMPLETED", label: "Selesai" },
          { value: "CLOSED", label: "Ditutup" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatusFilter(item.value)}
            className={`rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
              statusFilter === item.value
                ? "bg-nc-navy text-white shadow-nc-sm"
                : "bg-nc-surface border border-nc-border text-nc-slate hover:border-nc-blue-500/50 hover:text-nc-navy"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Mission Campaigns Section */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-card border border-nc-border bg-nc-surface p-4 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Tidak ada kegiatan relawan ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih filter status kegiatan lainnya."
          actionText={search || statusFilter !== "ALL" ? "Reset Filter" : undefined}
          onAction={
            search || statusFilter !== "ALL"
              ? () => {
                  setSearch("");
                  setStatusFilter("ALL");
                }
              : undefined
          }
        />
      ) : filtered.length === 1 ? (
        <VolunteerActivityCard
          campaign={filtered[0]}
          detailHref={`/volunteers/${filtered[0].id}`}
          layout="featured"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((camp) => (
            <VolunteerActivityCard
              key={camp.id}
              campaign={camp}
              detailHref={`/volunteers/${camp.id}`}
            />
          ))}
        </div>
      )}

      {/* Structured Volunteer Role Requirements Grid */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-nc-navy flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-nc-blue-500 shrink-0" aria-hidden="true" />
              <span>Kebutuhan Peran &amp; Jadwal Lapangan</span>
            </h2>
            <p className="text-xs sm:text-body-sm text-nc-gray mt-0.5">
              Rincian posisi relawan per posko beserta jadwal penugasan dan keahlian yang dibutuhkan.
            </p>
          </div>
          <Link
            href="/login?reason=auth_required&next=/app/volunteer"
            className="text-xs font-bold text-nc-blue-600 hover:underline shrink-0"
          >
            Masuk untuk Kelola Aktivitas Relawan →
          </Link>
        </div>

        {isOppsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 rounded-card border border-nc-border bg-nc-surface p-5 animate-pulse" />
            ))}
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <Card className="rounded-card border border-dashed border-nc-border bg-nc-surface p-8 text-center text-xs text-nc-gray">
            Tidak ada peran tugas yang cocok dengan filter saat ini.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOpportunities.map((opp) => {
              const fillPct =
                opp.quantityNeeded > 0
                  ? Math.min(100, Math.round((opp.quantityApproved / opp.quantityNeeded) * 100))
                  : 0;
              return (
                <Card
                  key={opp.id}
                  className="rounded-card border border-nc-border bg-nc-surface p-5 shadow-nc-sm hover:border-nc-blue-500/50 hover:shadow-nc-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-nc-blue-50 border border-nc-blue-200/80 px-2.5 py-0.5 text-[11px] font-bold text-nc-blue-700">
                        {opp.taskCategory}
                      </span>
                      <StatusBadge status={opp.status} />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-extrabold text-nc-navy leading-snug">
                        {opp.taskTitle}
                      </h3>
                      <p className="text-xs text-nc-gray line-clamp-2 leading-relaxed">
                        {opp.description}
                      </p>
                    </div>

                    {opp.requiredSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {opp.requiredSkills.map((sk) => (
                          <span
                            key={sk}
                            className="rounded-lg border border-nc-border bg-nc-bg px-2 py-0.5 text-[10px] font-semibold text-nc-navy"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl border border-nc-border/80 bg-nc-bg/70 p-3 space-y-2 text-[11px] text-nc-slate">
                      <div className="flex items-center gap-1.5 font-semibold text-nc-navy truncate">
                        <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" aria-hidden="true" />
                        <span className="truncate">{opp.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" aria-hidden="true" />
                        <span>
                          {formatShortDate(opp.scheduleStartDate)} – {formatShortDate(opp.scheduleEndDate)}
                        </span>
                      </div>
                      <div className="pt-1 space-y-1">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="font-medium text-nc-gray">Terisi</span>
                          <span className="font-bold text-nc-navy">
                            {opp.quantityApproved}/{opp.quantityNeeded} relawan
                          </span>
                        </div>
                        <Progress value={fillPct} variant="blue" size="sm" />
                      </div>
                    </div>

                    {opp.campaignId && (
                      <Link href={`/volunteers/${opp.campaignId}`} className="block">
                        <Button variant="outline" size="sm" fullWidth className="text-xs font-bold">
                          <span>Lihat Rincian Misi</span>
                          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex items-center gap-2.5 rounded-xl border border-nc-border bg-nc-surface px-4 py-3 text-xs text-nc-slate shadow-nc-sm">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          Pendaftaran menjadi relawan dilakukan melalui aplikasi NusaCare Mobile dengan verifikasi keahlian oleh komandan lapangan BPBD/PMI.
        </span>
      </div>
    </div>
  );
}
