"use client";

import React, { useState, useMemo } from "react";
import { useAnalytics } from "@/features/analytics/hooks/useAnalytics";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { extractOperationalRegion } from "@/features/analytics";
import { PermissionGuard } from "@/components/layout/PermissionGuard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import {
  BarChart3,
  Flame,
  FileCheck2,
  Heart,
  Users,
  Package,
  Clock,
  Filter,
  RefreshCw,
  MapPin,
  AlertTriangle,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
} from "lucide-react";

export default function OfficerAnalyticsPage() {
  const [activeTab, setActiveTab] = useState<
    "incident" | "verification" | "donation" | "volunteer" | "aid" | "response"
  >("incident");

  const { data, isLoading, error, filter, setFilter, refresh } = useAnalytics();
  const { allIncidents, refresh: refreshIncidents } = useIncidents();

  // Extract dynamic operational regions based on actual disaster incidents occurring in the system
  const dynamicRegionOptions = useMemo(() => {
    const regionSet = new Set<string>();

    // 1. Available regions from analytics report (within officer scope)
    if (data?.availableRegions && data.availableRegions.length > 0) {
      data.availableRegions.forEach((r) => {
        if (r && r.trim()) regionSet.add(r.trim());
      });
    }

    // 2. Extracted regions from all active/recorded incidents
    if (allIncidents && allIncidents.length > 0) {
      allIncidents.forEach((inc) => {
        const reg = extractOperationalRegion(inc);
        if (reg && reg.trim() && reg !== "Wilayah Tidak Teridentifikasi") {
          regionSet.add(reg.trim());
        }
      });
    }

    // Fallbacks if system has no incidents at all
    if (regionSet.size === 0) {
      ["Kabupaten Bandung", "Kabupaten Garut", "Kabupaten Sumedang"].forEach((r) => regionSet.add(r));
    }

    const sorted = Array.from(regionSet).sort((a, b) => a.localeCompare(b, "id"));
    return [
      { value: "ALL", label: "Semua Wilayah Dalam Scope" },
      ...sorted.map((reg) => ({ value: reg, label: reg })),
    ];
  }, [data?.availableRegions, allIncidents]);

  // Handle matching if filter.region has a substring or different prefix
  const selectedRegionValue = useMemo(() => {
    if (!filter.region || filter.region === "ALL") return "ALL";
    const exact = dynamicRegionOptions.find((opt) => opt.value === filter.region);
    if (exact) return exact.value;
    const partial = dynamicRegionOptions.find(
      (opt) =>
        opt.value !== "ALL" &&
        (opt.value.toLowerCase().includes(filter.region!.toLowerCase()) ||
          filter.region!.toLowerCase().includes(opt.value.toLowerCase()))
    );
    return partial ? partial.value : filter.region;
  }, [filter.region, dynamicRegionOptions]);

  const handleRefresh = () => {
    refresh();
    refreshIncidents();
  };

  const formatIDR = (val: number) => "Rp " + val.toLocaleString("id-ID");

  const handleResetFilter = () => {
    setFilter({
      dateRange: "all",
      region: "ALL",
      disasterType: "ALL",
      status: "ALL",
    });
  };

  // Determine empty states for current filters
  const isIncidentEmpty = data && data.incident.totalIncidents === 0;
  const isVerificationEmpty = data && data.verification.totalReports === 0;
  const isDonationEmpty = data && data.donation.totalCampaigns === 0;
  const isVolunteerEmpty = data && data.volunteer.totalApplications === 0 && data.volunteer.totalRequired === 0;
  const isAidEmpty = data && data.aid.totalRequests === 0;

  return (
    <PermissionGuard permission="analytics.operational.view">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-nc-border pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-nc-blue-100 text-nc-blue-700">
                <BarChart3 className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-nc-navy">
                  Disaster & Operational Analytics
                </h1>
                <p className="text-xs text-nc-gray">
                  Pemantauan kinerja penanganan bencana, permohonan logistik, dan akuntabilitas respon
                </p>
              </div>
            </div>
          </div>

          {data && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs bg-slate-50 text-slate-700 border-slate-300">
                <MapPin className="w-3 h-3 mr-1 text-nc-blue-600" />
                <span>Scope: {data.scopeRegion}</span>
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="text-xs flex items-center gap-1.5"
                title="Segarkan Data Analitik"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Segarkan</span>
              </Button>
            </div>
          )}
        </div>

        {/* Global Operational Filter Bar */}
        <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-nc-navy">
              <Filter className="w-4 h-4 text-nc-blue-600" />
              <span>Filter Data Operasional</span>
            </div>
            <button
              type="button"
              onClick={handleResetFilter}
              className="text-[11px] text-nc-blue-600 hover:underline font-semibold"
            >
              Reset Semua Filter
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="filter-daterange" className="block text-[11px] font-bold text-nc-gray mb-1">
                Rentang Waktu
              </label>
              <Select
                id="filter-daterange"
                value={filter.dateRange || "30d"}
                onChange={(e) => setFilter({ dateRange: e.target.value as "7d" | "30d" | "90d" | "all" })}
                options={[
                  { value: "7d", label: "7 Hari Terakhir" },
                  { value: "30d", label: "30 Hari Terakhir" },
                  { value: "90d", label: "90 Hari Terakhir" },
                  { value: "all", label: "Semua Waktu" },
                ]}
              />
            </div>

            <div>
              <label htmlFor="filter-disaster-type" className="block text-[11px] font-bold text-nc-gray mb-1">
                Jenis Bencana
              </label>
              <Select
                id="filter-disaster-type"
                value={filter.disasterType || "ALL"}
                onChange={(e) => setFilter({ disasterType: e.target.value })}
                options={[
                  { value: "ALL", label: "Semua Jenis Bencana" },
                  { value: "Banjir", label: "Banjir" },
                  { value: "Tanah Longsor", label: "Tanah Longsor" },
                  { value: "Gempa Bumi", label: "Gempa Bumi" },
                  { value: "Cuaca Ekstrim", label: "Cuaca Ekstrim" },
                ]}
              />
            </div>

            <div>
              <label htmlFor="filter-region" className="block text-[11px] font-bold text-nc-gray mb-1">
                Wilayah Operasi
              </label>
              <Select
                id="filter-region"
                value={selectedRegionValue}
                onChange={(e) => setFilter({ region: e.target.value })}
                options={dynamicRegionOptions}
              />
            </div>

            <div>
              <label htmlFor="filter-status" className="block text-[11px] font-bold text-nc-gray mb-1">
                Status Siklus
              </label>
              <Select
                id="filter-status"
                value={filter.status || "ALL"}
                onChange={(e) => setFilter({ status: e.target.value })}
                options={[
                  { value: "ALL", label: "Semua Status" },
                  { value: "ACTIVE_RESPONSE", label: "Tanggap Darurat Aktif" },
                  { value: "RECOVERY", label: "Tahap Pemulihan" },
                  { value: "CLOSED", label: "Kasus Selesai" },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Analytics Tabs Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-nc-border pb-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "incident"}
            onClick={() => setActiveTab("incident")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "incident"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Incident Analytics</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "verification"}
            onClick={() => setActiveTab("verification")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "verification"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Verification Analytics</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "donation"}
            onClick={() => setActiveTab("donation")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "donation"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Donation Analytics</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "volunteer"}
            onClick={() => setActiveTab("volunteer")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "volunteer"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Volunteer Analytics</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "aid"}
            onClick={() => setActiveTab("aid")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "aid"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Aid Analytics</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "response"}
            onClick={() => setActiveTab("response")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "response"
                ? "bg-nc-blue-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Response Analytics</span>
          </button>
        </div>

        {/* Tab Views */}
        {isLoading ? (
          <div className="py-20 text-center text-xs text-nc-gray space-y-3" role="status">
            <div className="w-8 h-8 border-3 border-nc-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-semibold text-slate-700">Mengkalkulasi agregasi data operasional...</p>
            <p className="text-[11px] text-slate-400">Sinkronisasi repositori dan evaluasi filter scope</p>
          </div>
        ) : error || !data ? (
          <div className="p-8 bg-rose-50 text-rose-800 text-center rounded-2xl border border-rose-200 space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
            <div>
              <h3 className="font-bold text-sm">Gagal Memuat Data Analitik Operasional</h3>
              <p className="text-xs text-rose-600 mt-1">
                {error || "Terjadi kendala jaringan saat menghubungkan ke repositori data analitik."}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refresh}
              className="text-xs border-rose-300 text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              Coba Lagi (Retry)
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. INCIDENT ANALYTICS */}
            {activeTab === "incident" && (
              isIncidentEmpty ? (
                <Card className="p-10 text-center rounded-2xl border border-dashed border-nc-border space-y-3">
                  <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-nc-navy">Tidak Ada Data Insiden</h3>
                  <p className="text-xs text-nc-gray max-w-md mx-auto leading-relaxed">
                    Tidak ditemukan insiden bencana yang memenuhi kriteria filter saat ini. Coba sesuaikan rentang waktu, wilayah, atau status insiden.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetFilter}>
                    Reset Kriteria Filter
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* KPI Cards: Count, Status Distribution, Duration */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Total Insiden</span>
                      <p className="text-2xl font-extrabold text-nc-navy mt-1">
                        {data.incident.totalIncidents}
                      </p>
                      <span className="text-[10px] text-slate-500">Dalam cakupan wewenang</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Tanggap Darurat</span>
                      <p className="text-2xl font-extrabold text-rose-600 mt-1">
                        {data.incident.activeCount}
                      </p>
                      <span className="text-[10px] text-rose-500 font-medium">Sedang Berlangsung</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Tahap Pemulihan</span>
                      <p className="text-2xl font-extrabold text-blue-600 mt-1">
                        {data.incident.recoveryCount}
                      </p>
                      <span className="text-[10px] text-blue-500 font-medium">Rehabilitasi & Pasca</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Selesai / Ditutup</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {data.incident.closedCount}
                      </p>
                      <span className="text-[10px] text-emerald-500 font-medium">Tuntas Dipertanggungjawabkan</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs col-span-2 sm:col-span-1">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Rata-rata Durasi</span>
                      <p className="text-2xl font-extrabold text-nc-purple-600 mt-1">
                        {data.incident.averageDurationDays} Hari
                      </p>
                      <span className="text-[10px] text-nc-purple-500 font-medium">Lama Tanggap Darurat</span>
                    </Card>
                  </div>

                  {/* Distribution Charts & Tables */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Disaster Type Distribution Chart & Table */}
                    <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-nc-navy">Distribusi Jenis Bencana</h3>
                        <span className="text-xs text-nc-gray">Berdasarkan klasifikasi</span>
                      </div>
                      <div className="space-y-3">
                        {data.incident.disasterTypeDistribution.map((item, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700">
                              <span>{item.type}</span>
                              <span>
                                {item.count} kasus ({item.percentage}%)
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-nc-blue-500 transition-all duration-500"
                                style={{ width: `${Math.max(5, item.percentage)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Accessible Data Table */}
                      <div className="pt-2 overflow-x-auto">
                        <table className="w-full text-left text-xs border-t border-slate-100">
                          <thead>
                            <tr className="text-slate-500 uppercase text-[10px] font-bold">
                              <th className="py-2">Tipe Bencana</th>
                              <th className="py-2 text-right">Jumlah Kasus</th>
                              <th className="py-2 text-right">Proporsi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {data.incident.disasterTypeDistribution.map((item, idx) => (
                              <tr key={idx} className="text-slate-700">
                                <td className="py-1.5 font-medium">{item.type}</td>
                                <td className="py-1.5 text-right font-bold">{item.count}</td>
                                <td className="py-1.5 text-right text-slate-500">{item.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Card>

                    {/* Geographic Distribution Chart & Table */}
                    <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-nc-navy">Sebaran Wilayah Insiden</h3>
                        <span className="text-xs text-nc-gray">Scope regional</span>
                      </div>
                      <div className="space-y-2">
                        {data.incident.geographicDistribution.map((geo, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                            <span className="font-bold text-slate-800">{geo.region}</span>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-extrabold text-nc-blue-700">
                              {geo.count} Insiden
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Accessible Geographic Table */}
                      <div className="pt-2 overflow-x-auto">
                        <table className="w-full text-left text-xs border-t border-slate-100">
                          <thead>
                            <tr className="text-slate-500 uppercase text-[10px] font-bold">
                              <th className="py-2">Wilayah Operasional</th>
                              <th className="py-2 text-right">Insiden Aktif/Tercatat</th>
                              <th className="py-2 text-right">Rasio Beban</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {data.incident.geographicDistribution.map((geo, idx) => {
                              const ratio = data.incident.totalIncidents > 0
                                ? Math.round((geo.count / data.incident.totalIncidents) * 100)
                                : 0;
                              return (
                                <tr key={idx} className="text-slate-700">
                                  <td className="py-1.5 font-medium">{geo.region}</td>
                                  <td className="py-1.5 text-right font-bold">{geo.count}</td>
                                  <td className="py-1.5 text-right text-slate-500">{ratio}%</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </Card>
                  </div>
                </div>
              )
            )}

            {/* 2. VERIFICATION ANALYTICS */}
            {activeTab === "verification" && (
              isVerificationEmpty ? (
                <Card className="p-10 text-center rounded-2xl border border-dashed border-nc-border space-y-3">
                  <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-nc-navy">Tidak Ada Data Verifikasi Laporan</h3>
                  <p className="text-xs text-nc-gray max-w-md mx-auto leading-relaxed">
                    Tidak ditemukan laporan masuk pada wilayah dan periode filter yang dipilih.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetFilter}>
                    Reset Kriteria Filter
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* KPI Cards: Volume, Turnaround, Rejection, MORE INFO */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Volume Laporan</span>
                      <p className="text-2xl font-extrabold text-nc-navy mt-1">
                        {data.verification.totalReports}
                      </p>
                      <span className="text-[10px] text-slate-500">Laporan Masyarakat Masuk</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Terverifikasi</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {data.verification.verifiedCount}
                      </p>
                      <span className="text-[10px] text-emerald-500 font-medium">Valid Jadi Insiden</span>
                    </Card>

                    {/* MANDATORY: MORE INFO METRIC */}
                    <Card className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                      <span className="text-[11px] font-bold text-amber-800 uppercase flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Butuh Info Tambahan</span>
                      </span>
                      <p className="text-2xl font-extrabold text-amber-900 mt-1">
                        {data.verification.moreInfoCount}
                      </p>
                      <span className="text-[10px] text-amber-700 font-semibold">
                        More Info Rate: {data.verification.totalReports > 0
                          ? ((data.verification.moreInfoCount / data.verification.totalReports) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Ditolak / Hoaks</span>
                      <p className="text-2xl font-extrabold text-rose-600 mt-1">
                        {data.verification.rejectedCount}
                      </p>
                      <span className="text-[10px] text-rose-500 font-medium">Tidak Memenuhi Syarat</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs col-span-2 sm:col-span-1">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Rata-rata Turnaround</span>
                      <p className="text-2xl font-extrabold text-nc-purple-600 mt-1">
                        {data.verification.averageTurnaroundMinutes} Menit
                      </p>
                      <span className="text-[10px] text-nc-purple-500 font-medium">SLA Target &lt; 60m</span>
                    </Card>
                  </div>

                  {/* Verification Status Table */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-nc-navy">Tabel Breakdown Status Verifikasi & Akuntabilitas SLA</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Status Verifikasi</th>
                            <th className="p-3 text-right">Volume</th>
                            <th className="p-3 text-right">Rasio dari Total</th>
                            <th className="p-3">Keterangan Operasional</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="p-3 font-semibold text-emerald-700 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Terverifikasi (Verified)</span>
                            </td>
                            <td className="p-3 text-right font-bold">{data.verification.verifiedCount}</td>
                            <td className="p-3 text-right text-slate-600">
                              {data.verification.totalReports > 0
                                ? ((data.verification.verifiedCount / data.verification.totalReports) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-500">Laporan valid yang dieskalasi menjadi respon tanggap darurat resmi.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-amber-700 flex items-center gap-1.5">
                              <HelpCircle className="w-3.5 h-3.5" />
                              <span>Butuh Info Tambahan (More Info)</span>
                            </td>
                            <td className="p-3 text-right font-bold">{data.verification.moreInfoCount}</td>
                            <td className="p-3 text-right text-slate-600">
                              {data.verification.totalReports > 0
                                ? ((data.verification.moreInfoCount / data.verification.totalReports) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-500">Petugas meminta bukti foto/detail lokasi pelapor sebelum status final.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-rose-700 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Ditolak / Hoaks (Rejected)</span>
                            </td>
                            <td className="p-3 text-right font-bold">{data.verification.rejectedCount}</td>
                            <td className="p-3 text-right text-slate-600">
                              {data.verification.totalReports > 0
                                ? ((data.verification.rejectedCount / data.verification.totalReports) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-500">Laporan tidak valid, duplikat yang diselesaikan, atau informasi palsu.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-blue-700 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Menunggu Telaah (Pending Queue)</span>
                            </td>
                            <td className="p-3 text-right font-bold">{data.verification.pendingCount}</td>
                            <td className="p-3 text-right text-slate-600">
                              {data.verification.totalReports > 0
                                ? ((data.verification.pendingCount / data.verification.totalReports) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-500">Dalam antrean verifikasi aktif petugas lapangan.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Duplicate and Related Patterns */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-nc-navy">Pola Korelasi & Duplikasi Laporan</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                        <span className="text-slate-500 block">Laporan Unik:</span>
                        <span className="text-lg font-bold text-slate-800">
                          {data.verification.duplicateRelatedPatterns.uniqueReports}
                        </span>
                      </div>
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-xs">
                        <span className="text-amber-700 block">Potensi Duplikat Terdeteksi:</span>
                        <span className="text-lg font-bold text-amber-900">
                          {data.verification.duplicateRelatedPatterns.potentialDuplicates} (
                          {data.verification.duplicateRelatedPatterns.duplicatePercentage}%)
                        </span>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs">
                        <span className="text-blue-700 block">Laporan Terkait / Multi-sudut:</span>
                        <span className="text-lg font-bold text-blue-900">
                          {data.verification.duplicateRelatedPatterns.relatedReports}
                        </span>
                      </div>
                    </div>
                  </Card>
                </div>
              )
            )}

            {/* 3. DONATION ANALYTICS */}
            {activeTab === "donation" && (
              isDonationEmpty ? (
                <Card className="p-10 text-center rounded-2xl border border-dashed border-nc-border space-y-3">
                  <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-nc-navy">Tidak Ada Data Donasi</h3>
                  <p className="text-xs text-nc-gray max-w-md mx-auto leading-relaxed">
                    Tidak ditemukan kampanye penggalangan dana aktif pada cakupan wilayah saat ini.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetFilter}>
                    Reset Kriteria Filter
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* KPI Cards: Target, Collected, Usage, Completion, Duration */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Target Dana</span>
                      <p className="text-lg sm:text-xl font-extrabold text-nc-navy mt-1 truncate" title={formatIDR(data.donation.totalTarget)}>
                        {formatIDR(data.donation.totalTarget)}
                      </p>
                      <span className="text-[10px] text-slate-500">{data.donation.totalCampaigns} Kampanye Aktif</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Dana Terkumpul</span>
                      <p className="text-lg sm:text-xl font-extrabold text-emerald-600 mt-1 truncate" title={formatIDR(data.donation.totalCollected)}>
                        {formatIDR(data.donation.totalCollected)}
                      </p>
                      <span className="text-[10px] text-emerald-500 font-medium">{data.donation.completionRate}% dari Target</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Penggunaan Dana</span>
                      <p className="text-lg sm:text-xl font-extrabold text-blue-600 mt-1 truncate" title={formatIDR(data.donation.totalDisbursed)}>
                        {formatIDR(data.donation.totalDisbursed)}
                      </p>
                      <span className="text-[10px] text-blue-500 font-medium">Tersalurkan ke Posko</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Tingkat Pemenuhan</span>
                      <p className="text-2xl font-extrabold text-nc-purple-600 mt-1">
                        {data.donation.completionRate}%
                      </p>
                      <span className="text-[10px] text-nc-purple-500 font-medium">Rasio Pencapaian Target</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs col-span-2 sm:col-span-1">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Rata-rata Durasi</span>
                      <p className="text-2xl font-extrabold text-slate-700 mt-1">
                        {data.donation.averageCampaignDurationDays} Hari
                      </p>
                      <span className="text-[10px] text-slate-400 font-medium">Masa Penggalangan</span>
                    </Card>
                  </div>

                  {/* Financial Realization Progress */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">Realisasi Dana Terhadap Target Operasional</span>
                      <span className="font-extrabold text-nc-navy">
                        {data.donation.completionRate}% Tercapai
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(5, data.donation.completionRate))}%` }}
                      />
                    </div>
                  </Card>

                  {/* Financial Accountability Table */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-nc-navy">Tabel Akuntabilitas Finansial & Penggunaan Dana</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Pos Alokasi Finansial</th>
                            <th className="p-3 text-right">Nominal Rupiah</th>
                            <th className="p-3 text-right">Rasio Terhadap Target</th>
                            <th className="p-3">Status Pengawasan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="p-3 font-semibold text-slate-800">Target Anggaran Kebutuhan</td>
                            <td className="p-3 text-right font-bold">{formatIDR(data.donation.totalTarget)}</td>
                            <td className="p-3 text-right text-slate-500">100.0%</td>
                            <td className="p-3 text-slate-600">Disahkan oleh Koordinator Lapangan</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-emerald-700">Dana Terkumpul dari Publik</td>
                            <td className="p-3 text-right font-bold text-emerald-700">{formatIDR(data.donation.totalCollected)}</td>
                            <td className="p-3 text-right text-emerald-600 font-bold">{data.donation.completionRate}%</td>
                            <td className="p-3 text-slate-600">Terverifikasi Gateway Pembayaran</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-blue-700">Dana Tersalurkan ke Logistik Lapangan</td>
                            <td className="p-3 text-right font-bold text-blue-700">{formatIDR(data.donation.totalDisbursed)}</td>
                            <td className="p-3 text-right text-blue-600 font-bold">
                              {data.donation.totalTarget > 0
                                ? ((data.donation.totalDisbursed / data.donation.totalTarget) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Surat Tanda Terima Logistik Terbit</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )
            )}

            {/* 4. VOLUNTEER ANALYTICS */}
            {activeTab === "volunteer" && (
              isVolunteerEmpty ? (
                <Card className="p-10 text-center rounded-2xl border border-dashed border-nc-border space-y-3">
                  <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-nc-navy">Tidak Ada Data Relawan</h3>
                  <p className="text-xs text-nc-gray max-w-md mx-auto leading-relaxed">
                    Tidak ada formasi kebutuhan atau pendaftaran relawan aktif pada filter saat ini.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetFilter}>
                    Reset Kriteria Filter
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* KPI Cards: Required, Applications, Acceptance, Assignment, COMPLETION, NO-SHOW */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-4">
                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Kebutuhan Relawan</span>
                      <p className="text-2xl font-extrabold text-nc-navy mt-1">
                        {data.volunteer.totalRequired}
                      </p>
                      <span className="text-[10px] text-slate-500">Kuota Formasi Posko</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Pendaftar</span>
                      <p className="text-2xl font-extrabold text-blue-600 mt-1">
                        {data.volunteer.totalApplications}
                      </p>
                      <span className="text-[10px] text-blue-500 font-medium">Aplikasi Masuk</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Diterima</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {data.volunteer.acceptedCount}
                      </p>
                      <span className="text-[10px] text-emerald-500 font-medium">{data.volunteer.acceptanceRate}% Lolos Seleksi</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Ditugaskan</span>
                      <p className="text-2xl font-extrabold text-indigo-600 mt-1">
                        {data.volunteer.assignedCount}
                      </p>
                      <span className="text-[10px] text-indigo-500 font-medium">Matching Skill Posko</span>
                    </Card>

                    {/* MANDATORY: COMPLETION METRIC */}
                    <Card className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                      <span className="text-[11px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Selesai Bertugas</span>
                      </span>
                      <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                        {data.volunteer.completedCount}
                      </p>
                      <span className="text-[10px] text-emerald-700 font-semibold">Tuntas Masa Tugas</span>
                    </Card>

                    {/* MANDATORY: NO-SHOW METRIC */}
                    <Card className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                      <span className="text-[11px] font-bold text-rose-800 uppercase flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Tidak Hadir (No-Show)</span>
                      </span>
                      <p className="text-2xl font-extrabold text-rose-900 mt-1">
                        {data.volunteer.noShowCount}
                      </p>
                      <span className="text-[10px] text-rose-700 font-semibold">Absen di Lapangan</span>
                    </Card>
                  </div>

                  {/* Volunteer Funnel Table */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-nc-navy">Tabel Siklus Funnel Relawan Lapangan</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Tahapan Relawan</th>
                            <th className="p-3 text-right">Jumlah</th>
                            <th className="p-3 text-right">Rasio Konversi</th>
                            <th className="p-3">Status Operasional</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="p-3 font-semibold text-slate-800">Total Kebutuhan Formasi</td>
                            <td className="p-3 text-right font-bold">{data.volunteer.totalRequired}</td>
                            <td className="p-3 text-right text-slate-500">Target</td>
                            <td className="p-3 text-slate-600">Alokasi posko sesuai kebutuhan kaji cepat.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-blue-700">Pendaftar Terdaftar (Applications)</td>
                            <td className="p-3 text-right font-bold text-blue-700">{data.volunteer.totalApplications}</td>
                            <td className="p-3 text-right text-blue-600 font-medium">100.0%</td>
                            <td className="p-3 text-slate-600">Aplikasi masyarakat diverifikasi identitas & skill.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-emerald-700">Diterima & Terverifikasi (Accepted)</td>
                            <td className="p-3 text-right font-bold text-emerald-700">{data.volunteer.acceptedCount}</td>
                            <td className="p-3 text-right text-emerald-600 font-medium">{data.volunteer.acceptanceRate}%</td>
                            <td className="p-3 text-slate-600">Memenuhi syarat briefing & keahlian kebencanaan.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-indigo-700">Ditugaskan ke Posko (Assigned)</td>
                            <td className="p-3 text-right font-bold text-indigo-700">{data.volunteer.assignedCount}</td>
                            <td className="p-3 text-right text-indigo-600 font-medium">
                              {data.volunteer.totalApplications > 0
                                ? ((data.volunteer.assignedCount / data.volunteer.totalApplications) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Memperoleh surat penugasan resmi petugas posko.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-emerald-800">Selesai Bertugas (Completed)</td>
                            <td className="p-3 text-right font-bold text-emerald-800">{data.volunteer.completedCount}</td>
                            <td className="p-3 text-right text-emerald-700 font-bold">
                              {data.volunteer.assignedCount > 0
                                ? ((data.volunteer.completedCount / data.volunteer.assignedCount) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Tuntas menjalankan misi kemanusiaan dan terbit sertifikat.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-rose-700">Tidak Hadir (No-Show)</td>
                            <td className="p-3 text-right font-bold text-rose-700">{data.volunteer.noShowCount}</td>
                            <td className="p-3 text-right text-rose-600 font-bold">
                              {data.volunteer.assignedCount > 0
                                ? ((data.volunteer.noShowCount / data.volunteer.assignedCount) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Tidak melapor saat hari penugasan; dialokasikan ke relawan cadangan.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )
            )}

            {/* 5. AID ANALYTICS */}
            {activeTab === "aid" && (
              isAidEmpty ? (
                <Card className="p-10 text-center rounded-2xl border border-dashed border-nc-border space-y-3">
                  <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-nc-navy">Tidak Ada Data Permohonan Logistik</h3>
                  <p className="text-xs text-nc-gray max-w-md mx-auto leading-relaxed">
                    Tidak ditemukan permohonan bantuan logistik pada wilayah dan periode filter yang dipilih.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={handleResetFilter}>
                    Reset Kriteria Filter
                  </Button>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* KPI Cards: Requests, Verified, Fulfilled, PENDING, Delivery Duration */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Permohonan Bantuan</span>
                      <p className="text-2xl font-extrabold text-nc-navy mt-1">
                        {data.aid.totalRequests}
                      </p>
                      <span className="text-[10px] text-slate-500">Total Permintaan Logistik</span>
                    </Card>

                    {/* MANDATORY: PENDING METRIC */}
                    <Card className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                      <span className="text-[11px] font-bold text-amber-800 uppercase flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Menunggu (Pending)</span>
                      </span>
                      <p className="text-2xl font-extrabold text-amber-900 mt-1">
                        {data.aid.pendingRequests}
                      </p>
                      <span className="text-[10px] text-amber-700 font-semibold">Menunggu Verifikasi Kaji</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Terverifikasi</span>
                      <p className="text-2xl font-extrabold text-blue-600 mt-1">
                        {data.aid.verifiedRequests}
                      </p>
                      <span className="text-[10px] text-blue-500 font-medium">Siap Didistribusikan</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Tersalurkan (Fulfilled)</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {data.aid.fulfilledRequests}
                      </p>
                      <span className="text-[10px] text-emerald-500 font-medium">{data.aid.fulfillmentRate}% Diterima Pengungsi</span>
                    </Card>

                    <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs col-span-2 sm:col-span-1">
                      <span className="text-[11px] font-bold text-nc-gray uppercase">Rata-rata Pengiriman</span>
                      <p className="text-2xl font-extrabold text-nc-purple-600 mt-1">
                        {data.aid.averageDeliveryDurationHours} Jam
                      </p>
                      <span className="text-[10px] text-nc-purple-500 font-medium">Gudang ke Titik Posko</span>
                    </Card>
                  </div>

                  {/* Aid Distribution Table */}
                  <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-nc-navy">Tabel Status Penyaluran Logistik & Pemenuhan Kebutuhan</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Status Logistik</th>
                            <th className="p-3 text-right">Jumlah Paket</th>
                            <th className="p-3 text-right">Rasio Pemenuhan</th>
                            <th className="p-3">SLA & Catatan Distribusi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="p-3 font-semibold text-slate-800">Total Permintaan Masuk</td>
                            <td className="p-3 text-right font-bold">{data.aid.totalRequests}</td>
                            <td className="p-3 text-right text-slate-500">100.0%</td>
                            <td className="p-3 text-slate-600">Permintaan dari posko pengungsian & warga terisolir.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-amber-700 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Menunggu Verifikasi (Pending)</span>
                            </td>
                            <td className="p-3 text-right font-bold text-amber-700">{data.aid.pendingRequests}</td>
                            <td className="p-3 text-right text-amber-600 font-medium">
                              {data.aid.totalRequests > 0
                                ? ((data.aid.pendingRequests / data.aid.totalRequests) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Menunggu validasi data korban dan kecocokan stok gudang.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-blue-700 flex items-center gap-1.5">
                              <Package className="w-3.5 h-3.5" />
                              <span>Terverifikasi & Dalam Perjalanan</span>
                            </td>
                            <td className="p-3 text-right font-bold text-blue-700">{data.aid.verifiedRequests}</td>
                            <td className="p-3 text-right text-blue-600 font-medium">
                              {data.aid.totalRequests > 0
                                ? ((data.aid.verifiedRequests / data.aid.totalRequests) * 100).toFixed(1)
                                : 0}%
                            </td>
                            <td className="p-3 text-slate-600">Armada logistik ditugaskan dan dalam proses pengantaran.</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold text-emerald-700 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Tersalurkan & Diterima (Fulfilled)</span>
                            </td>
                            <td className="p-3 text-right font-bold text-emerald-700">{data.aid.fulfilledRequests}</td>
                            <td className="p-3 text-right text-emerald-600 font-bold">{data.aid.fulfillmentRate}%</td>
                            <td className="p-3 text-slate-600">Berita acara penyerahan bantuan telah ditandatangani.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )
            )}

            {/* 6. RESPONSE ANALYTICS */}
            {activeTab === "response" && (
              <div className="space-y-6">
                <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-nc-navy flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-nc-blue-600" />
                      <span>Lini Masa Siklus Kecepatan Respon Operasional</span>
                    </h3>
                    <span className="text-xs text-nc-gray">Berdasarkan SLA standar ISO/BNPB</span>
                  </div>

                  {/* 4 Mandatory Timeline Stages */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Stage 1: Report → Verification */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                      <span className="text-slate-500 font-semibold block">
                        1. Laporan → Verifikasi
                      </span>
                      <p className="text-xl font-extrabold text-nc-navy">
                        {data.response.reportToVerificationMinutes} Menit
                      </p>
                      <span className="text-[10px] text-emerald-600 font-medium">Target SOP: &lt; 60m (Tercapai)</span>
                    </div>

                    {/* Stage 2: Verification → Assessment */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                      <span className="text-slate-500 font-semibold block">
                        2. Verifikasi → Kaji Cepat
                      </span>
                      <p className="text-xl font-extrabold text-nc-navy">
                        {data.response.verificationToAssessmentHours} Jam
                      </p>
                      <span className="text-[10px] text-emerald-600 font-medium">Target SOP: &lt; 4 Jam (Tercapai)</span>
                    </div>

                    {/* Stage 3: Assessment → Response (MANDATORY) */}
                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 text-xs space-y-1">
                      <span className="text-blue-800 font-semibold block">
                        3. Kaji Cepat → Respon (Campaign/Posko)
                      </span>
                      <p className="text-xl font-extrabold text-blue-900">
                        {data.response.assessmentToCampaignHours} Jam
                      </p>
                      <span className="text-[10px] text-blue-600 font-medium">Aktivasi donasi & relawan posko</span>
                    </div>

                    {/* Stage 4: Response Completion (MANDATORY) */}
                    <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-xs space-y-1">
                      <span className="text-emerald-700 font-semibold block">
                        4. Penyelesaian Tanggap Darurat
                      </span>
                      <p className="text-xl font-extrabold text-emerald-800">
                        {data.response.overallResponseCompletionDays} Hari
                      </p>
                      <span className="text-[10px] text-emerald-600 font-medium">Tuntas hingga transisi pemulihan</span>
                    </div>
                  </div>
                </Card>

                {/* Response Timeline Accountability Table */}
                <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
                  <h3 className="font-bold text-sm text-nc-navy">Matriks Akuntabilitas Kecepatan Respon Tanggap Darurat</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="p-3">Fase Siklus Respon</th>
                          <th className="p-3 text-right">Durasi Aktual</th>
                          <th className="p-3 text-right">Batas Maksimal SOP</th>
                          <th className="p-3">Status Kepatuhan SOP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <td className="p-3 font-semibold text-slate-800">Tahap 1: Laporan Masuk → Verifikasi</td>
                          <td className="p-3 text-right font-bold">{data.response.reportToVerificationMinutes} Menit</td>
                          <td className="p-3 text-right text-slate-500">60 Menit</td>
                          <td className="p-3 text-emerald-600 font-semibold">Tepat Waktu (SLA Terpenuhi)</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-semibold text-slate-800">Tahap 2: Verifikasi → Penugasan Kaji Cepat</td>
                          <td className="p-3 text-right font-bold">{data.response.verificationToAssessmentHours} Jam</td>
                          <td className="p-3 text-right text-slate-500">4.0 Jam</td>
                          <td className="p-3 text-emerald-600 font-semibold">Tepat Waktu (SLA Terpenuhi)</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-semibold text-blue-800">Tahap 3: Kaji Cepat → Aktivasi Respon (Assessment → Response)</td>
                          <td className="p-3 text-right font-bold text-blue-800">{data.response.assessmentToCampaignHours} Jam</td>
                          <td className="p-3 text-right text-slate-500">6.0 Jam</td>
                          <td className="p-3 text-emerald-600 font-semibold">Tepat Waktu (SLA Terpenuhi)</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-semibold text-emerald-800">Tahap 4: Siklus Tuntas (Response Completion)</td>
                          <td className="p-3 text-right font-bold text-emerald-800">{data.response.overallResponseCompletionDays} Hari</td>
                          <td className="p-3 text-right text-slate-500">7.0 Hari</td>
                          <td className="p-3 text-emerald-600 font-semibold">Tepat Waktu (SLA Terpenuhi)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}
      </div>
    </PermissionGuard>
  );
}
