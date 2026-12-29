"use client";

import React from "react";
import { ScreeningResult, ReportMatch } from "@/types/reports";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, AlertTriangle, ShieldCheck, MapPin, Copy, GitFork, Cpu } from "lucide-react";

interface ScreeningCardProps {
  screening: ScreeningResult;
  matching: ReportMatch[];
}

export function ScreeningCard({ screening, matching }: ScreeningCardProps) {
  const { addressValidation, evidenceCompleteness, confidenceScore, signalNotes } = screening;

  return (
    <Card className="rounded-[20px] border border-slate-200/85 bg-white p-5 sm:p-6 shadow-[0_2px_14px_rgba(23,37,84,0.04)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-nc-purple-50 text-nc-purple-600">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-nc-navy">Hasil Screening Otomatis Sistem</h3>
            <p className="text-[11px] text-nc-gray">Validasi spasial alamat & kelengkapan bukti awal</p>
          </div>
        </div>
        {confidenceScore !== undefined && (
          <Badge variant="purple" size="sm" className="font-bold">
            Signal: {confidenceScore}% Confidence
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {/* Address Validation */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-nc-navy">
            <MapPin className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" aria-hidden="true" />
            <span>Validasi Alamat</span>
          </div>
          <p className="text-slate-600">
            {addressValidation.isRecognized
              ? "Alamat teridentifikasi secara spasial."
              : "Alamat memerlukan peninjauan manual petugas."}
          </p>
          {addressValidation.standardizedAddress && (
            <p className="pt-0.5 text-[11px] font-semibold text-nc-navy">
              Standard: <span className="font-medium text-slate-700">{addressValidation.standardizedAddress}</span>
            </p>
          )}
        </div>

        {/* Evidence Completeness */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-nc-navy">
            <ShieldCheck className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" aria-hidden="true" />
            <span>Kelengkapan Bukti Visual</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={evidenceCompleteness === "COMPLETE" ? "green" : "warning"}
              size="sm"
            >
              {evidenceCompleteness === "COMPLETE" ? "Lengkap" : "Perlu Verifikasi Lanjutan"}
            </Badge>
          </div>
        </div>
      </div>

      {signalNotes && signalNotes.length > 0 && (
        <div className="space-y-1 rounded-2xl border border-purple-200/70 bg-purple-50/40 p-3.5 text-xs text-nc-purple-900">
          <p className="font-bold">Catatan Smart Signal:</p>
          <ul className="list-inside list-disc text-[11px] text-slate-700 space-y-0.5">
            {signalNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Report Matching Analysis */}
      <div className="space-y-2 border-t border-slate-100 pt-3.5">
        <h4 className="text-xs font-bold text-nc-navy">
          Hasil Pencocokan Laporan (Matching Engine):
        </h4>

        {matching.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-nc-blue-500 shrink-0" aria-hidden="true" />
            <span>Tidak ditemukan laporan duplikat atau laporan terkait lainnya (Laporan Unik).</span>
          </div>
        ) : (
          <div className="space-y-2">
            {matching.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs shadow-[0_1px_4px_rgba(23,37,84,0.03)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-nc-navy">
                    {m.type === "POTENTIAL_DUPLICATE" ? (
                      <>
                        <Copy className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span className="text-amber-700">Potensi Duplikat: {m.targetTitle}</span>
                      </>
                    ) : (
                      <>
                        <GitFork className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
                        <span className="text-nc-blue-700">Laporan Terkait: {m.targetTitle}</span>
                      </>
                    )}
                  </div>
                  <Badge variant={m.type === "POTENTIAL_DUPLICATE" ? "warning" : "blue"} size="sm">
                    {m.similarityScore}% Mirip
                  </Badge>
                </div>
                <p className="mt-1 text-slate-600">{m.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-slate-50/80 px-3 py-2 text-[11px] text-slate-500 border border-slate-100">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-nc-blue-500 mt-0.5" aria-hidden="true" />
        <span>
          Catatan: Smart Signal hanya sebagai alat bantu operasional. Keputusan verifikasi akhir sepenuhnya berada pada petugas resmi yang berwenang.
        </span>
      </div>
    </Card>
  );
}
