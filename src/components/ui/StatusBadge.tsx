import React from "react";
import { cn } from "@/lib/utils";
import { StatusVariant } from "@/types/common";
import { ReportStatus } from "@/types/reports";
import { IncidentStatus } from "@/types/incidents";
import { AssessmentStatus } from "@/types/assessments";

export type AnyStatus = StatusVariant | ReportStatus | IncidentStatus | AssessmentStatus | string;

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: AnyStatus;
  label?: string;
  count?: number | string;
  showDot?: boolean;
}

function getStatusConfig(status: AnyStatus, customLabel?: string): {
  variant: StatusVariant;
  label: string;
} {
  switch (status) {
    // Report statuses
    case "SUBMITTED":
      return { variant: "pending", label: customLabel || "Terkirim" };
    case "SCREENING":
      return { variant: "info", label: customLabel || "Screening Otomatis" };
    case "UNDER_VERIFICATION":
      return { variant: "pending", label: customLabel || "Verifikasi Petugas" };
    case "NEEDS_MORE_INFORMATION":
    case "NEEDS_INFO":
      return { variant: "warning", label: customLabel || "Perlu Informasi / Revisi" };
    case "EVIDENCE_SUBMITTED":
      return { variant: "info", label: customLabel || "Bukti Dikirim" };
    case "VERIFIED":
      return { variant: "success", label: customLabel || "Terverifikasi" };
    case "REJECTED":
      return { variant: "critical", label: customLabel || "Ditolak" };
    case "INCIDENT_CREATED":
      return { variant: "success", label: customLabel || "Insiden Dibuat" };
    case "EXPIRED":
      return { variant: "neutral", label: customLabel || "Kedaluwarsa" };
    case "CLOSED_PENDING_EVIDENCE":
      return { variant: "neutral", label: customLabel || "Ditutup" };

    // Incident statuses
    case "ASSESSMENT":
      return { variant: "pending", label: customLabel || "Asesmen Kebutuhan" };
    case "RESPONSE_READY":
      return { variant: "warning", label: customLabel || "Siap Respon" };
    case "ACTIVE_RESPONSE":
      return { variant: "success", label: customLabel || "Respon Aktif" };
    case "RECOVERY":
      return { variant: "info", label: customLabel || "Pemulihan" };
    case "CLOSURE_REVIEW":
      return { variant: "neutral", label: customLabel || "Tinjauan Penutupan" };
    case "CLOSED":
      return { variant: "neutral", label: customLabel || "Selesai" };

    // Assessment statuses
    case "PENDING":
      return { variant: "pending", label: customLabel || "Menunggu" };
    case "IN_PROGRESS":
      return { variant: "info", label: customLabel || "Sedang Berjalan" };
    case "COMPLETED":
      return { variant: "success", label: customLabel || "Selesai" };
    case "REASSESSMENT":
      return { variant: "warning", label: customLabel || "Kaji Ulang" };

    // Phase 2: Donation statuses
    case "WAITING_VERIFICATION":
      return { variant: "info", label: customLabel || "Menunggu Verifikasi" };
    case "SUCCESS":
      return { variant: "success", label: customLabel || "Berhasil Diverifikasi" };
    case "PAID":
      return { variant: "success", label: customLabel || "Berhasil Dibayar" };
    case "FAILED":
      return { variant: "critical", label: customLabel || "Gagal" };
    case "REFUNDED":
      return { variant: "info", label: customLabel || "Dikembalikan" };
    case "CANCELLED":
      return { variant: "neutral", label: customLabel || "Dibatalkan" };
    case "ALLOCATED":
      return { variant: "info", label: customLabel || "Dialokasikan" };
    case "USED":
      return { variant: "neutral", label: customLabel || "Digunakan" };
    case "DRAFT":
      return { variant: "neutral", label: customLabel || "Draf" };
    case "ACTIVE":
      return { variant: "success", label: customLabel || "Aktif" };

    // Phase 2: Volunteer statuses
    case "APPROVED":
      return { variant: "success", label: customLabel || "Disetujui" };
    case "WAITLISTED":
      return { variant: "warning", label: customLabel || "Daftar Tunggu" };
    case "ASSIGNED":
      return { variant: "info", label: customLabel || "Ditugaskan" };
    case "CHECKED_IN":
      return { variant: "info", label: customLabel || "Check-In" };
    case "CHECKED_OUT":
      return { variant: "info", label: customLabel || "Check-Out" };
    case "NO_SHOW":
      return { variant: "critical", label: customLabel || "Tidak Hadir" };
    case "RECRUITMENT_CLOSED":
      return { variant: "warning", label: customLabel || "Perekrutan Tutup" };
    case "IN_OPERATION":
      return { variant: "success", label: customLabel || "Operasi Lapangan" };
    case "OPEN":
      return { variant: "success", label: customLabel || "Terbuka" };
    case "FULL":
      return { variant: "warning", label: customLabel || "Penuh" };

    // Phase 3: Aid & Tracking statuses
    case "UNDER_REVIEW":
      return { variant: "pending", label: customLabel || "Dalam Peninjauan" };
    case "MATCHED":
      return { variant: "info", label: customLabel || "Cocok / Dialokasikan" };
    case "IN_DELIVERY":
      return { variant: "info", label: customLabel || "Sedang Dikirim" };
    case "DELIVERED":
      return { variant: "success", label: customLabel || "Terkirim ke Lokasi" };
    case "RECEIVED":
      return { variant: "success", label: customLabel || "Diterima Pemohon" };
    case "UNABLE_TO_FULFILL":
      return { variant: "critical", label: customLabel || "Tidak Dapat Dipenuhi" };
    case "PLANNED":
      return { variant: "neutral", label: customLabel || "Direncanakan" };
    case "PREPARING":
      return { variant: "info", label: customLabel || "Disiapkan di Gudang" };
    case "DISPATCHED":
      return { variant: "info", label: customLabel || "Diberangkatkan" };
    case "IN_TRANSIT":
      return { variant: "info", label: customLabel || "Dalam Perjalanan" };
    case "ARRIVED":
      return { variant: "info", label: customLabel || "Tiba di Posko" };
    case "ISSUE_REPORTED":
      return { variant: "critical", label: customLabel || "Kendala Lapangan" };

    // Phase 5: Field Task statuses
    case "ACCEPTED":
      return { variant: "info", label: customLabel || "Diterima" };
    case "REVIEWED":
      return { variant: "success", label: customLabel || "Ditinjau" };

    // Phase 3: Updates & Alerts
    case "PUBLISHED":
      return { variant: "success", label: customLabel || "Dipublikasikan" };
    case "SENT":
      return { variant: "warning", label: customLabel || "Tersiar (Sent)" };
    case "UPDATED":
      return { variant: "info", label: customLabel || "Diperbarui" };
    case "RESOLVED":
      return { variant: "success", label: customLabel || "Selesai / Dicabut" };

    // Standard variants
    case "success":
      return { variant: "success", label: customLabel || "Sukses" };
    case "warning":
      return { variant: "warning", label: customLabel || "Perhatian" };
    case "critical":
      return { variant: "critical", label: customLabel || "Kritis" };
    case "pending":
      return { variant: "pending", label: customLabel || "Menunggu" };
    case "info":
      return { variant: "info", label: customLabel || "Informasi" };
    case "neutral":
      return { variant: "neutral", label: customLabel || "Netral" };
    default:
      return { variant: "neutral", label: customLabel || String(status) };
  }
}

