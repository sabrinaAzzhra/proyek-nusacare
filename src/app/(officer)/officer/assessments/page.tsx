"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { ClipboardCheck, Eye, AlertCircle } from "lucide-react";

export default function OfficerAssessmentsQueuePage() {
  const { allIncidents, isLoading, error } = useIncidents();
  const [filter, setFilter] = useState("ALL");

  const filtered = allIncidents.filter((inc) => {
    if (filter === "PENDING" && inc.assessmentStatus === "COMPLETED") return false;
    if (filter === "COMPLETED" && inc.assessmentStatus !== "COMPLETED") return false;
    return true;
  });

  const tabs = [
    { id: "ALL", label: "Semua Kasus", count: allIncidents.length },
    {
      id: "PENDING",
      label: "Perlu Asesmen",
      count: allIncidents.filter((i) => i.assessmentStatus !== "COMPLETED").length,
    },
    {
      id: "COMPLETED",
      label: "Asesmen Selesai",
      count: allIncidents.filter((i) => i.assessmentStatus === "COMPLETED").length,
    },
  ];

  return (
    <DashboardShell
      breadcrumbs={[{ label: "Assessments", href: "/officer/assessments" }, { label: "Antrean Asesmen Kebutuhan" }]}
    >
      <div className="space-y-5 text-left">
        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-nc-navy">
            Asesmen Kebutuhan & Dampak Bencana
          </h1>
          <p className="text-xs sm:text-sm text-nc-gray">
            Lakukan pendataan korban, kerusakan fasilitas, dan tentukan indikator kesiapan respons bantuan resmi.
          </p>
        </div>

        {/* Unified Pill Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-[16px] border border-slate-200/80 bg-white p-1.5 shadow-[0_1px_6px_rgba(23,37,84,0.03)]">
          {tabs.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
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

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Assessments Table */}
        <Card className="overflow-hidden rounded-[20px] border border-slate-200/85 bg-white p-0 shadow-[0_2px_14px_rgba(23,37,84,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500">
                <tr>
                  <th className="px-3.5 py-3.5 whitespace-nowrap">ID Insiden</th>
                  <th className="px-3 py-3.5">Kasus Bencana</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Wilayah</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Status Asesmen</th>
                  <th className="px-3 py-3.5 whitespace-nowrap">Prioritas</th>
                  <th className="px-3.5 py-3.5 text-right whitespace-nowrap">Aksi Asesmen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-nc-gray">
                      Memuat daftar asesmen...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-nc-gray">
                      <ClipboardCheck className="mx-auto mb-2.5 h-8 w-8 text-slate-300" />
                      <p className="font-semibold text-nc-navy">Antrean asesmen kosong</p>
                      <p className="mt-0.5 text-nc-gray">
                        Tidak ada kasus dalam antrean asesmen ini.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="px-3.5 py-3.5 whitespace-nowrap">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-bold text-nc-navy tabular-nums">
                          {inc.id}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 max-w-[260px] xl:max-w-[340px]">
                        <p className="font-bold text-nc-navy truncate" title={inc.title}>
                          {inc.title}
                        </p>
                        <p className="text-[11px] text-nc-gray truncate" title={inc.address}>
                          {inc.address}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap font-semibold text-nc-navy">
                        {inc.scope.name}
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
                        <Link href={`/officer/assessments/${inc.id}`}>
                          <Button
                            size="sm"
                            className="h-8 px-3 bg-nc-pink-500 text-white hover:bg-nc-pink-600 text-xs font-bold shadow-xs"
                          >
                            <Eye className="mr-1.5 h-3.5 w-3.5 shrink-0" /> Buka Asesmen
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
