"use client";

import React from "react";
import {
  AlertCircle,
  RefreshCw,
  WifiOff,
  Clock,
  Lock,
  ShieldAlert,
  SearchX,
  UploadCloud,
  CreditCard,
  MapPinOff,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export type ErrorCategory =
  | "general"
  | "network"
  | "timeout"
  | "validation"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "server_error"
  | "upload"
  | "payment"
  | "map"
  | "session_expired";

interface ErrorStateProps {
  category?: ErrorCategory;
  title?: string;
  description?: string;
  retryText?: string;
  onRetry?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

const categoryDefaults: Record<
  ErrorCategory,
  { icon: React.ElementType; title: string; description: string }
> = {
  general: {
    icon: AlertCircle,
    title: "Terjadi Kesalahan",
    description: "Gagal memuat data atau memproses permintaan. Silakan coba lagi beberapa saat lagi.",
  },
  network: {
    icon: WifiOff,
    title: "Koneksi Jaringan Terputus",
    description: "Perangkat Anda sedang offline atau koneksi internet tidak stabil. Periksa koneksi dan coba lagi.",
  },
  timeout: {
    icon: Clock,
    title: "Permintaan Melebihi Batas Waktu",
    description: "Permintaan membutuhkan waktu lebih lama dari biasanya. Server mungkin sedang sibuk, silakan coba lagi.",
  },
  validation: {
    icon: AlertCircle,
    title: "Data Tidak Valid",
    description: "Terdapat isian formulir yang belum sesuai ketentuan. Periksa kembali data Anda.",
  },
  unauthorized: {
    icon: Lock,
    title: "Sesi Autentikasi Diperlukan",
    description: "Anda perlu masuk ke akun NusaCare terlebih dahulu untuk mengakses layanan ini.",
  },
  session_expired: {
    icon: Lock,
    title: "Sesi Berakhir",
    description: "Sesi login Anda telah kedaluwarsa demi keamanan. Silakan masuk kembali.",
  },
  forbidden: {
    icon: ShieldAlert,
    title: "Akses Ditolak (403)",
    description: "Akun Anda tidak memiliki izin atau scope wilayah yang memadai untuk membuka sumber daya ini.",
  },
  not_found: {
    icon: SearchX,
    title: "Data Tidak Ditemukan (404)",
    description: "Informasi bencana, laporan, atau halaman yang Anda cari tidak tersedia atau telah dipindahkan.",
  },
  server_error: {
    icon: AlertCircle,
    title: "Gangguan Server Internal",
    description: "Terjadi kendala teknis pada server sistem. Tim teknis sedang menangani masalah ini.",
  },
  upload: {
    icon: UploadCloud,
    title: "Gagal Mengunggah Berkas",
    description: "Berkas bukti atau foto gagal dikirim. Pastikan ukuran di bawah batas dan format sesuai ketentuan.",
  },
  payment: {
    icon: CreditCard,
    title: "Transaksi Donasi Belum Berhasil",
    description: "Instruksi pembayaran belum dapat dikonfirmasi oleh kanal pembayaran. Silakan coba kembali atau gunakan metode lain.",
  },
  map: {
    icon: MapPinOff,
    title: "Layanan Peta Tidak Tersedia",
    description: "Gagal memuat visualisasi peta geospasial. Anda tetap dapat membaca data melalui mode daftar alternatif.",
  },
};

export function ErrorState({
  category = "general",
  title,
  description,
  retryText = "Coba Lagi",
  onRetry,
  secondaryActionText,
  onSecondaryAction,
  className = "",
}: ErrorStateProps) {
  const defaults = categoryDefaults[category] || categoryDefaults.general;
  const Icon = defaults.icon;
  const displayTitle = title || defaults.title;
  const displayDesc = description || defaults.description;

  return (
    <div
      role="alert"
      className={`flex min-h-[300px] w-full flex-col items-center justify-center rounded-card border border-nc-border bg-nc-surface p-8 text-center shadow-nc-sm ${className}`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-nc-critical/10 text-nc-critical">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-h3 font-bold text-nc-navy">{displayTitle}</h3>
      <p className="mt-2 max-w-md text-body-sm text-nc-gray leading-relaxed">{displayDesc}</p>
      
      {(onRetry || (secondaryActionText && onSecondaryAction)) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
              {retryText}
            </Button>
          )}
          {secondaryActionText && onSecondaryAction && (
            <Button variant="outline" size="sm" onClick={onSecondaryAction}>
              {secondaryActionText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
