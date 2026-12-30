"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAidRequests, useAidTracking } from "@/features/aid/hooks/useAid";
import { AidTrackingTimeline } from "@/features/aid/components/AidTrackingTimeline";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  Package,
  MapPin,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UserAidDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { user } = useAuth();
  const userId = user?.id || "";

  const { requests, isLoading, confirmReceived, refresh: refreshRequests } = useAidRequests({
    requesterId: userId || "__pending__",
  });
  const request = !userId
    ? undefined
    : requests.find((r) => r.id === resolvedParams.id && r.requesterId === userId);
  const { timeline, isLoading: isTimelineLoading, refresh: refreshTimeline } = useAidTracking(
    resolvedParams.id
  );

  const [isConfirming, setIsConfirming] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <MobileShell title="Detail Permohonan Bantuan">
        <div className="space-y-4 p-4">
          <div className="h-44 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="h-48 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </MobileShell>
    );
  }

  if (!request) {
    return (
      <MobileShell title="Detail Permohonan Bantuan">
        <div className="p-8 text-center text-xs text-nc-gray space-y-3">
          <Package className="mx-auto h-10 w-10 text-nc-gray/40" />
          <h3 className="text-sm font-bold text-nc-navy">Permohonan Tidak Ditemukan</h3>
          <p>Data permohonan logistik yang Anda cari mungkin tidak ada atau telah dibatalkan.</p>
          <div className="pt-2">
            <Link href="/app/aid">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Kembali ke Daftar Bantuan
              </Button>
            </Link>
          </div>
        </div>
      </MobileShell>
    );
  }

  const isRequester = request.requesterId === userId;

  return (
    <MobileShell title="Pelacakan Bantuan">
      <div className="space-y-4 pb-16 text-left">
        {/* Back Link */}
        <Link
          href="/app/aid"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-nc-pink-600 hover:text-nc-pink-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Penyaluran Bantuan</span>
        </Link>

        {/* Request Summary Card */}
        <Card className="border border-nc-border p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nc-border/70 pb-2.5">
            <div>
              <span className="font-mono text-xs font-bold text-nc-pink-600 block">{request.id}</span>
              <h2 className="text-base font-bold text-nc-navy">{request.category}</h2>
            </div>
            <StatusBadge status={request.status} />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-nc-gray">Jumlah Dimohon:</span>
              <p className="font-bold text-nc-navy">{request.quantity} {request.unit}</p>
            </div>
            <div>
              <span className="text-nc-gray">Tingkat Urgensi:</span>
              <p className="font-bold text-nc-pink-600">{request.urgency}</p>
            </div>
            <div className="col-span-2">
              <span className="text-nc-gray">Titik Lokasi Posko:</span>
              <div className="flex items-center gap-1 font-medium text-nc-navy mt-0.5">
                <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" />
                <span>{request.location}</span>
              </div>
            </div>
            <div className="col-span-2">
              <span className="text-nc-gray">Rincian Kebutuhan:</span>
              <p className="mt-0.5 text-nc-navy/90 bg-nc-bg p-3 rounded-xl border border-nc-border leading-relaxed">
                {request.description}
              </p>
            </div>
          </div>
        </Card>

        {/* Parent Incident Card */}
        {request.incidentId && (
          <Card className="border border-nc-border p-4 shadow-xs flex items-center justify-between text-left">
            <div>
              <span className="text-[11px] text-nc-gray block">Terkait Kasus Bencana:</span>
              <span className="font-bold text-xs text-nc-navy font-mono">{request.incidentId}</span>
            </div>

            <Link href={`/app/incidents/${request.incidentId}`}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Lihat Posko Bencana
              </Button>
            </Link>
          </Card>
        )}

        {/* Action Error if any */}
        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Receiver Confirmation CTA if Delivered */}
        {isRequester && request.status === "DELIVERED" && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <h4 className="font-bold text-sm">Bantuan Telah Tiba di Posko Anda</h4>
            </div>
            <p className="text-xs text-emerald-900/90 leading-relaxed">
              Mohon konfirmasikan bahwa paket logistik telah diterima dengan baik di lokasi untuk memperbarui linimasa transparansi.
            </p>

            <Button
              variant="primary"
              size="md"
              className="w-full justify-center bg-emerald-600 hover:bg-emerald-700"
              isLoading={isConfirming}
              onClick={async () => {
                setIsConfirming(true);
                setActionError(null);
                try {
                  await confirmReceived(request.id, { id: userId, name: user?.name || "Pemohon" });
                  await refreshRequests();
                  await refreshTimeline();
                } catch (err: unknown) {
                  setActionError(err instanceof Error ? err.message : "Gagal konfirmasi.");
                } finally {
                  setIsConfirming(false);
                }
              }}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Konfirmasi Bantuan Diterima
            </Button>
          </div>
        )}

        {/* Tracking Timeline */}
        <div className="rounded-2xl border border-nc-border bg-nc-surface p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-nc-border pb-3">
            <h4 className="text-xs font-bold text-nc-navy uppercase tracking-wider">
              Linimasa Perjalanan Logistik
            </h4>
            <span className="text-[11px] text-nc-gray font-medium">
              {timeline.length} Tahap
            </span>
          </div>

          <AidTrackingTimeline timeline={timeline} isLoading={isTimelineLoading} />
        </div>
      </div>
    </MobileShell>
  );
}
