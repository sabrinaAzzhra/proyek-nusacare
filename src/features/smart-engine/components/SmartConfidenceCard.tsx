"use client";

import React from "react";
import { useSmartConfidence } from "../hooks/useSmartEngine";
import { Card } from "@/components/ui/Card";
import { Sparkles, CheckCircle2, AlertCircle, ShieldAlert } from "lucide-react";

interface SmartConfidenceCardProps {
  reportId: string;
}

export function SmartConfidenceCard({ reportId }: SmartConfidenceCardProps) {
  const { assessment, isLoading, error } = useSmartConfidence(reportId);

  if (isLoading) {
    return (
      <Card className="p-5 bg-white border border-slate-200/80 rounded-[20px] text-xs text-nc-gray animate-pulse">
        Menghitung sinyal keyakinan laporan...
      </Card>
    );
  }

  if (error || !assessment) {
    return null;
  }

  const getConfidenceLevelMeta = (level: string) => {
    switch (level) {
      case "HIGH":
        return {
          label: "Sinyal Keyakinan Tinggi",
          badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
          barColor: "bg-emerald-500",
          scoreColor: "text-emerald-700",
        };
      case "MEDIUM":
        return {
          label: "Sinyal Keyakinan Sedang",
          badgeClass: "bg-nc-blue-50 text-nc-blue-700 border-nc-blue-200",
          barColor: "bg-nc-blue-500",
          scoreColor: "text-nc-blue-700",
        };
      default:
        return {
          label: "Perlu Verifikasi Tambahan",
          badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
          barColor: "bg-amber-500",
          scoreColor: "text-amber-700",
        };
    }
  };

  const meta = getConfidenceLevelMeta(assessment.confidenceLevel);

  return (
    <Card className="rounded-[20px] border border-purple-200/80 bg-white p-5 shadow-[0_2px_14px_rgba(168,85,247,0.05)] space-y-3.5">
      {/* Compact Header */}
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-100/80 text-nc-purple-700">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="font-extrabold text-sm text-nc-navy">Confidence Assistance</h4>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-nc-purple-700 border border-purple-200/80">
                  AI Evaluator
                </span>
              </div>
              <p className="text-[11px] text-nc-gray leading-snug mt-0.5">
                Kelengkapan bukti & indikator autentisitas
              </p>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      {/* Compact Score Meter */}
      <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3 space-y-1.5">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-bold text-slate-600">Skor Analisis Sinyal</span>
          <span className={`text-base font-extrabold tabular-nums ${meta.scoreColor}`}>
            {assessment.confidenceScore} <span className="text-xs font-semibold text-slate-400">/ 100</span>
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200/70 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
            style={{ width: `${assessment.confidenceScore}%` }}
          />
        </div>
      </div>

      {/* Concise Explanation */}
      <p className="text-xs text-slate-600 leading-relaxed">
        {assessment.explanation}
      </p>

      {/* Supporting Evidence Checklist */}
      {assessment.supportingEvidence.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-[0.06em] block">
            Bukti Pendukung Terverifikasi
          </span>
          <div className="space-y-1.5">
            {assessment.supportingEvidence.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-emerald-50/50 border border-emerald-100 px-2.5 py-2 text-xs text-slate-700"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-snug">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risk factors if any */}
      {assessment.riskFactors.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <span className="text-[10.5px] font-extrabold text-amber-700 uppercase tracking-[0.06em] block">
            Hal yang Perlu Dikonfirmasi
          </span>
          <div className="space-y-1.5">
            {assessment.riskFactors.map((risk, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-amber-50/60 border border-amber-100 px-2.5 py-2 text-xs text-amber-900"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-snug">{risk}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strict Human Review Invariant */}
      <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
        <ShieldAlert className="w-3.5 h-3.5 text-nc-purple-600 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Sinyal keyakinan bersifat <strong>asistif</strong>. Keputusan memverifikasi, menolak, atau memohon bukti lanjutan merupakan hak prerogatif petugas penelaah.
        </span>
      </div>
    </Card>
  );
}
