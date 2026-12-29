"use client";

import React, { useState, useEffect } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { aidRepository } from "@/features/aid/repositories";
import { AidRequest, AidTrackingEvent, AidTrackingStatus } from "@/types/aid";
import {
  PackageCheck,
  MapPin,
  ShieldCheck,
  Clock,
} from "lucide-react";

export default function PartnerAidDistributionPage() {
  const { user, hasPermission, isInScope } = useAuth();
  const { requests, isLoading, refresh, startDelivery, deliver } = useAidRequests();

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [eventNote, setEventNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eventsMap, setEventsMap] = useState<Record<string, AidTrackingEvent[]>>({});

  const canDistribute = hasPermission("partner.distribution") || hasPermission("aid.manage");

  // Load tracking events for all visible requests
  useEffect(() => {
    async function loadEvents() {
      const map: Record<string, AidTrackingEvent[]> = {};
      for (const req of requests) {
        try {
          const events = await aidRepository.getTrackingTimeline(req.id);
          map[req.id] = events;
        } catch {
          // ignore error for single timeline
        }
      }
      setEventsMap(map);
    }
    if (requests.length > 0) {
      loadEvents();
    }
  }, [requests]);

  if (!canDistribute) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Penyaluran Bantuan" }]}>
        <div className="py-12">
          <PermissionDenied
            title="Izin Diperlukan (partner.distribution)"
            description="Organisasi mitra Anda belum memiliki wewenang penyaluran bantuan logistik darurat. Akses modul ini dibatasi sesuai mandat penugasan."
          />
        </div>
      </DashboardShell>
    );
  }

  // Filter scoped aid requests for Partner
  const scopedRequests = requests.filter((req: AidRequest) => {
    return isInScope({ type: "regency", name: req.location });
  });

  const handleUpdateStatus = async (req: AidRequest, status: AidTrackingStatus) => {
    if (!eventNote) return;
    setIsSubmitting(true);
    try {
      const actor = { id: user?.id || "partner-01", name: user?.name || "Mitra Operasional Lapangan" };

      await aidRepository.addTrackingEvent(
        {
          aidRequestId: req.id,
          incidentId: req.incidentId,
          eventLabel: status === "DELIVERED" ? "Bantuan Diserahkan di Posko" : "Armada Dalam Pengiriman",
          status,
          note: eventNote,
          location: "Posko Wilayah",
        },
        actor
      );

      if (status === "IN_TRANSIT") {
        await startDelivery(req.id, actor);
      } else if (status === "DELIVERED") {
        await deliver(req.id, undefined, actor);
      }

      await refresh();
      const updatedEvents = await aidRepository.getTrackingTimeline(req.id);
      setEventsMap((prev) => ({ ...prev, [req.id]: updatedEvents }));

      setEventNote("");
      setSelectedRequestId(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Penyaluran Bantuan & Logistik" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <PackageCheck className="h-6 w-6 text-nc-pink-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Penyaluran Bantuan & Distribusi Logistik
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Pencatatan pergerakan armada logistik, verifikasi penerimaan paket bantuan, dan dokumentasi bukti serah terima di lapangan.
          </p>
        </div>

        {/* Recipient Privacy & Mandate Alert */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-pink-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Kepatuhan Privasi Penerima Manfaat</p>
            <p className="text-nc-gray mt-0.5">
              Identitas penerima bantuan (warga/pengungsi) dilindungi protokol privasi NusaCare. Dokumentasi foto serah terima wajib menghormati martabat penerima dan hanya digunakan untuk audit kepatuhan bantuan.
            </p>
          </div>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-nc-navy">Daftar Paket Distribusi Wilayah Tugas</h2>
            <Badge variant="pink" size="sm">
              {scopedRequests.length} Paket Bantuan
            </Badge>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="py-12 text-center text-xs text-nc-gray">
                Memuat alokasi paket bantuan...
              </CardContent>
            </Card>
          ) : scopedRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-xs text-nc-gray">
                Tidak ada alokasi paket bantuan aktif di wilayah tugas Anda saat ini.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {scopedRequests.map((req: AidRequest) => {
                const reqEvents = eventsMap[req.id] || [];
                const latestEvent = reqEvents[reqEvents.length - 1];

                return (
                  <Card key={req.id} className="border border-nc-border shadow-xs">
                    <CardHeader className="pb-3 border-b border-nc-border/70 flex flex-row items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-nc-navy">{req.id}</span>
                        <CardTitle className="text-sm font-bold text-nc-navy mt-0.5">
                          {req.category} ({req.quantity} {req.unit})
                        </CardTitle>
                      </div>
                      <Badge
                        variant={
                          req.status === "DELIVERED" || req.status === "RECEIVED"
                            ? "green"
                            : req.status === "IN_DELIVERY"
                            ? "blue"
                            : "purple"
                        }
                        size="sm"
                      >
                        {req.status}
                      </Badge>
                    </CardHeader>

                    <CardContent className="pt-3.5 space-y-3">
                      <div className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-lg">
                        <div className="flex items-center gap-1.5 text-nc-navy">
                          <MapPin className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" />
                          <span className="truncate">{req.location}</span>
                        </div>
                        <p className="text-[11px] text-nc-gray pl-5">
                          Pemohon: {req.requesterName ? req.requesterName.slice(0, 3) + "***" : "Warga"} (Privasi terlindungi)
                        </p>
                      </div>

                      {latestEvent && (
                        <div className="text-[11px] border-l-2 border-nc-blue-500 pl-2.5 py-0.5 space-y-0.5">
                          <p className="font-bold text-nc-navy">Update Terakhir: {latestEvent.status}</p>
                          <p className="text-nc-gray">{latestEvent.note}</p>
                          <p className="text-[10px] text-nc-gray">
                            {new Date(latestEvent.timestamp).toLocaleString("id-ID")}
                          </p>
                        </div>
                      )}

                      {/* Update Action */}
                      <div className="pt-2 border-t border-nc-border/60">
                        {selectedRequestId === req.id ? (
                          <div className="space-y-2.5 bg-slate-50 p-3 rounded-lg border border-nc-border">
                            <p className="text-xs font-bold text-nc-navy">Catat Perkembangan Penyaluran</p>
                            <textarea
                              value={eventNote}
                              onChange={(e) => setEventNote(e.target.value)}
                              placeholder="Masukkan catatan posisi armada / serah terima..."
                              className="w-full text-xs border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-pink-500"
                              rows={2}
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="primary"
                                disabled={isSubmitting || !eventNote}
                                onClick={() => handleUpdateStatus(req, "IN_TRANSIT")}
                                className="text-xs"
                              >
                                Tandai Dalam Pengantaran
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isSubmitting || !eventNote}
                                onClick={() => handleUpdateStatus(req, "DELIVERED")}
                                className="text-xs"
                              >
                                Tandai Tiba di Posko
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedRequestId(null)}
                                className="text-xs"
                              >
                                Batal
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-nc-gray flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Tanggal: {new Date(req.submittedAt).toLocaleDateString("id-ID")}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedRequestId(req.id);
                                setEventNote("");
                              }}
                              className="text-xs"
                            >
                              Perbarui Status Distribusi
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
