"use client";

import React, { useState } from "react";
import { useSmartPriority } from "../hooks/useSmartEngine";
import { PriorityLevel } from "@/types/smartEngine";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/hooks/useAuth";
import { Sparkles, Edit3, ShieldCheck, AlertCircle } from "lucide-react";

interface SmartPriorityWidgetProps {
  incidentId: string;
}

export function SmartPriorityWidget({ incidentId }: SmartPriorityWidgetProps) {
  const { recommendation, isLoading, error, overridePriority } = useSmartPriority(incidentId);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [newPriority, setNewPriority] = useState<PriorityLevel>("HIGH");
  const [overrideReason, setOverrideReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const isOfficerOrAdmin = user?.role === "officer" || user?.role === "admin";

  if (!isOfficerOrAdmin) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-nc-gray animate-pulse">
        Menghitung rekomendasi prioritas tanggap darurat...
      </Card>
    );
  }

  if (error || !recommendation) {
    return null;
  }

  const getPriorityBadgeClass = (priority: PriorityLevel) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "HIGH":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "MEDIUM":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) return;

    setIsSubmitting(true);
    try {
      await overridePriority(newPriority, overrideReason.trim());
      setIsOverrideModalOpen(false);
      setOverrideReason("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border border-nc-purple-200 bg-gradient-to-br from-nc-purple-50/50 via-white to-blue-50/30 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-nc-purple-100 text-nc-purple-700">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="font-bold text-sm text-nc-navy flex items-center gap-1.5">
              <span>Smart Priority Assistance</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-nc-purple-100 text-nc-purple-800 border border-nc-purple-200">
                Assistive AI
              </span>
            </h4>
            <p className="text-[11px] text-nc-gray">
              Estimasi prioritas operasional berbasis data dampak dan urgensi lapangan
            </p>
          </div>
        </div>

        {/* Override status chip */}
        {recommendation.isHumanOverridden ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Disesuaikan Petugas: {recommendation.overriddenPriority}</span>
          </span>
        ) : (
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getPriorityBadgeClass(recommendation.recommendedPriority)}`}>
            Rekomendasi: {recommendation.recommendedPriority}
          </span>
        )}
      </div>

      {/* Distinction explanation */}
      <div className="text-xs text-slate-700 mb-3 bg-white/80 p-3 rounded-xl border border-slate-100 leading-relaxed">
        <p className="font-medium text-slate-800 mb-1">
          {recommendation.isHumanOverridden ? (
            <>
              <strong>Keputusan Resmi:</strong> Prioritas ditetapkan sebagai{" "}
              <span className="font-bold text-emerald-800">{recommendation.overriddenPriority}</span> oleh {recommendation.overriddenBy}. Alasan: &ldquo;{recommendation.overrideReason}&rdquo; (Rekomendasi awal sistem: {recommendation.recommendedPriority})
            </>
          ) : (
            <>
              <strong>Rekomendasi Sistem:</strong> {recommendation.explanation}
            </>
          )}
        </p>
      </div>

      {/* Explainable Factors */}
      {recommendation.factors.length > 0 && (
        <div className="space-y-1.5 mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
            Faktor Pertimbangan Operasional:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendation.factors.map((f, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs flex items-start gap-2 shadow-2xs"
              >
                <AlertCircle className="w-3.5 h-3.5 text-nc-purple-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800 block">{f.name}</span>
                  <span className="text-slate-600 text-[11px]">{f.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Human Override Action (Only for authorized Officer/Admin) */}
      {isOfficerOrAdmin && (
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-nc-gray">
            Petugas berwenang dapat menyesuaikan prioritas sesuai kondisi riil.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOverrideModalOpen(true)}
            className="flex items-center gap-1.5 text-xs text-nc-purple-700 border-nc-purple-200 hover:bg-nc-purple-50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Sesuaikan Prioritas</span>
          </Button>
        </div>
      )}

      {/* Override Dialog Modal */}
      <Modal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        title="Penyesuaian Prioritas Insiden (Human Override)"
      >
        <form onSubmit={handleOverrideSubmit} className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
            <p className="font-bold">Prinsip Human-in-the-Loop</p>
            <p className="mt-0.5 text-blue-800">
              Sistem AI memberikan saran prioritas ({recommendation.recommendedPriority}). Keputusan akhir operasional tetap menjadi tanggung jawab penuh petugas berwenang.
            </p>
          </div>

          <div>
            <label htmlFor="select-override-priority" className="block text-xs font-bold text-nc-navy mb-1">
              Prioritas Baru <span className="text-rose-500">*</span>
            </label>
            <Select
              id="select-override-priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
              disabled={isSubmitting}
              options={[
                { value: "CRITICAL", label: "CRITICAL — Darurat Kritis / Korban Jiwa" },
                { value: "HIGH", label: "HIGH — Tinggi / Pengungsian Masif" },
                { value: "MEDIUM", label: "MEDIUM — Sedang / Terkendali" },
                { value: "LOW", label: "LOW — Rendah / Tahap Pemulihan" },
              ]}
            />
          </div>

          <div>
            <label htmlFor="override-reason-note" className="block text-xs font-bold text-nc-navy mb-1">
              Justifikasi Petugas <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="override-reason-note"
              rows={3}
              placeholder="Jelaskan alasan pertimbangan lapangan untuk penyesuaian prioritas..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              disabled={isSubmitting}
              required
              className="w-full px-3 py-2 text-sm rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-nc-primary/20 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOverrideModalOpen(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!overrideReason.trim() || isSubmitting}
              isLoading={isSubmitting}
            >
              Simpan Keputusan Prioritas
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
