"use client";

import React from "react";
import { MapPin, Clock, ArrowRight, ShieldCheck, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { StatusVariant } from "@/types/common";
import { DisasterRiskAssessment } from "@/lib/risk/disasterRisk";
import { cn } from "@/lib/utils";

export interface IncidentMapData {
  id: string;
  title: string;
  location: string;
  timestamp: string;
  status: StatusVariant;
  statusLabel: string;
  summary: string;
  hasDonation?: boolean;
  hasVolunteer?: boolean;
  riskAssessment?: DisasterRiskAssessment;
}

export interface IncidentMapSheetProps {
  incident: IncidentMapData | null;
  isOpen: boolean;
  onClose: () => void;
  onViewDetail?: (id: string) => void;
}

export function IncidentMapSheet({
  incident,
  isOpen,
  onClose,
  onViewDetail,
}: IncidentMapSheetProps) {
  if (!incident) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      closeButtonAriaLabel="Tutup lembar"
      maxWidth="lg"
      className="max-w-xl p-6 sm:p-7 rounded-2xl shadow-nc-xl border border-nc-border text-left"
    >
      <div className="space-y-4 text-left">
        <div className="flex items-center justify-between pb-1 border-b border-nc-border/60">
          <StatusBadge status={incident.status} label={incident.statusLabel} />
          <div className="flex items-center gap-1.5 text-caption text-nc-gray">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{incident.timestamp}</span>
          </div>
        </div>

        <div>
          <h4 className="text-h3 font-bold text-nc-navy">{incident.title}</h4>
          <div className="mt-1 flex items-center gap-1.5 text-body-sm text-nc-gray">
            <MapPin className="h-4 w-4 text-nc-pink-500 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{incident.location}</span>
          </div>
        </div>

        <p className="text-body-sm text-nc-slate leading-relaxed">
          {incident.summary}
        </p>

        {/* Disaster Risk Assessment Card */}
        {incident.riskAssessment && (
          <div className="rounded-xl border border-nc-border bg-nc-bg/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-nc-navy shrink-0" aria-hidden="true" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-nc-navy block leading-none">
                    Penilaian Tingkat Risiko Bencana
                  </span>
                  <span className="text-[10px] text-nc-gray">Standar BNPB / InaRISK</span>
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border",
                  incident.riskAssessment.badgeClass
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", incident.riskAssessment.dotClass)} />
                Tingkat {incident.riskAssessment.levelLabel} ({incident.riskAssessment.score}/100)
              </span>
            </div>

            {/* Risk Gauge Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-nc-gray font-medium">
                <span>Indeks Kerawanan Wilayah</span>
                <span className="font-bold text-nc-navy">{incident.riskAssessment.score}%</span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    incident.riskAssessment.level === "HIGH"
                      ? "bg-rose-500"
                      : incident.riskAssessment.level === "MEDIUM"
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  )}
                  style={{ width: `${incident.riskAssessment.score}%` }}
                />
              </div>
            </div>

            {/* 3 Parameter Factor Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-lg bg-nc-surface border border-nc-border/70 p-2">
                <div className="text-[10px] text-nc-gray">Indeks Bahaya</div>
                <div className="text-xs font-bold text-nc-navy mt-0.5">
                  {incident.riskAssessment.hazardIndex} / 5
                </div>
                <div className="text-[10px] font-semibold text-rose-600">
                  {incident.riskAssessment.hazardLabel}
                </div>
              </div>
              <div className="rounded-lg bg-nc-surface border border-nc-border/70 p-2">
                <div className="text-[10px] text-nc-gray">Kerentanan</div>
                <div className="text-xs font-bold text-nc-navy mt-0.5">
                  {incident.riskAssessment.vulnerabilityIndex} / 5
                </div>
                <div className="text-[10px] font-semibold text-amber-600">
                  {incident.riskAssessment.vulnerabilityLabel}
                </div>
              </div>
              <div className="rounded-lg bg-nc-surface border border-nc-border/70 p-2">
                <div className="text-[10px] text-nc-gray">Kapasitas</div>
                <div className="text-xs font-bold text-nc-navy mt-0.5">
                  {incident.riskAssessment.capacityIndex} / 5
                </div>
                <div className="text-[10px] font-semibold text-emerald-600">
                  {incident.riskAssessment.capacityLabel}
                </div>
              </div>
            </div>

            {/* Rekomendasi Tindakan */}
            <div className="rounded-lg bg-nc-surface p-2.5 border border-nc-border/60 text-[11px] leading-relaxed text-nc-slate">
              <span className="font-bold text-nc-navy block mb-0.5">Rekomendasi Tindakan & Mitigasi:</span>
              {incident.riskAssessment.recommendation}
            </div>
          </div>
        )}

        {/* Assistance Badges if activated */}
        {(incident.hasDonation || incident.hasVolunteer) && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-nc-border/60">
            {incident.hasDonation && (
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-caption font-semibold text-nc-success">
                Donasi Dibuka
              </span>
            )}
            {incident.hasVolunteer && (
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-caption font-semibold text-nc-blue-500">
                Relawan Dibutuhkan
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-nc-border">
          <div className="flex items-center gap-1.5 text-caption text-nc-gray">
            <ShieldCheck className="h-4 w-4 text-nc-blue-500" aria-hidden="true" />
            <span>Terverifikasi NusaCare</span>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => onViewDetail?.(incident.id)}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Lihat Detail
          </Button>
        </div>
      </div>
    </Modal>
  );
}
