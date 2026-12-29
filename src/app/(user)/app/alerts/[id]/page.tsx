"use client";

import React, { use } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { useAlertDetail } from "@/features/alerts/hooks/useAlerts";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  AlertTriangle,
  Clock,
  MapPin,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UserAlertDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { user } = useAuth();
  const userId = user?.id || "user-1";

  const { alert, isLoading, error, markSeen } = useAlertDetail(resolvedParams.id);

  if (isLoading) {
    return (
      <MobileShell title="Detail Peringatan">
        <div className="space-y-4 p-4">
          <div className="h-44 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (error || !alert) {
    return (
      <MobileShell title="Detail Peringatan">
        <div className="p-8 text-center text-xs text-nc-gray space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
          <h3 className="text-sm font-bold text-nc-navy">Peringatan Tidak Ditemukan</h3>
          <p>Peringatan darurat yang Anda cari mungkin telah dicabut atau tautan tidak valid.</p>
          <div className="pt-2">
            <Link href="/app/alerts">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Kembali ke Daftar
              </Button>
            </Link>
          </div>
        </div>
      </MobileShell>
    );
  }

  const isSeen = alert.seenBy?.includes(userId);

  return (
    <MobileShell title="Instruksi Darurat">
      <div className="space-y-4 pb-16 text-left">
        {/* Top Back Link */}
        <Link
          href="/app/alerts"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-nc-pink-600 hover:text-nc-pink-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Peringatan Darurat</span>
        </Link>

        {/* Urgent Notification Card */}
        <div className="rounded-2xl border border-red-300 bg-red-50 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-200 pb-2.5">
            <span className="font-mono text-xs font-bold text-red-700">{alert.id}</span>
            <div className="flex items-center gap-1.5">
              <Badge variant="critical" size="sm">
                {alert.urgency}
              </Badge>
              <StatusBadge status={alert.status} />
            </div>
          </div>

          <h2 className="text-lg font-bold text-red-950 leading-snug">
            {alert.title}
          </h2>

          <div className="flex items-center gap-1.5 text-xs text-red-900 font-semibold">
            <MapPin className="h-4 w-4 text-red-600 shrink-0" />
            <span>Sasaran Wilayah: {alert.targetArea}</span>
          </div>

          <div className="rounded-xl border border-red-200 bg-white p-4 text-xs text-nc-navy/90 leading-relaxed shadow-xs space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 block">
              Pesan Komando Resmi:
            </span>
            <p className="whitespace-pre-line text-xs font-medium">{alert.message}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-red-800">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Diterbitkan: {new Date(alert.createdAt).toLocaleString("id-ID")}</span>
            </div>

            <div className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-red-600" />
              <span>Otoritas: {alert.authorName}</span>
            </div>
          </div>
        </div>

        {/* Parent Incident Context Link */}
        {alert.incidentId && (
          <Card className="border border-nc-border p-4 shadow-xs flex items-center justify-between text-left">
            <div>
              <span className="text-[11px] text-nc-gray block">Kasus Insiden Bencana Terkait:</span>
              <span className="font-bold text-sm text-nc-navy">{alert.incidentTitle || alert.incidentId}</span>
            </div>

            <Link href={`/app/incidents/${alert.incidentId}`}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Lihat Insiden
              </Button>
            </Link>
          </Card>
        )}

        {/* Action Button: Mark Seen */}
        <div className="pt-2">
          {!isSeen ? (
            <Button
              variant="primary"
              size="md"
              className="w-full justify-center bg-red-600 hover:bg-red-700"
              onClick={() => markSeen(userId)}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Saya Mengerti & Telah Membaca Instruksi Ini
            </Button>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-xs text-emerald-800 font-semibold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Anda telah menandai bahwa Anda telah membaca peringatan ini.</span>
            </div>
          )}
        </div>
      </div>
    </MobileShell>
  );
}
