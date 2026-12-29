"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { AidRequest } from "@/types/aid";
import { MapPin, ArrowRight } from "lucide-react";

export interface AidRequestCardProps {
  request: AidRequest;
  onOpenDetail?: (request: AidRequest) => void;
  showIncidentRelation?: boolean;
}

export function AidRequestCard({
  request,
  onOpenDetail,
  showIncidentRelation = true,
}: AidRequestCardProps) {
  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "CRITICAL":
        return (
          <Badge variant="critical" size="sm" className="font-semibold">
            Kritis
          </Badge>
        );
      case "HIGH":
        return (
          <Badge variant="warning" size="sm" className="font-semibold">
            Mendesak
          </Badge>
        );
      case "MEDIUM":
        return (
          <Badge variant="neutral" size="sm" className="font-medium text-slate-600">
            Sedang
          </Badge>
        );
      case "LOW":
      default:
        return (
          <Badge variant="neutral" size="sm" className="font-medium text-slate-500">
            Rendah
          </Badge>
        );
    }
  };

  return (
    <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-none hover:border-slate-300 transition-colors text-left">
      {/* Header Row: ID, Name, Urgency & Status */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <p className="font-mono text-[11px] font-medium text-slate-500">
            {request.id}
            {showIncidentRelation && request.incidentId ? ` · ${request.incidentId}` : ""}
          </p>
          <h4 className="text-base font-bold text-nc-navy leading-snug">
            {request.category}
          </h4>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {getUrgencyBadge(request.urgency)}
          <StatusBadge status={request.status} />
        </div>
      </div>

      {/* Primary Key Details without Nested Cards */}
      <div className="mt-3.5 space-y-2 text-xs">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">Jumlah dimohon:</span>
            <span className="font-bold text-nc-navy text-sm tabular-nums">
              {request.quantity} {request.unit}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-nc-pink-500" aria-hidden="true" />
            <span className="font-medium truncate">{request.location}</span>
          </div>
        </div>

        <p className="line-clamp-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
          {request.description}
        </p>

        {/* Optional Status / Operational Lines */}
        {request.rejectionReason && (
          <p className="border-l-2 border-red-400 pl-3 py-0.5 text-xs text-red-700">
            <span className="font-semibold">Alasan Penolakan:</span> {request.rejectionReason}
          </p>
        )}

        {(request.assignedSource || request.assignedCourier) && (
          <div className="flex flex-wrap gap-x-5 gap-y-1 pt-0.5 text-[11.5px] text-slate-600">
            {request.assignedSource && (
              <span>
                Sumber: <strong className="font-semibold text-nc-navy">{request.assignedSource}</strong>
              </span>
            )}
            {request.assignedCourier && (
              <span>
                Kurir: <strong className="font-semibold text-nc-navy">{request.assignedCourier}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Clean Divider Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
        <div className="text-[11.5px] text-slate-500">
          <span className="font-medium text-slate-700">{request.requesterName}</span>
          <span className="mx-1.5 text-slate-300">·</span>
          <span className="tabular-nums">
            {new Date(request.submittedAt).toLocaleDateString("id-ID")}
          </span>
        </div>

        {onOpenDetail && (
          <button
            type="button"
            onClick={() => onOpenDetail(request)}
            className="inline-flex items-center gap-1.5 font-semibold text-xs text-nc-navy hover:text-nc-pink-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 rounded-md px-1 py-0.5"
          >
            <span>Lihat Rincian & Pelacakan</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </Card>
  );
}