export function StatusBadge({
  status,
  label,
  count,
  showDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const styles: Record<
    StatusVariant,
    { bg: string; text: string; dot: string; border: string }
  > = {
    success: {
      bg: "bg-emerald-50",
      text: "text-nc-success",
      dot: "bg-nc-success",
      border: "border-emerald-200",
    },
    warning: {
      bg: "bg-amber-50",
      text: "text-nc-warning",
      dot: "bg-nc-warning",
      border: "border-amber-200",
    },
    critical: {
      bg: "bg-red-50",
      text: "text-nc-critical",
      dot: "bg-nc-critical",
      border: "border-red-200",
    },
    pending: {
      bg: "bg-nc-lavender",
      text: "text-nc-pending",
      dot: "bg-nc-pending",
      border: "border-purple-200",
    },
    info: {
      bg: "bg-cyan-50",
      text: "text-nc-info",
      dot: "bg-nc-info",
      border: "border-cyan-200",
    },
    neutral: {
      bg: "bg-nc-bg",
      text: "text-nc-gray",
      dot: "bg-nc-gray",
      border: "border-nc-border",
    },
  };

  const { variant, label: displayLabel } = getStatusConfig(status, label);
  const style = styles[variant] || styles.neutral;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-caption font-semibold",
        style.bg,
        style.text,
        style.border,
        className
      )}
      {...props}
    >
      {showDot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full flex-shrink-0", style.dot)}
          aria-hidden="true"
        />
      )}
      <span>{displayLabel}</span>
      {count !== undefined && (
        <span
          className={cn(
            "ml-1 rounded-full px-1.5 py-0.2 text-[10px] font-bold bg-white/70 shadow-xs"
          )}
        >
          {count}
        </span>
      )}
    </span>
  );
}
