"use client";

import React, { useMemo, useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { Heart, ShieldCheck, Users, Wallet } from "lucide-react";

export default function UserDonationsIndexPage() {
  const { campaigns, isLoading } = useDonationCampaigns();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [disasterFilter, setDisasterFilter] = useState<string>("ALL");

  const visibleCampaigns = useMemo(
    () =>
      campaigns.filter((c) => c.status !== "DRAFT" && c.status !== "PENDING_APPROVAL"),
    [campaigns]
  );

  const disasterOptions = useMemo(() => {
    const types = Array.from(
      new Set(
        visibleCampaigns
          .map((c) => c.disasterType || c.category || "Lainnya")
          .filter(Boolean)
      )
    );
    return [{ label: "Semua Jenis Bencana", value: "ALL" }, ...types.map((t) => ({ label: t, value: t }))];
  }, [visibleCampaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleCampaigns.filter((camp) => {
      if (statusFilter !== "ALL" && camp.status !== statusFilter) return false;
      const campDisaster = camp.disasterType || camp.category || "Lainnya";
      if (disasterFilter !== "ALL" && campDisaster !== disasterFilter) return false;
      if (!q) return true;
      return (
        camp.title.toLowerCase().includes(q) ||
        camp.incidentTitle.toLowerCase().includes(q) ||
        (camp.location || "").toLowerCase().includes(q) ||
        camp.description.toLowerCase().includes(q)
      );
    });
  }, [visibleCampaigns, statusFilter, disasterFilter, search]);

  const totalCollected = visibleCampaigns.reduce((sum, c) => sum + c.collectedAmount, 0);
  const totalDonors = visibleCampaigns.reduce((sum, c) => sum + c.donorCount, 0);
  const activeCount = visibleCampaigns.filter((c) => c.status === "ACTIVE").length;

  return (
    <MobileShell title="Informasi & Transparansi Donasi">
      <div className="space-y-6 pb-16 text-left">
        {/* Hero Transparency Banner */}
        <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-nc-pink-500 via-nc-purple-500 to-nc-blue-500 p-6 text-white shadow-md">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Transparansi Penggalangan Dana Bencana</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
              Pusat Informasi & Akuntabilitas Kampanye Donasi
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              Pantau perkembangan dana terkumpul, pencapaian target kebutuhan, rincian alokasi posko, dan laporan penggunaan dana secara terbuka.
            </p>
          </div>
          <Heart className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-36 text-white/10" />
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Kampanye Aktif</span>
              <Heart className="h-4 w-4 text-nc-pink-500" />
            </div>
            <p className="mt-2 text-2xl font-black text-nc-navy tabular-nums">{activeCount}</p>
            <span className="text-[11px] text-nc-gray">
              Dari {visibleCampaigns.length} kampanye terpublikasi
            </span>
          </Card>

          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Total Dana Tercatat</span>
              <Wallet className="h-4 w-4 text-nc-blue-500" />
            </div>
            <p className="mt-2 text-xl sm:text-2xl font-black text-nc-navy tabular-nums">
              Rp {totalCollected.toLocaleString("id-ID")}
            </p>
            <span className="text-[11px] text-nc-gray">Akumulasi seluruh kampanye resmi</span>
          </Card>

          <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-nc-gray">Total Donatur</span>
              <Users className="h-4 w-4 text-nc-purple-500" />
            </div>
            <p className="mt-2 text-2xl font-black text-nc-navy tabular-nums">
              {totalDonors.toLocaleString("id-ID")}
            </p>
            <span className="text-[11px] text-nc-gray">Kontributor terverifikasi</span>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card className="rounded-[20px] border border-nc-border/90 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <SearchInput
                placeholder="Cari nama kampanye, bencana, atau lokasi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch("")}
              />
            </div>
            <div className="w-full md:w-56">
              <Select
                options={disasterOptions}
                value={disasterFilter}
                onChange={(e) => setDisasterFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {[
              { value: "ALL", label: "Semua Status" },
              { value: "ACTIVE", label: "Aktif" },
              { value: "CLOSING", label: "Menjelang Tutup" },
              { value: "CLOSED", label: "Ditutup" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  statusFilter === item.value
                    ? "bg-nc-pink-500 text-white shadow-xs"
                    : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Campaigns Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-80 rounded-[20px] bg-nc-navy/5 animate-pulse" />
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <Card className="rounded-[20px] border border-dashed border-nc-border p-10 text-center text-xs text-nc-gray space-y-2">
            <Heart className="mx-auto h-9 w-9 text-nc-pink-300" />
            <p className="font-bold text-sm text-nc-navy">Tidak ada kampanye donasi ditemukan</p>
            <p>Sesuaikan kata kunci pencarian atau filter status untuk melihat kampanye lainnya.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCampaigns.map((camp) => (
              <DonationCampaignCard
                key={camp.id}
                campaign={camp}
                detailHref={`/app/donations/${camp.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
