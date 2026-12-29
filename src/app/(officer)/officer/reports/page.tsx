"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useReports } from "@/features/reports/hooks/useReports";
import { FileText, Eye, Copy, GitFork } from "lucide-react";

export default function OfficerReportsPage() {
  const { allReports, isLoading } = useReports();
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filteredReports = allReports.filter((r) => {
    // Tab filter
    if (activeTab === "PENDING" && r.status !== "UNDER_VERIFICATION" && r.status !== "SCREENING") {
      return false;
    }
    if (activeTab === "NEEDS_INFO" && r.status !== "NEEDS_MORE_INFORMATION") {
      return false;
    }
    if (activeTab === "VERIFIED" && r.status !== "VERIFIED") {
      return false;
    }
    if (activeTab === "REJECTED" && r.status !== "REJECTED") {
      return false;
    }

    // Type filter
    if (typeFilter !== "ALL" && r.disasterType !== typeFilter) {
      return false;
    }

    // Search query
    const query = search.toLowerCase();
    const matchSearch =
      r.id.toLowerCase().includes(query) ||
      r.address.toLowerCase().includes(query) ||
      r.reporter.name.toLowerCase().includes(query);

    return matchSearch;
  });

  const tabs = [
    { id: "ALL", label: "Semua Laporan", count: allReports.length },
    {
      id: "PENDING",
      label: "Perlu Ditinjau",
      count: allReports.filter((r) => r.status === "UNDER_VERIFICATION" || r.status === "SCREENING").length,
    },
    {
      id: "NEEDS_INFO",
      label: "Perlu Bukti Tambahan",
      count: allReports.filter((r) => r.status === "NEEDS_MORE_INFORMATION").length,
    },
    {
      id: "VERIFIED",
      label: "Terverifikasi",
      count: allReports.filter((r) => r.status === "VERIFIED").length,
    },
    {
      id: "REJECTED",
      label: "Ditolak",
      count: allReports.filter((r) => r.status === "REJECTED").length,
    },
  ];

  return (
    <DashboardShell
      breadcrumbs={[{ label: "Reports", href: "/officer/reports" }, { label: "Antrean Laporan Bencana" }]}
    >
      <div className="space-y-5 text-left">
        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-nc-navy">
            Verifikasi Laporan Bencana Warga
          </h1>
          <p className="text-xs sm:text-sm text-nc-gray">
            Tinjau hasil screening otomatis, analisis potensi duplikat, dan tetapkan status verifikasi laporan resmi.
          </p>
        </div>

        {/* Unified Toolbar: Pill Tabs + Search & Filter */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5 rounded-[16px] border border-slate-200/80 bg-white p-1.5 shadow-[0_1px_6px_rgba(23,37,84,0.03)]">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-nc-gradient text-white shadow-[0_4px_12px_rgba(232,62,140,0.2)]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-nc-navy"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <SearchInput
                placeholder="Cari ID laporan, lokasi jalan/desa, atau nama pelapor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch("")}
              />
            </div>

            <div className="w-full sm:w-52 shrink-0">
              <Select
                options={[
                  { value: "ALL", label: "Semua Bencana" },
                  { value: "Banjir", label: "Banjir" },
                  { value: "Gempa Bumi", label: "Gempa Bumi" },
                  { value: "Tanah Longsor", label: "Tanah Longsor" },
                  { value: "Kebakaran Hutan", label: "Kebakaran Hutan" },
                ]}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <Card className="overflow-hidden rounded-[20px] border border-slate-200/85 bg-white p-0 shadow-[0_2px_14px_rgba(23,37,84,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500">
                <tr>
                  <th className="px-3.5 py-3.5 whitespace-nowrap">ID Laporan</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Jenis Bencana</th>
                  <th className="px-3 py-3.5">Lokasi / Wilayah</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Waktu Lapor</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Status</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Matching Signal</th>
                  <th className="px-3.5 py-3.5 text-right whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-nc-gray">
                      Memuat data laporan...
                    </td>
                  </tr>
                ) : filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-nc-gray">
                      <FileText className="mx-auto mb-2.5 h-8 w-8 text-slate-300" />
                      <p className="font-semibold text-nc-navy">Tidak ada laporan yang sesuai</p>
                      <p className="mt-0.5 text-nc-gray">
                        Ubah kata kunci pencarian atau pilih tab status lainnya.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((r) => {
                    const hasDup = r.matching.some((m) => m.type === "POTENTIAL_DUPLICATE");
                    const hasRel = r.matching.some((m) => m.type === "RELATED_REPORT");

                    return (
                      <tr key={r.id} className="hover:bg-slate-50/75 transition-colors">
                        <td className="px-3.5 py-3.5 whitespace-nowrap">
                          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-bold text-nc-navy tabular-nums">
                            {r.id}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <Badge variant="purple" size="sm">
                            {r.disasterType}
                          </Badge>
                        </td>
                        <td className="px-3 py-3.5 max-w-[200px] xl:max-w-[260px]">
                          <p className="font-semibold text-nc-navy truncate" title={r.address}>
                            {r.address}
                          </p>
                          <span className="text-[11px] text-nc-gray block truncate">
                            {r.scope.name}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap text-slate-600 tabular-nums text-[11.5px]">
                          {new Date(r.createdAt).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          {hasDup ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800 border border-amber-200/80">
                              <Copy className="h-3 w-3 shrink-0" /> Potensi Duplikat
                            </span>
                          ) : hasRel ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-nc-blue-50 px-2.5 py-0.5 text-[10.5px] font-bold text-nc-blue-700 border border-nc-blue-200/80">
                              <GitFork className="h-3 w-3 shrink-0" /> Laporan Terkait
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-400">
                              Unik (No Match)
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                          <Link href={`/officer/reports/${r.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-xs font-bold border-slate-200 hover:border-nc-blue-400 hover:text-nc-blue-600"
                            >
                              <Eye className="mr-1.5 h-3.5 w-3.5" /> Tinjau
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
