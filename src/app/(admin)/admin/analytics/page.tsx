"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGlobalAnalytics } from "@/features/analytics/hooks/useGlobalAnalytics";
import {
  BarChart3,
  Calendar,
  Filter,
  AlertTriangle,
  FileCheck,
  Heart,
  Users,
  PackageCheck,
  Activity,
  RefreshCw,
} from "lucide-react";

export default function AdminGlobalAnalyticsPage() {
  const { filter, setFilter, data, isLoading, error, refresh } = useGlobalAnalytics();

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Global Analytics" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-nc-blue-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Global Platform Analytics
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Pengawasan metrik agregasi platform nasional: insiden, laju verifikasi, penghimpunan donasi, relawan, logistik, dan respon komando.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Time Range Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-nc-border rounded-lg px-2.5 py-1 text-xs">
              <Calendar className="h-3.5 w-3.5 text-nc-gray" />
              <select
                value={filter.timeRange}
                onChange={(e) => setFilter({ timeRange: e.target.value as "7d" | "30d" | "90d" | "all" })}
                className="bg-transparent text-nc-navy font-bold focus:outline-hidden"
              >
                <option value="7d">7 Hari Terakhir</option>
                <option value="30d">30 Hari Terakhir</option>
                <option value="90d">90 Hari Terakhir</option>
                <option value="all">Sepanjang Waktu</option>
              </select>
            </div>

            {/* Regional Scope Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-nc-border rounded-lg px-2.5 py-1 text-xs">
              <Filter className="h-3.5 w-3.5 text-nc-gray" />
              <select
                value={filter.region}
                onChange={(e) => setFilter({ region: e.target.value })}
                className="bg-transparent text-nc-navy font-bold focus:outline-hidden"
              >
                <option value="all">Seluruh Indonesia (Nasional)</option>
                <option value="Jawa Barat">Jawa Barat</option>
                <option value="DKI Jakarta">DKI Jakarta</option>
                <option value="Jawa Tengah">Jawa Tengah</option>
                <option value="Sumatera Barat">Sumatera Barat</option>
              </select>
            </div>

            <Button size="sm" variant="outline" onClick={refresh} className="text-xs p-2">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center justify-between">
            <p>Terjadi kendala saat memuat analitik platform: {error}</p>
            <Button size="sm" variant="outline" onClick={refresh} className="text-xs">
              Coba Lagi
            </Button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && !data ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        ) : !data ? (
          <Card>
            <CardContent className="py-16 text-center text-xs text-nc-gray">
              Data analitik belum tersedia untuk filter yang dipilih.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Incident Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-nc-blue-500" /> Metrik Insiden Nasional
                </CardTitle>
                <Badge variant="blue" size="sm">
                  {data.incidentMetrics.totalIncidents} Insiden
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Respon Aktif</span>
                    <p className="text-lg font-extrabold text-nc-navy">{data.incidentMetrics.activeIncidents}</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Ditutup / Selesai</span>
                    <p className="text-lg font-extrabold text-green-600">{data.incidentMetrics.closedIncidents}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-nc-navy block mb-1">Sebaran Tipe Bencana:</span>
                  <div className="space-y-1">
                    {data.incidentMetrics.byDisasterType.map((dt) => (
                      <div key={dt.type} className="flex items-center justify-between text-[11px]">
                        <span className="text-nc-gray">{dt.type}</span>
                        <span className="font-bold text-nc-navy">{dt.count} kasus</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 2. Verification Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <FileCheck className="h-4 w-4 text-nc-pink-500" /> Kinerja Skrining & Verifikasi
                </CardTitle>
                <Badge variant="pink" size="sm">
                  {data.verificationMetrics.totalReports} Laporan
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Diverifikasi Valid</span>
                    <p className="text-lg font-extrabold text-green-600">{data.verificationMetrics.verifiedReports}</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Ditolak / Hoaks</span>
                    <p className="text-lg font-extrabold text-red-600">{data.verificationMetrics.rejectedReports}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-nc-gray">Rata-rata Waktu Verifikasi:</span>
                    <strong className="text-nc-navy">{data.verificationMetrics.avgTurnaroundHours} Jam</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-nc-gray">Laporan Duplikat Terdeteksi:</span>
                    <strong className="text-nc-navy">{data.verificationMetrics.duplicateReports} Laporan</strong>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 3. Donation Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-nc-pink-500" /> Penghimpunan Dana Donasi
                </CardTitle>
                <Badge variant="green" size="sm">
                  {data.donationMetrics.activeCampaigns} Aktif
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-3 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-lg space-y-1">
                  <span className="text-[10px] text-nc-gray uppercase font-bold">Total Donasi Terkumpul</span>
                  <p className="text-lg font-extrabold text-green-600">
                    Rp {data.donationMetrics.totalCollected.toLocaleString("id-ID")}
                  </p>
                  <p className="text-[10px] text-nc-gray">
                    Dari target total Rp {data.donationMetrics.totalTarget.toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex justify-between text-xs pt-1 border-t border-nc-border">
                  <span className="text-nc-gray">Tersalurkan ke Posko:</span>
                  <strong className="text-nc-navy font-mono">
                    Rp {data.donationMetrics.totalUsed.toLocaleString("id-ID")}
                  </strong>
                </div>
              </CardContent>
            </Card>

            {/* 4. Volunteer Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-nc-purple-500" /> Mobilisasi Relawan Warga
                </CardTitle>
                <Badge variant="purple" size="sm">
                  {data.volunteerMetrics.totalApplied} Pendaftar
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Diterima / Lolos</span>
                    <p className="text-lg font-extrabold text-nc-navy">{data.volunteerMetrics.totalAccepted}</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Telah Bertugas</span>
                    <p className="text-lg font-extrabold text-green-600">{data.volunteerMetrics.totalCompleted}</p>
                  </div>
                </div>

                <div className="flex justify-between text-xs pt-1">
                  <span className="text-nc-gray">Rasio Ketidakhadiran (No-Show):</span>
                  <strong className="text-nc-navy">{data.volunteerMetrics.noShowRatePercent}%</strong>
                </div>
              </CardContent>
            </Card>

            {/* 5. Aid Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <PackageCheck className="h-4 w-4 text-nc-blue-500" /> Logistik & Penyaluran Bantuan
                </CardTitle>
                <Badge variant="blue" size="sm">
                  {data.aidMetrics.totalRequests} Permintaan
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Tersalurkan</span>
                    <p className="text-lg font-extrabold text-green-600">{data.aidMetrics.fulfilledRequests}</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg">
                    <span className="text-[10px] text-nc-gray uppercase font-bold">Menunggu Armada</span>
                    <p className="text-lg font-extrabold text-nc-navy">{data.aidMetrics.pendingRequests}</p>
                  </div>
                </div>

                <div className="flex justify-between text-xs pt-1">
                  <span className="text-nc-gray">Rata-rata Waktu Pengiriman:</span>
                  <strong className="text-nc-navy">{data.aidMetrics.avgDeliveryDays} Hari</strong>
                </div>
              </CardContent>
            </Card>

            {/* 6. Response Metrics */}
            <Card className="border border-nc-border shadow-xs">
              <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-green-600" /> Efisiensi Laju Tanggap Darurat
                </CardTitle>
                <Badge variant="green" size="sm">
                  {data.responseMetrics.completionRatePercent}% Selesai
                </Badge>
              </CardHeader>
              <CardContent className="pt-3.5 space-y-2 text-xs">
                <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-nc-gray">Laporan → Verifikasi:</span>
                    <strong className="text-nc-navy">{data.responseMetrics.avgReportToVerificationMinutes} Menit</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-nc-gray">Verifikasi → Asesmen:</span>
                    <strong className="text-nc-navy">{data.responseMetrics.avgVerificationToAssessmentHours} Jam</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-nc-gray">Asesmen → Respon Lapangan:</span>
                    <strong className="text-nc-navy">{data.responseMetrics.avgAssessmentToResponseHours} Jam</strong>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
