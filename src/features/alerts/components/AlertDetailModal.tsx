"use client";

import React from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { EmergencyAlert } from "@/types/alerts";
import {
  MapPin,
  Clock,
  User,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export interface AlertDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: EmergencyAlert | null;
  onMarkSeen?: (id: string) => void;
  isOfficer?: boolean;
  onResolve?: (id: string) => Promise<unknown>;
}

export function AlertDetailModal({
  isOpen,
  onClose,
  alert,
  onMarkSeen,
  isOfficer = false,
  onResolve,
}: AlertDetailModalProps) {
  if (!alert) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detail Peringatan Darurat">
      <div className="space-y-4 text-left">
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-200 pb-2.5">
            <span className="font-mono text-xs font-bold text-red-700">{alert.id}</span>
            <div className="flex items-center gap-1.5">
              <Badge variant="critical" size="sm">{alert.urgency}</Badge>
              <StatusBadge status={alert.status} />
            </div>
          </div>

          <h3 className="text-base font-bold text-red-950 leading-snug">
            {alert.title}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-red-900 font-medium">
            <MapPin className="h-4 w-4 text-red-600 shrink-0" />
            <span>Sasaran: {alert.targetArea}</span>
          </div>

          <div className="rounded-xl border border-red-200 bg-white p-3 text-xs text-nc-navy/90 leading-relaxed shadow-xs">
            {alert.message}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-red-800">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Diterbitkan: {new Date(alert.createdAt).toLocaleString("id-ID")}</span>
            </div>

            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>Otoritas: {alert.authorName}</span>
            </div>
          </div>
        </div>

        {alert.incidentId && (
          <div className="rounded-xl border border-nc-border bg-nc-bg p-3 text-xs flex items-center justify-between">
            <div>
              <span className="text-nc-gray block">Kasus Insiden Terkait:</span>
              <span className="font-bold text-nc-navy">{alert.incidentTitle || alert.incidentId}</span>
            </div>

            <Link href={`/app/incidents/${alert.incidentId}`}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Lihat Insiden
              </Button>
            </Link>
          </div>
        )}

        <div className="flex gap-2 pt-2 border-t border-nc-border">
          {onMarkSeen && (
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => {
                onMarkSeen(alert.id);
                onClose();
              }}
              leftIcon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            >
              Saya Mengerti (Tandai Dilihat)
            </Button>
          )}

          {isOfficer && alert.status === "SENT" && onResolve && (
            <Button
              type="button"
              variant="primary"
              size="md"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              onClick={async () => {
                await onResolve(alert.id);
                onClose();
              }}
            >
              Cabut / Selesaikan Peringatan
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
