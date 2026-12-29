"use client";

import React from "react";
import { useSmartReportMatches } from "../hooks/useSmartEngine";
import { Card } from "@/components/ui/Card";
import { Sparkles, Copy, AlertTriangle, Link2, Info, Camera } from "lucide-react";

interface SmartReportMatchingWidgetProps {
  reportId: string;
}

export function SmartReportMatchingWidget({ reportId }: SmartReportMatchingWidgetProps) {
  const { matches, isLoading, error } = useSmartReportMatches(reportId);

  if (isLoading) {
    return (
      <Card className="p-5 bg-white border border-slate-200/80 rounded-[20px] text-xs text-nc-gray animate-pulse">
        Memeriksa potensi duplikasi dan relasi laporan lain...
      </Card>
    );
  }

  if (error) {
    return null;
  }

  return (
    <Card className="rounded-[20px] border border-purple-200/80 bg-white p-5 shadow-[0_2px_14px_rgba(168,85,247,0.05)] space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-100/80 text-nc-purple-700">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-extrabold text-sm text-nc-navy">Smart Report Matching</h4>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-nc-purple-700 border border-purple-200/80">
                Assistive Signal
              </span>
            </div>
            <p className="text-[11px] text-nc-gray mt-0.5">
              Korelasi sinyal kemiripan lokasi, bukti foto, dan jenis bencana
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-nc-navy tabular-nums">
          {matches.length} Terdeteksi
        </span>
      </div>

      {/* Human in the loop note */}
      <div className="p-3 bg-slate-50/90 border border-slate-200/80 rounded-2xl text-[11px] text-slate-600 flex items-start gap-2 leading-relaxed">
        <Info className="w-4 h-4 text-nc-blue-500 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong className="text-nc-navy">Pedoman Verifikasi:</strong> Potensi duplikat atau korelasi bukti yang terdeteksi tidak otomatis menghapus atau memverifikasi laporan. Petugas verifikasi memegang wewenang penuh untuk menentukan validitas dan integrasi data.
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="py-6 text-center text-xs text-nc-gray bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
          Tidak ditemukan potensi duplikat, bukti terkait, atau laporan serupa di sekitar lokasi ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {matches.map((match) => {
            const isDuplicate = match.matchType === "POTENTIAL_DUPLICATE";
            const isRelatedIncident = match.matchType === "RELATED_INCIDENT";
            const isEvidenceCorrelation = match.matchType === "EVIDENCE_CORRELATION";

            return (
              <div
                key={match.id}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 transition-all ${
                  isRelatedIncident
                    ? "md:col-span-2 bg-gradient-to-r from-nc-blue-50/70 to-white border-nc-blue-200 shadow-[0_2px_10px_rgba(59,130,246,0.06)]"
                    : isDuplicate
                    ? "bg-amber-50/55 border-amber-200/90"
                    : isEvidenceCorrelation
                    ? "bg-purple-50/45 border-purple-200/80"
                    : "bg-slate-50/70 border-slate-200/80"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isDuplicate ? (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      ) : isRelatedIncident ? (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-nc-blue-500 text-white">
                          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      ) : isEvidenceCorrelation ? (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-nc-purple-700">
                          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <span
                        className={`text-xs font-extrabold truncate ${
                          isDuplicate
                            ? "text-amber-900"
                            : isRelatedIncident
                            ? "text-nc-navy"
                            : isEvidenceCorrelation
                            ? "text-nc-purple-900"
                            : "text-slate-800"
                        }`}
                      >
                        {isDuplicate
                          ? "Potensi Duplikat"
                          : isRelatedIncident
                          ? "Terkait Insiden Aktif"
                          : isEvidenceCorrelation
                          ? "Korelasi Bukti"
                          : "Laporan Terkait"}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border tabular-nums ${
                        isRelatedIncident
                          ? "bg-nc-blue-500 text-white border-nc-blue-500"
                          : isEvidenceCorrelation
                          ? "bg-white text-nc-purple-700 border-purple-200"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {match.similarityScore}% Kemiripan
                    </span>
                  </div>

                  <p className="text-xs font-bold text-nc-navy leading-snug">
                    {match.targetTitle}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {match.explanation}
                  </p>
                </div>

                {/* Factors Chips */}
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {match.sharedFactors.map((f, i) => (
                    <span
                      key={i}
                      className={`text-[10px] px-2 py-0.5 rounded-md border font-semibold ${
                        isRelatedIncident
                          ? "bg-white border-nc-blue-200 text-nc-blue-700"
                          : "bg-white/90 border-slate-200/90 text-slate-600"
                      }`}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
