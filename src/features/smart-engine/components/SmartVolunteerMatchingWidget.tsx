"use client";

import React from "react";
import { useSmartVolunteerMatching } from "../hooks/useSmartEngine";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Sparkles, Check, X, Info } from "lucide-react";

interface SmartVolunteerMatchingWidgetProps {
  opportunityId: string;
  onSelectVolunteer?: (volunteerId: string) => void;
}

export function SmartVolunteerMatchingWidget({
  opportunityId,
  onSelectVolunteer,
}: SmartVolunteerMatchingWidgetProps) {
  const { matchResults, isLoading, error } = useSmartVolunteerMatching(opportunityId);

  if (isLoading) {
    return (
      <Card className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-nc-gray animate-pulse">
        Menghitung kesesuaian keahlian, domisili, dan jadwal relawan...
      </Card>
    );
  }

  if (error || matchResults.length === 0) {
    return null;
  }

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border border-nc-purple-200 bg-white shadow-xs space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-nc-purple-100 text-nc-purple-700">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="font-bold text-sm text-nc-navy flex items-center gap-1.5">
              <span>Smart Volunteer Matching</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-nc-purple-100 text-nc-purple-800 border border-nc-purple-200">
                Assistive Recommendation
              </span>
            </h4>
            <p className="text-[11px] text-nc-gray">
              Kesesuaian keahlian, lokasi, jadwal, dan kapasitas tugas
            </p>
          </div>
        </div>
        <Badge variant="purple" size="sm">
          {matchResults.length} Rekomendasi Terdeteksi
        </Badge>
      </div>

      {/* Human in the loop guidance */}
      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-700 flex items-start gap-2">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <span>
          <strong>Pedoman Penugasan:</strong> Rekomendasi sistem bukan persetujuan otomatis. Petugas posko berwenang penuh menerima, menolak, atau menyesuaikan formasi relawan.
        </span>
      </div>

      {/* Candidate List */}
      <div className="space-y-2.5 pt-1">
        {matchResults.map((candidate) => (
          <div
            key={candidate.volunteerId}
            className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-nc-purple-100 text-nc-purple-700 flex items-center justify-center text-xs font-bold">
                  {candidate.volunteerName.charAt(0)}
                </div>
                <div>
                  <span className="text-xs font-bold text-nc-navy block">
                    {candidate.volunteerName}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ID: {candidate.volunteerId}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {candidate.matchScore}% Cocok
                </span>
                {onSelectVolunteer && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7 px-2.5"
                    onClick={() => onSelectVolunteer(candidate.volunteerId)}
                  >
                    Tinjau Berkas
                  </Button>
                )}
              </div>
            </div>

            {/* Factor Chips */}
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                  candidate.skillMatch.matched.length > 0
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {candidate.skillMatch.matched.length > 0 ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                Keahlian ({candidate.skillMatch.matched.join(", ") || "Tidak spesifik"})
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                  candidate.locationMatch
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {candidate.locationMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                Lokasi Domisili
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                  candidate.availabilityMatch
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {candidate.availabilityMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                Jadwal Tersedia
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                  candidate.preferredTaskMatch
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {candidate.preferredTaskMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                Minat Tugas
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                  candidate.capacityMatch
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {candidate.capacityMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                Kapasitas
              </span>
            </div>

            {/* Explanation */}
            {candidate.explanation && (
              <p className="text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-100 leading-relaxed">
                {candidate.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
