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
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { AlertTriangle, Eye, ClipboardCheck } from "lucide-react";

export default function OfficerIncidentsPage() {
  const { allIncidents, isLoading } = useIncidents();
  const [activeTab, setActiveTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filteredIncidents = allIncidents.filter((inc) => {
    if (activeTab === "ACTIVE" && inc.status === "CLOSED") return false;
    if (activeTab === "NEEDS_ASM" && inc.assessmentStatus === "COMPLETED") return false;
    if (activeTab === "CLOSED" && inc.status !== "CLOSED") return false;

    if (typeFilter !== "ALL" && inc.disasterType !== typeFilter) return false;

    const query = search.toLowerCase();
    return (
      inc.id.toLowerCase().includes(query) ||
      inc.title.toLowerCase().includes(query) ||
      inc.address.toLowerCase().includes(query)
    );
  });

  const tabs = [
    { id: "ALL", label: "Semua Kasus", count: allIncidents.length },
    { id: "ACTIVE", label: "Kasus Aktif", count: allIncidents.filter((i) => i.status !== "CLOSED").length },
    {
      id: "NEEDS_ASM",
      label: "Perlu Asesmen",
      count: allIncidents.filter((i) => i.assessmentStatus !== "COMPLETED").length,
    },
    { id: "CLOSED", label: "Selesai / Ditutup", count: allIncidents.filter((i) => i.status === "CLOSED").length },
  ];

  return (
    <DashboardShell
      breadcrumbs={[{ label: "Incidents", href: "/officer/incidents" }, { label: "Kasus Bencana Resmi" }]}
    >
      <div className="space-y-5 text-left">
        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-nc-navy">
            Manajemen Kasus Bencana Resmi (Incidents)
          </h1>
          <p className="text-xs sm:text-sm text-nc-gray">
            Daftar resmi bencana yang telah diverifikasi dan menjadi pusat koordinasi asesmen serta respons darurat.
          </p>
        </div>

        {/* Unified Pill Tabs & Search Filter Bar */}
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
                placeholder="Cari ID kasus, judul insiden, atau lokasi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch("")}
              />
            </div>

            <div className="w-full sm:w-52 shrink-0">
              <Select
                options={[
                  { value: "ALL", label: "Semua Jenis Bencana" },
                  { value: "Banjir", label: "Banjir" },
                  { value: "Gempa Bumi", label: "Gempa Bumi" },
                  { value: "Tanah Longsor", label: "Tanah Longsor" },
                ]}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Incidents Table — engineered so right action column never clips */}
        <Card className="overflow-hidden rounded-[20px] border border-slate-200/85 bg-white p-0 shadow-[0_2px_14px_rgba(23,37,84,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500">
                <tr>
                  <th className="px-3.5 py-3.5 whitespace-nowrap">ID Kasus</th>
                  <th className="px-3 py-3.5">Nama Kasus Bencana</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Wilayah</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Status Insiden</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Status Asesmen</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Prioritas</th>
                  <th className="px-3.5 py-3.5 text-right whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-nc-gray">
                      Memuat daftar kasus bencana...
                    </td>
                  </tr>
                ) : filteredIncidents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-nc-gray">
                      <AlertTriangle className="mx-auto mb-2.5 h-8 w-8 text-slate-300" />
                      <p className="font-semibold text-nc-navy">Tidak ada kasus bencana ditemukan</p>
                      <p className="mt-0.5 text-nc-gray">
                        Ubah filter jenis bencana atau kata kunci pencarian.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredIncidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="px-3.5 py-3.5 whitespace-nowrap">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-bold text-nc-navy tabular-nums">
                          {inc.id}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 max-w-[220px] xl:max-w-[260px]">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-bold text-nc-navy truncate" title={inc.title}>
                              {inc.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Badge variant="purple" size="sm" className="text-[10px] shrink-0">
                              {inc.disasterType}
                            </Badge>
                            <span className="text-[11px] text-nc-gray truncate" title={inc.address}>
                              {inc.address}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap text-nc-navy font-semibold">
                        {inc.scope.name}
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <Badge
                          variant={inc.assessmentStatus === "COMPLETED" ? "green" : "warning"}
                          size="sm"
                        >
                          <ClipboardCheck className="mr-1 h-3 w-3 shrink-0" />
                          {inc.assessmentStatus}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <Badge
                          variant={
                            inc.priority === "Critical"
                              ? "critical"
                              : inc.priority === "High"
                              ? "warning"
                              : "neutral"
                          }
                          size="sm"
                        >
                          {inc.priority}
                        </Badge>
                      </td>
                      <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                        <Link href={`/officer/incidents/${inc.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2.5 text-[11.5px] font-bold border-slate-200 hover:border-nc-blue-400 hover:text-nc-blue-600"
                          >
                            <Eye className="mr-1 h-3.5 w-3.5 shrink-0" /> Buka Ruang Kerja
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
