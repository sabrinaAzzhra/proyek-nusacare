"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { FieldTask } from "@/types/fieldOperations";
import {
  MapPin,
  User,
  Building2,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  Send,
  ShieldCheck,
  Clock,
} from "lucide-react";

interface FieldTaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: FieldTask | null;
  onAccept?: (taskId: string) => Promise<void>;
  onOpenSubmit?: (task: FieldTask) => void;
  onOpenReview?: (task: FieldTask) => void;
  onPreviewPhoto?: (photoUrl: string, caption: string) => void;
}

export function FieldTaskDetailModal({
  isOpen,
  onClose,
  task,
  onAccept,
  onOpenSubmit,
  onOpenReview,
  onPreviewPhoto,
}: FieldTaskDetailModalProps) {
  if (!task) return null;

  const getPriorityBadgeVariant = (priority: string): "critical" | "warning" | "blue" | "neutral" => {
    switch (priority) {
      case "URGENT":
        return "critical";
      case "HIGH":
        return "warning";
      case "MEDIUM":
        return "blue";
      default:
        return "neutral";
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detail Tugas Lapangan"
      description={`Informasi lengkap penugasan #${task.id}`}
      maxWidth="lg"
    >
      <div className="space-y-4 pt-2 text-xs">
        {/* Header badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-nc-surface border border-nc-border">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-nc-navy text-sm">{task.id}</span>
            <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
              {task.priority}
            </Badge>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
              {task.taskType}
            </span>
          </div>
          <StatusBadge status={task.status} />
        </div>

        {/* Task Title & Description */}
        <div>
          <h3 className="text-base font-bold text-nc-navy">{task.title}</h3>
          <p className="mt-1 text-nc-gray leading-relaxed">{task.description}</p>
        </div>

        {/* Incident & Scope Context */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-nc-navy">
          <div>
            <span className="text-[11px] text-nc-gray block">Kasus Bencana:</span>
            <span className="font-bold">{task.incidentTitle}</span>
            <span className="text-[10px] text-nc-gray block font-mono">({task.incidentId})</span>
          </div>
          <div>
            <span className="text-[11px] text-nc-gray block">Scope Wilayah:</span>
            <span className="font-bold flex items-center gap-1">
              <MapPin className="h-3 w-3 text-nc-pink-500" />
              {task.scope?.name || "Wilayah Penugasan"}
            </span>
            <span className="text-[10px] text-nc-gray block uppercase">
              Tingkat: {task.scope?.type || "Nasional"}
            </span>
          </div>
        </div>

        {/* Assigned Actor & Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-white border border-nc-border">
          <div>
            <span className="text-[11px] text-nc-gray block mb-1">Pelaksana Penugasan:</span>
            <div className="flex items-center gap-2">
              {task.assignedActorType === "OFFICER" ? (
                <User className="h-4 w-4 text-nc-navy" />
              ) : (
                <Building2 className="h-4 w-4 text-purple-600" />
              )}
              <div>
                <div className="font-bold text-nc-navy">{task.assignedToName}</div>
                <div className="text-[10px] text-nc-gray">
                  {task.assignedActorType === "OFFICER"
                    ? "Petugas Resmi NusaCare"
                    : `Mitra: ${task.organizationName || "Organisasi Mitra"}`}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1 text-[11px]">
            <span className="text-nc-gray block">Riwayat Waktu (Timeline):</span>
            <div className="flex items-center gap-1.5 text-nc-navy">
              <Clock className="h-3 w-3 text-nc-gray" />
              <span>Dibuat: {new Date(task.createdAt).toLocaleString("id-ID")}</span>
            </div>
            {task.acceptedAt && (
              <div className="flex items-center gap-1.5 text-blue-700">
                <CheckCircle2 className="h-3 w-3 text-blue-500" />
                <span>Diterima: {new Date(task.acceptedAt).toLocaleString("id-ID")}</span>
              </div>
            )}
            {task.submittedAt && (
              <div className="flex items-center gap-1.5 text-amber-700">
                <Send className="h-3 w-3 text-amber-500" />
                <span>Dilaporkan: {new Date(task.submittedAt).toLocaleString("id-ID")}</span>
              </div>
            )}
            {task.reviewedAt && (
              <div className="flex items-center gap-1.5 text-emerald-700">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                <span>Ditinjau: {new Date(task.reviewedAt).toLocaleString("id-ID")}</span>
              </div>
            )}
          </div>
        </div>

        {/* Findings */}
        {task.findings && (
          <div className="rounded-xl border border-nc-border bg-white p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-nc-navy">
              <FileText className="h-4 w-4 text-nc-pink-500" />
              <span>Laporan Temuan Lapangan</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-nc-navy leading-relaxed whitespace-pre-wrap">
              {task.findings}
            </div>
          </div>
        )}

        {/* Evidence Photos */}
        {task.evidence && task.evidence.length > 0 && (
          <div className="rounded-xl border border-nc-border bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between font-bold text-nc-navy">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-nc-pink-500" />
                Dokumentasi Bukti Lapangan ({task.evidence.length} Foto)
              </span>
              <span className="text-[10px] text-nc-gray font-normal">Klik untuk memperbesar</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {task.evidence.map((ev, i) => (
                <div
                  key={ev.id || i}
                  onClick={() => onPreviewPhoto?.(ev.url, ev.caption)}
                  className="group relative cursor-pointer overflow-hidden rounded-lg border border-nc-border bg-slate-100 hover:shadow-md transition-all"
                >
                  <img
                    src={ev.url}
                    alt={ev.caption}
                    className="h-24 w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="p-1.5 text-[10px] text-nc-navy bg-white truncate font-medium">
                    {ev.caption || "Dokumentasi"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Notes */}
        {task.reviewNotes && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Catatan Evaluasi Komando ({task.reviewedBy || "Petugas"})</span>
            </div>
            <p className="text-emerald-800 leading-relaxed text-xs">
              {task.reviewNotes}
            </p>
          </div>
        )}

        {/* Actions Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-nc-border">
          <Button variant="outline" size="sm" onClick={onClose}>
            Tutup
          </Button>

          <div className="flex items-center gap-2">
            {task.status === "ASSIGNED" && onAccept && (
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await onAccept(task.id);
                  onClose();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
                Terima Tugas Lapangan
              </Button>
            )}

            {(task.status === "ACCEPTED" || task.status === "IN_PROGRESS") && onOpenSubmit && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  onOpenSubmit(task);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                <Send className="h-4 w-4 mr-1.5" />
                Kirim Laporan & Bukti
              </Button>
            )}

            {task.status === "SUBMITTED" && onOpenReview && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  onOpenReview(task);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <ShieldCheck className="h-4 w-4 mr-1.5" />
                Tinjau & Validasi Bukti
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
