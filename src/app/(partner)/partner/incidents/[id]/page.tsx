"use client";

import React, { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { useFieldOperations } from "@/features/field-operations/hooks/useFieldOperations";
import {
  MapPin,
  Calendar,
  ClipboardList,
  FileCheck,
  Share2,
  ArrowLeft,
  ShieldAlert,
} from "lucide-react";

interface PartnerIncidentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function PartnerIncidentDetailPage({ params }: PartnerIncidentDetailPageProps) {
  const { id } = use(params);
  const { isInScope } = useAuth();
  const { allIncidents } = useIncidents();
  const { assignments } = usePartners();
  const { tasks: fieldTasks } = useFieldOperations({ incidentId: id });

  const incident = allIncidents.find((i) => i.id === id);

  if (!incident) {
    return notFound();
  }

  // --- Strict Governance & Scope Guard ---
  // Section 13: Partner can open Incident Detail only within:
  // - assignment OR permitted scope AND required permission.
  // Partner assigned to Incident A -> ALLOW
  // Partner not assigned to Incident B -> DENY if outside scope.
  const hasAssignment = assignments.some(
    (a) => a.incidentId === id && (a.status === "ASSIGNED" || a.status === "IN_PROGRESS" || a.status === "COMPLETED")
  );
  const inScope = isInScope(incident.scope);

  if (!hasAssignment && !inScope) {
    return (
      <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: incident.id }]}>
        <div className="py-12">
          <PermissionDenied
            title="Akses Kasus Ditolak (Di Luar Penugasan Mitra)"
            description={`Organisasi mitra Anda tidak memiliki surat tugas aktif maupun wewenang wilayah untuk kasus '${incident.title}' (${incident.scope.name}). Hak akses operasional dibatasi hanya untuk kasus yang secara resmi ditugaskan.`}
          />
        </div>
      </DashboardShell>
    );
  }

  const incidentAssignments = assignments.filter((a) => a.incidentId === id);

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Portal Mitra", href: "/partner" },
        { label: "Insiden Ditugaskan", href: "/partner/incidents" },
        { label: incident.id },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        {/* Header Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/partner/incidents"
              className="inline-flex items-center text-xs font-bold text-nc-navy/70 hover:text-nc-pink-500 mb-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Kembali ke Daftar Insiden
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-nc-navy">{incident.id}</span>
              <Badge variant="blue" size="sm">
                {incident.disasterType}
              </Badge>
              <Badge variant={incident.priority === "Critical" ? "pink" : "purple"} size="sm">
                Prioritas: {incident.priority}
              </Badge>
              <Badge variant="green" size="sm">
                Status: {incident.status}
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold text-nc-navy mt-1 tracking-tight">
              {incident.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/partner/field-updates">
              <Button size="sm" variant="outline" className="flex items-center gap-1.5 text-xs">
                <Share2 className="h-3.5 w-3.5 text-nc-pink-500" /> Kirim Update Lapangan
              </Button>
            </Link>
          </div>
        </div>

        {/* Governance Notice */}
        <div className="bg-nc-blue-500/10 border border-nc-blue-500/30 rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-nc-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Akses Penugasan Mitra Resmi</p>
            <p className="text-nc-gray mt-0.5">
              Anda mengakses lembar insiden ini berdasarkan penugasan operasional kemitraan. Seluruh catatan observasi, laporan distribusi logistik, dan data lapangan akan terintegrasi dalam timeline resmi NusaCare setelah peninjauan komando operasional.
            </p>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Incident Context */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy">
                  Gambaran Umum Bencana
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <p className="text-sm text-nc-navy leading-relaxed">{incident.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-50 p-3 rounded-lg flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-nc-pink-500 shrink-0" />
                    <div>
                      <p className="text-[11px] text-nc-gray">Lokasi & Scope</p>
                      <p className="text-xs font-bold text-nc-navy truncate">{incident.address}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-nc-blue-500 shrink-0" />
                    <div>
                      <p className="text-[11px] text-nc-gray">Waktu Kejadian</p>
                      <p className="text-xs font-bold text-nc-navy">
                        {new Date(incident.occurredAt).toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-nc-navy mb-2">Dampak Teridentifikasi</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {incident.impacts.map((imp, idx) => (
                      <Badge key={idx} variant="default" size="sm">
                        {imp}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Field Tasks assigned for this incident */}
            <Card>
              <CardHeader className="pb-3 border-b border-nc-border flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-nc-navy flex items-center gap-1.5">
                  <ClipboardList className="h-4 w-4 text-nc-purple-500" /> Tugas Lapangan (Field Operations)
                </CardTitle>
                <Badge variant="purple" size="sm">
                  {fieldTasks.length} Tugas
                </Badge>
              </CardHeader>
              <CardContent className="pt-4">
                {fieldTasks.length === 0 ? (
                  <p className="text-xs text-nc-gray py-4 text-center">
                    Belum ada penugasan tugas teknis lapangan untuk kasus ini.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {fieldTasks.map((t) => (
                      <div
                        key={t.id}
                        className="border border-nc-border rounded-xl p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-nc-navy">{t.id}</span>
                            <Badge variant="blue" size="sm">
                              {t.taskType}
                            </Badge>
                            <Badge
                              variant={
                                t.status === "REVIEWED"
                                  ? "green"
                                  : t.status === "SUBMITTED"
                                  ? "purple"
                                  : "default"
                              }
                              size="sm"
                            >
                              {t.status}
                            </Badge>
                          </div>
                          <p className="text-xs font-bold text-nc-navy mt-1">{t.title}</p>
                          <p className="text-[11px] text-nc-gray mt-0.5">{t.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Active Partner Mandates */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-sm font-bold text-nc-navy flex items-center gap-1.5">
                  <FileCheck className="h-4 w-4 text-nc-pink-500" /> Penugasan Mitra Aktif
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {incidentAssignments.length === 0 ? (
                  <p className="text-xs text-nc-gray py-3 text-center">
                    Tidak ada surat tugas spesifik yang tercatat. Akses dibuka melalui wewenang wilayah ({incident.scope.name}).
                  </p>
                ) : (
                  incidentAssignments.map((a) => (
                    <div key={a.id} className="border border-nc-border/80 rounded-lg p-3 bg-slate-50/60">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-nc-navy">{a.id}</span>
                        <Badge variant="purple" size="sm">
                          {a.status}
                        </Badge>
                      </div>
                      <p className="text-xs font-bold text-nc-navy mt-1">Jenis: {a.taskType}</p>
                      <p className="text-[11px] text-nc-gray mt-0.5">{a.notes || "Sesuai SOP penugasan mitra"}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-sm font-bold text-nc-navy">
                  Kontak Komando Darurat
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-2 text-xs text-nc-navy">
                <p>
                  <span className="text-nc-gray">Petugas Penanggung Jawab:</span>{" "}
                  <strong>{incident.responsibleOfficer.name}</strong>
                </p>
                <p>
                  <span className="text-nc-gray">Email Resmi:</span>{" "}
                  <code>{incident.responsibleOfficer.email}</code>
                </p>
                <p>
                  <span className="text-nc-gray">Scope Wilayah:</span>{" "}
                  <Badge variant="default" size="sm">{incident.scope.name}</Badge>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
