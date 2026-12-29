"use client";

import React, { useMemo, useState } from "react";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { SearchInput } from "@/components/ui/SearchInput";
import { Card } from "@/components/ui/Card";
import { Heart, ShieldCheck } from "lucide-react";

export default function PublicCampaignsPage() {
  const { campaigns, isLoading } = useDonationCampaigns();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const visibleCampaigns = useMemo(
    () =>
      (campaigns || []).filter(
        (c) => c.status !== "DRAFT" && c.status !== "PENDING_APPROVAL"
      ),
    [campaigns]
  );

  const filteredCampaigns = visibleCampaigns.filter((c) => {
    if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.incidentTitle || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q) ||
      (c.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-nc-border pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-nc-pink-50 px-3 py-1 text-caption font-bold text-nc-pink-500 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Informasi & Transparansi Donasi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-nc-navy">
            Kampanye Penggalangan Dana Korban Bencana
          </h1>
          <p className="text-xs sm:text-body-sm text-nc-gray mt-1 max-w-2xl">
            Pantau informasi kampanye resmi, perkembangan pencapaian target, rincian kebutuhan lapangan, dan laporan penggunaan dana secara transparan.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            placeholder="Cari kampanye atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
          />
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { value: "ALL", label: "Semua Kampanye" },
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
                : "bg-white border border-nc-border text-nc-gray hover:text-nc-navy"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Campaign Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-[20px] bg-nc-navy/5 animate-pulse" />
          ))}
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <Card className="rounded-[20px] border border-dashed border-nc-border p-12 text-center text-xs text-nc-gray">
          <Heart className="mx-auto mb-3 h-8 w-8 text-nc-gray/30" />
          <p className="font-semibold text-nc-navy text-sm">Tidak ada kampanye donasi ditemukan</p>
          <p className="mt-1">Coba sesuaikan kata kunci pencarian atau filter status.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((camp) => (
            <DonationCampaignCard
              key={camp.id}
              campaign={camp}
              detailHref={`/campaigns/${camp.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
