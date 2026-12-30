"use client";

import React, { useMemo, useState } from "react";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Heart, ShieldCheck, Users } from "lucide-react";

const PAGE_SIZE = 9;

export default function PublicCampaignsPage() {
  const { campaigns, isLoading } = useDonationCampaigns();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const visibleCampaigns = useMemo(
    () =>
      (campaigns || []).filter(
        (c) => c.status !== "DRAFT" && c.status !== "PENDING_APPROVAL"
      ),
    [campaigns]
  );

  const totalDonors = useMemo(
    () => visibleCampaigns.reduce((acc, c) => acc + (c.donorCount || 0), 0),
    [visibleCampaigns]
  );

  const activeCount = useMemo(
    () => visibleCampaigns.filter((c) => c.status === "ACTIVE").length,
    [visibleCampaigns]
  );

  const filteredCampaigns = visibleCampaigns.filter((c) => {
    if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.incidentTitle || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q) ||
      (c.description || "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCampaigns = filteredCampaigns.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 text-left">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 border-b border-nc-border pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-nc-navy tracking-tight">
            Kampanye Penggalangan Dana Korban Bencana
          </h1>
          <p className="text-body-sm text-nc-gray leading-relaxed">
            Pantau informasi kampanye resmi, perkembangan pencapaian target, rincian kebutuhan lapangan, dan laporan penggunaan dana secara transparan.
          </p>
        </div>

        {/* Summary Chips */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-xl border border-nc-border bg-nc-surface px-4 py-2.5 shadow-nc-sm">
            <span className="text-[11px] font-medium text-nc-gray block">Kampanye Aktif</span>
            <span className="text-base font-extrabold text-nc-navy tabular-nums">
              {isLoading ? "..." : activeCount}
            </span>
          </div>
          <div className="rounded-xl border border-nc-border bg-nc-surface px-4 py-2.5 shadow-nc-sm">
            <span className="text-[11px] font-medium text-nc-gray block">Total Donatur</span>
            <span className="text-base font-extrabold text-nc-blue-600 tabular-nums inline-flex items-center gap-1">
              <Users className="h-4 w-4 text-nc-pink-500" aria-hidden="true" />
              {isLoading ? "..." : totalDonors.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { value: "ALL", label: "Semua Kampanye" },
            { value: "ACTIVE", label: "Aktif" },
            { value: "CLOSING", label: "Menjelang Tutup" },
            { value: "CLOSED", label: "Ditutup" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setStatusFilter(item.value);
                setPage(1);
              }}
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

        <div className="w-full md:w-80">
          <SearchInput
            placeholder="Cari kampanye atau lokasi..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch("");
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Campaign Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-card border border-nc-border bg-nc-surface p-4 animate-pulse space-y-4">
              <div className="h-44 rounded-xl bg-nc-border/50" />
              <div className="h-5 w-3/4 rounded bg-nc-border/50" />
              <div className="h-4 w-full rounded bg-nc-border/40" />
              <div className="h-16 rounded-xl bg-nc-border/40" />
            </div>
          ))}
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Tidak ada kampanye donasi ditemukan"
          description="Coba sesuaikan kata kunci pencarian atau pilih status kampanye lainnya."
          actionText={search || statusFilter !== "ALL" ? "Reset Filter" : undefined}
          onAction={
            search || statusFilter !== "ALL"
              ? () => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPage(1);
                }
              : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCampaigns.map((camp) => (
              <DonationCampaignCard
                key={camp.id}
                campaign={camp}
                detailHref={`/campaigns/${camp.id}`}
              />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredCampaigns.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Transparency Note */}
      <div className="flex items-center gap-2.5 rounded-xl border border-nc-border bg-nc-surface px-4 py-3 text-xs text-nc-slate shadow-nc-sm">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          Seluruh penyaluran dana kampanye diverifikasi oleh petugas resmi dan mitra lapangan. Proses transaksi donasi berlangsung melalui aplikasi NusaCare Mobile.
        </span>
      </div>
    </div>
  );
}
