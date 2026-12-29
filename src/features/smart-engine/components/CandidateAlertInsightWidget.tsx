"use client";

import React from "react";
import { useSmartAlertInsight } from "../hooks/useSmartEngine";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Sparkles, Megaphone, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

interface CandidateAlertInsightWidgetProps {
  incidentId: string;
  onSelectInsight?: (insight: {
    title: string;
    message: string;
    targetArea: string;
    urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  }) => void;
}

export function CandidateAlertInsightWidget({
  incidentId,
  onSelectInsight,
}: CandidateAlertInsightWidgetProps) {
  const { insight, isLoading, error } = useSmartAlertInsight(incidentId);

  if (isLoading) {
    return (
      <Card className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-nc-gray animate-pulse">
        Memeriksa indikator eskalasi untuk potensi peringatan darurat...
      </Card>
    );
  }

  if (error || !insight) {
    return null;
  }

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "CRITICAL":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "HIGH":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-blue-100 text-blue-800 border-blue-300";
    }
  };

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border border-nc-purple-200 bg-gradient-to-r from-nc-purple-50/50 via-white to-amber-50/30 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-nc-purple-100 text-nc-purple-700">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="font-bold text-sm text-nc-navy flex items-center gap-1.5">
              <span>Candidate Alert Insight</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-nc-purple-100 text-nc-purple-800 border border-nc-purple-200">
                Assistive AI
              </span>
            </h4>
            <p className="text-[11px] text-nc-gray">
              Saran peringatan dini terdeteksi dari eskalasi dampak insiden
            </p>
          </div>
        </div>

        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getUrgencyBadge(insight.suggestedUrgency)}`}>
          Urgensi Saran: {insight.suggestedUrgency}
        </span>
      </div>

      {/* Suggested draft */}
      <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1.5">
        <div className="flex items-center justify-between text-slate-500 font-medium">
          <span>Target Wilayah: {insight.targetArea}</span>
        </div>
        <h5 className="font-bold text-slate-900 text-sm">{insight.candidateTitle}</h5>
        <p className="text-slate-700 leading-relaxed">{insight.suggestedMessage}</p>
      </div>

      {/* Rationale and rule explanation */}
      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
        <div className="flex items-start gap-1.5">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Alasan Pemicu Sistem:</p>
            <p className="text-amber-800">{insight.triggerReason}</p>
          </div>
        </div>
        <p className="text-[11px] text-amber-700 italic pt-1 border-t border-amber-200">
          * Sistem tidak dapat menerbitkan peringatan secara mandiri. Tindakan resmi memerlukan peninjauan dan otorisasi petugas.
        </p>
      </div>

      {/* CTA action */}
      <div className="flex items-center justify-end pt-1">
        {onSelectInsight ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() =>
              onSelectInsight({
                title: insight.candidateTitle,
                message: insight.suggestedMessage,
                targetArea: insight.targetArea,
                urgency: insight.suggestedUrgency,
              })
            }
            className="flex items-center gap-1.5 text-xs font-bold"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Tinjau & Gunakan Draf Peringatan</span>
          </Button>
        ) : (
          <Link href={`/officer/alerts?incidentId=${incidentId}`}>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="flex items-center gap-1.5 text-xs font-bold"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Buka Menu Peringatan Darurat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
