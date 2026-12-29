"use client";

import React from "react";
import { AidTrackingEvent } from "@/types/aid";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface AidTrackingTimelineProps {
  timeline: AidTrackingEvent[];
  isLoading?: boolean;
}

export function AidTrackingTimeline({ timeline, isLoading = false }: AidTrackingTimelineProps) {
  if (isLoading) {
    return (
      <div className="space-y-4 py-3">
        <div className="h-10 rounded-lg bg-slate-100 animate-pulse" />
        <div className="h-10 rounded-lg bg-slate-100 animate-pulse" />
      </div>
    );
  }

  if (timeline.length === 0) {
    return (
      <div className="py-5 text-left text-xs text-slate-500">
        <p className="font-semibold text-nc-navy">Belum Ada Riwayat Perjalanan</p>
        <p className="mt-0.5 leading-relaxed">
          Linimasa pelacakan akan tercatat saat permohonan mulai diproses oleh tim logistik.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative pl-5 space-y-5 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
      {timeline.map((event, idx) => {
        const isLatest = idx === timeline.length - 1;
        const isIssue = event.status === "ISSUE_REPORTED";
        const isDelivered =
          event.status === "DELIVERED" || event.status === "ARRIVED" || event.status === "RECEIVED";

        return (
          <li key={event.id} className="relative text-left">
            {/* Minimalist Timeline Node */}
            <span
              aria-hidden="true"
              className={`absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                isIssue
                  ? "bg-red-500"
                  : isDelivered
                  ? "bg-emerald-600"
                  : isLatest
                  ? "bg-nc-pink-500"
                  : "bg-slate-400"
              }`}
            />

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-[13px] font-semibold text-nc-navy">
                  {event.eventLabel}
                </p>
                <StatusBadge status={event.status} />
              </div>

              {event.note && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {event.note}
                </p>
              )}

              <p className="text-[11px] text-slate-500 tabular-nums leading-relaxed">
                {new Date(event.timestamp).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {event.location ? ` · ${event.location}` : ""}
                {event.actor ? ` · ${event.actor}` : ""}
              </p>

              {event.proofUrl && (
                <div className="pt-1.5">
                  <div className="h-20 w-32 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={event.proofUrl} alt="Bukti pengiriman" className="h-full w-full object-cover" />
                  </div>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
