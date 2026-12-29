"use client";

import React, { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/feedback/Toast";
import { usePartners } from "@/features/partners/hooks/usePartners";
import { volunteersRepository } from "@/features/volunteers/repositories";
import { incidentsRepository } from "@/features/incidents/repositories";
import {
  VolunteerOpportunity,
  VolunteerApplication,
} from "@/types/volunteers";
import { Incident } from "@/types/incidents";
import {
  Users,
  Calendar,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
  Send,
  ExternalLink,
  Clock,
  Briefcase,
  AlertCircle,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PartnerVolunteerCoordinationPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const targetId = resolvedParams.id;

  const { hasPermission, isInScope, user } = useAuth();
  const { assignments: partnerAssignments } = usePartners();
  const { success } = useToast();

  const [opportunity, setOpportunity] = useState<VolunteerOpportunity | null>(null);
  const [incident, setIncident] = useState<Incident | null>(null);
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Coordination Modal State
  const [isMobilizeModalOpen, setIsMobilizeModalOpen] = useState(false);
  const [kloterTeamName, setKloterTeamName] = useState("");
  const [kloterCoordinatorPhone, setKloterCoordinatorPhone] = useState("");
  const [kloterNotes, setKloterNotes] = useState("");
  const [isSubmittingMobilize, setIsSubmittingMobilize] = useState(false);
  const [mobilizedSuccess, setMobilizedSuccess] = useState(false);

  // Partner Activity Update Form
  const [partnerUpdateTitle, setPartnerUpdateTitle] = useState("");
  const [partnerUpdateContent, setPartnerUpdateContent] = useState("");
  const [partnerUpdateDocUrl, setPartnerUpdateDocUrl] = useState("");
  const [isSubmittingPartnerUpdate, setIsSubmittingPartnerUpdate] = useState(false);

  const canVolunteer = hasPermission("partner.volunteer") || hasPermission("volunteer.manage");

  const loadData = useCallback(async (idToLoad: string) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      // 1. Try resolving opportunity by direct opportunity ID
      let opp = await volunteersRepository.getOpportunityById(idToLoad);

      // 2. Fallback: try finding by incident ID or search in all opportunities
      if (!opp) {
        const allOpps = await volunteersRepository.getOpportunities();
        opp =
          allOpps.find(
            (o) =>
              o.id.toLowerCase() === idToLoad.toLowerCase() ||
              o.incidentId.toLowerCase() === idToLoad.toLowerCase()
          ) || null;
      }

      if (!opp) {
        setLoadError("Posisi relawan / kloter tidak ditemukan.");
        setIsLoading(false);
        return;
      }

      setOpportunity(opp);

      // Default modal initial fields
      setKloterTeamName(`Kloter Mitra ${opp.taskCategory} - ${opp.location.split(" ")[0] || "Posko"}`);
      setKloterCoordinatorPhone(user?.phone || "08123456789");

      // 3. Load incident and applications in parallel
      const [inc, apps] = await Promise.all([
        incidentsRepository.getIncidentById(opp.incidentId),
        volunteersRepository.getApplications({ opportunityId: opp.id }),
      ]);

      setIncident(inc || null);
      setApplications(apps);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : "Gagal memuat data koordinasi kloter.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.phone]);

  useEffect(() => {
    if (targetId) {
      loadData(targetId);
    }
  }, [targetId, loadData]);

  if (!canVolunteer) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Portal Mitra", href: "/partner" },
          { label: "Dukungan Relawan", href: "/partner/volunteers" },
          { label: "Koordinasi Kloter" },
        ]}
      >
        <div className="py-12">
          <PermissionDenied
            title="Izin Diperlukan (partner.volunteer)"
            description="Organisasi mitra Anda belum memiliki hak akses koordinasi kloter relawan lapangan. Hubungi Petugas Komando untuk permohonan wewenang."
          />
        </div>
      </DashboardShell>
    );
  }

  if (isLoading) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Portal Mitra", href: "/partner" },
          { label: "Dukungan Relawan", href: "/partner/volunteers" },
          { label: "Memuat..." },
        ]}
      >
        <div className="space-y-4 max-w-6xl mx-auto py-6">
          <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="h-24 rounded-2xl bg-nc-navy/5 animate-pulse" />
            <div className="h-24 rounded-2xl bg-nc-navy/5 animate-pulse" />
            <div className="h-24 rounded-2xl bg-nc-navy/5 animate-pulse" />
            <div className="h-24 rounded-2xl bg-nc-navy/5 animate-pulse" />
          </div>
          <div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />
        </div>
      </DashboardShell>
    );
  }

  if (loadError || !opportunity) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Portal Mitra", href: "/partner" },
          { label: "Dukungan Relawan", href: "/partner/volunteers" },
          { label: "Tidak Ditemukan" },
        ]}
      >
        <Card className="max-w-2xl mx-auto my-12 border border-red-200 bg-red-50 p-8 text-center text-xs text-red-800 space-y-3">
          <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
          <h2 className="text-base font-bold text-nc-navy">Peluang Relawan Tidak Ditemukan</h2>
          <p className="text-nc-gray">
            {loadError || "Posisi relawan yang ingin dikoordinasikan tidak terdaftar atau telah ditutup."}
          </p>
          <div className="pt-2">
            <Link href="/partner/volunteers">
              <Button size="sm" variant="outline">
                Kembali ke Daftar Relawan
              </Button>
            </Link>
          </div>
        </Card>
      </DashboardShell>
    );
  }

  // Scope & Assignment Guard: Allow if partner has assignment on this incident OR incident is within partner scope
  const hasAssignment = partnerAssignments.some(
    (a) => a.incidentId === opportunity.incidentId
  );
  const inScope = incident
    ? isInScope(incident.scope)
    : isInScope({ type: "incident", id: opportunity.incidentId, name: opportunity.incidentTitle });

  if (!hasAssignment && !inScope) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Portal Mitra", href: "/partner" },
          { label: "Dukungan Relawan", href: "/partner/volunteers" },
          { label: "Akses Ditolak" },
        ]}
      >
        <Card className="max-w-2xl mx-auto my-12 border border-red-200 bg-red-50 p-8 text-center text-xs text-red-800 space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
          <h2 className="text-base font-bold text-nc-navy">Akses Kloter Di Luar Penugasan</h2>
          <p className="text-nc-gray">
            Organisasi Anda tidak memiliki mandat koordinasi relawan aktif untuk kasus insiden {opportunity.incidentId}.
          </p>
          <div className="pt-2">
            <Link href="/partner/volunteers">
              <Button size="sm" variant="outline">
                Kembali ke Daftar Relawan
              </Button>
            </Link>
          </div>
        </Card>
      </DashboardShell>
    );
  }

  const fulfillmentPercentage =
    opportunity.quantityNeeded > 0
      ? Math.min(100, Math.round((opportunity.quantityApproved / opportunity.quantityNeeded) * 100))
      : 0;

  const handleMobilizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingMobilize(true);

    setTimeout(() => {
      setIsSubmittingMobilize(false);
      setMobilizedSuccess(true);
      setIsMobilizeModalOpen(false);
      success(
        `Kloter relawan '${kloterTeamName}' berhasil dimobilisasi ke posko ${opportunity.location}.`,
        "Mobilisasi Berhasil Dikoordinasikan"
      );
    }, 600);
  };

  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Portal Mitra", href: "/partner" },
        { label: "Dukungan Relawan", href: "/partner/volunteers" },
        { label: opportunity.taskTitle },
      ]}
    >
      <div className="space-y-6 text-left max-w-6xl mx-auto pb-16">
        {/* Navigation & Header */}
        <div>
          <Link
            href="/partner/volunteers"
            className="inline-flex items-center text-xs font-bold text-nc-navy/70 hover:text-nc-blue-600 mb-3 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Kembali ke Daftar Dukungan Relawan
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-nc-border pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-nc-navy border border-slate-200">
                  {opportunity.incidentId}
                </span>
                <Badge variant="purple" size="sm">
                  {opportunity.taskCategory}
                </Badge>
                <Badge variant={opportunity.status === "OPEN" ? "green" : "outline"} size="sm">
                  Status: {opportunity.status === "OPEN" ? "Buka Pendaftaran" : "Kloter Terpenuhi"}
                </Badge>
                {incident && (
                  <Badge variant={incident.priority === "Critical" ? "pink" : "blue"} size="sm">
                    Prioritas {incident.priority}
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-nc-navy tracking-tight">
                {opportunity.taskTitle}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-nc-gray max-w-3xl leading-relaxed">
                {opportunity.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                onClick={() => setIsMobilizeModalOpen(true)}
                className="bg-nc-blue-600 hover:bg-nc-blue-700 text-white text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Koordinasikan & Mobilisasi Kloter</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Incident Context Banner */}
        {incident && (
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 p-3.5 text-xs text-nc-navy flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <span className="p-1.5 bg-blue-100 rounded-lg text-nc-blue-700 shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <p className="font-bold">
                  Bencana Terkait: {incident.title} ({incident.disasterType})
                </p>
                <p className="text-nc-gray text-[11px] mt-0.5">{incident.address}</p>
              </div>
            </div>
            <Link
              href={`/partner/incidents/${incident.id}`}
              className="text-nc-blue-700 font-bold hover:underline shrink-0 flex items-center gap-1 text-[11px]"
            >
              <span>Lihat Detail Kasus Insiden</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Mobilized Success Banner */}
        {mobilizedSuccess && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-sm">Kloter Relawan Berhasil Dikoordinasikan!</p>
                <p className="text-emerald-700 mt-0.5">
                  Surat tugas kloter telah dicatat dan tim relawan terdaftar telah dialokasikan ke posko lapangan {opportunity.location}.
                </p>
              </div>
            </div>
            <Badge variant="green" size="sm">Siap Berangkat</Badge>
          </div>
        )}

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
            <span className="text-[11px] font-bold text-nc-gray uppercase tracking-wider block mb-1">
              Kebutuhan Kuota
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-nc-navy">{opportunity.quantityNeeded}</span>
              <span className="text-xs text-nc-gray">Orang</span>
            </div>
            <span className="text-[10px] text-nc-gray mt-1 block">Target personel kloter</span>
          </Card>

          <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
            <span className="text-[11px] font-bold text-nc-gray uppercase tracking-wider block mb-1">
              Kloter Terisi (Disetujui)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-emerald-600">{opportunity.quantityApproved}</span>
              <span className="text-xs text-nc-gray">/ {opportunity.quantityNeeded}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${fulfillmentPercentage}%` }}
              />
            </div>
          </Card>

          <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
            <span className="text-[11px] font-bold text-nc-gray uppercase tracking-wider block mb-1">
              Pendaftar Masuk
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-nc-blue-600">{opportunity.quantityApplied}</span>
              <span className="text-xs text-nc-gray">Warga</span>
            </div>
            <span className="text-[10px] text-nc-gray mt-1 block">Telah diverifikasi identitas</span>
          </Card>

          <Card className="p-4 rounded-2xl border border-nc-border bg-white shadow-2xs">
            <span className="text-[11px] font-bold text-nc-gray uppercase tracking-wider block mb-1">
              Jadwal Operasi
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-nc-navy mt-1">
              <Calendar className="w-3.5 h-3.5 text-nc-blue-500" />
              <span>{new Date(opportunity.scheduleStartDate).toLocaleDateString("id-ID")}</span>
            </div>
            <span className="text-[10px] text-nc-gray mt-1 block">
              Hingga {new Date(opportunity.scheduleEndDate).toLocaleDateString("id-ID")}
            </span>
          </Card>
        </div>

        {/* Operational Mandate & Guidelines */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
              <div className="border-b border-nc-border/70 pb-3 flex items-center justify-between">
                <h3 className="font-bold text-sm text-nc-navy flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-nc-blue-600" />
                  <span>Mandat Lapangan & Keahlian Relawan</span>
                </h3>
                <span className="text-xs text-nc-gray font-mono">{opportunity.id}</span>
              </div>

              <div>
                <p className="text-xs font-bold text-nc-navy mb-2">Keahlian Khusus yang Diperlukan:</p>
                <div className="flex flex-wrap gap-1.5">
                  {opportunity.requiredSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-nc-navy"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1.5">
                  <span className="font-bold text-nc-navy flex items-center gap-1.5 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-nc-blue-600" /> Lokasi Tugas & Penempatan
                  </span>
                  <p className="text-nc-gray leading-relaxed">{opportunity.location}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1.5">
                  <span className="font-bold text-nc-navy flex items-center gap-1.5 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-nc-blue-600" /> Masa Tugas Lapangan
                  </span>
                  <p className="text-nc-gray leading-relaxed">
                    {new Date(opportunity.scheduleStartDate).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {opportunity.instructions && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                  <p className="font-bold text-nc-navy text-[11px]">Instruksi Khusus Koordinator:</p>
                  <p className="text-nc-gray leading-relaxed">{opportunity.instructions}</p>
                </div>
              )}

              {opportunity.safetyGuidelines && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/60 text-xs space-y-1">
                  <p className="font-bold text-amber-900 text-[11px] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Panduan Keselamatan & SOP:
                  </p>
                  <p className="text-amber-800 leading-relaxed">{opportunity.safetyGuidelines}</p>
                </div>
              )}
            </Card>

            {/* Volunteer Roster Table */}
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-nc-border/70 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-nc-navy flex items-center gap-2">
                    <Users className="w-4 h-4 text-nc-blue-600" />
                    <span>Daftar Relawan & Personel Kloter Terdaftar</span>
                  </h3>
                  <p className="text-[11px] text-nc-gray mt-0.5">
                    Relawan warga yang telah disetujui untuk formasi kloter ini
                  </p>
                </div>
                <Badge variant="blue" size="sm">
                  {applications.length} Pendaftar
                </Badge>
              </div>

              {applications.length === 0 ? (
                <div className="py-8 text-center text-xs text-nc-gray space-y-1">
                  <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-bold text-nc-navy">Belum ada relawan yang terdaftar pada formasi ini.</p>
                  <p className="max-w-md mx-auto text-[11px]">
                    Warga dapat mendaftar melalui portal relawan NusaCare. Begitu diverifikasi, nama mereka akan tampil pada daftar ini.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                        <th className="py-2.5">Relawan</th>
                        <th className="py-2.5">Kontak</th>
                        <th className="py-2.5">Keahlian</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {applications.map((app) => (
                        <tr key={app.id} className="text-slate-700">
                          <td className="py-2.5">
                            <p className="font-bold text-nc-navy">{app.userName}</p>
                            <span className="text-[10px] text-slate-400 font-mono">{app.id}</span>
                          </td>
                          <td className="py-2.5">
                            <p className="text-[11px]">{app.userEmail}</p>
                            {app.userPhone && <p className="text-[10px] text-slate-400">{app.userPhone}</p>}
                          </td>
                          <td className="py-2.5">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {app.profileSnapshot?.skills?.slice(0, 2).map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5">
                            <Badge
                              variant={
                                app.status === "APPROVED"
                                  ? "green"
                                  : app.status === "REJECTED"
                                  ? "pink"
                                  : "warning"
                              }
                              size="sm"
                            >
                              {app.status === "APPROVED" ? "Disetujui" : app.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column: Coordination Action & Dispatch Panel */}
          <div className="space-y-6">
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-4">
              <div className="border-b border-nc-border/70 pb-3">
                <h3 className="font-bold text-sm text-nc-navy flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Kesiapan Mobilisasi Kloter</span>
                </h3>
                <p className="text-[11px] text-nc-gray mt-0.5">
                  Protokol komando kemitraan resmi
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">
                    Penanggung Jawab Mitra
                  </span>
                  <p className="font-bold text-nc-navy">{user?.name || "Koordinator Lapangan Mitra"}</p>
                  <p className="text-nc-gray text-[11px]">{user?.email}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">
                    Status Kuota Formasi
                  </span>
                  <div className="flex items-center justify-between font-bold text-nc-navy">
                    <span>{opportunity.quantityApproved} dari {opportunity.quantityNeeded} Orang</span>
                    <span className="text-emerald-600">{fulfillmentPercentage}%</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Links Card */}
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-3">
              <h4 className="font-bold text-xs text-nc-navy uppercase tracking-wider">
                Laporkan Perkembangan Kegiatan
              </h4>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!partnerUpdateTitle.trim() || !partnerUpdateContent.trim()) return;
                  try {
                    setIsSubmittingPartnerUpdate(true);
                    await volunteersRepository.addUpdate(
                      {
                        campaignId: opportunity.campaignId,
                        opportunityId: opportunity.id,
                        title: partnerUpdateTitle.trim(),
                        content: partnerUpdateContent.trim(),
                        documentationUrls: partnerUpdateDocUrl.trim()
                          ? [partnerUpdateDocUrl.trim()]
                          : [],
                      },
                      {
                        id: user?.id || "partner-1",
                        name: user?.name || "Mitra Lapangan",
                        role: "partner",
                      }
                    );
                    setPartnerUpdateTitle("");
                    setPartnerUpdateContent("");
                    setPartnerUpdateDocUrl("");
                    success(
                      "Perkembangan dan dokumentasi kegiatan relawan berhasil diperbarui.",
                      "Pembaruan Terkirim"
                    );
                  } finally {
                    setIsSubmittingPartnerUpdate(false);
                  }
                }}
                className="space-y-2.5 text-xs"
              >
                <Input
                  placeholder="Judul perkembangan kegiatan"
                  value={partnerUpdateTitle}
                  onChange={(e) => setPartnerUpdateTitle(e.target.value)}
                  required
                />
                <Textarea
                  placeholder="Deskripsikan progres lapangan kloter..."
                  value={partnerUpdateContent}
                  onChange={(e) => setPartnerUpdateContent(e.target.value)}
                  rows={2}
                  required
                />
                <Input
                  placeholder="URL foto dokumentasi (opsional)"
                  value={partnerUpdateDocUrl}
                  onChange={(e) => setPartnerUpdateDocUrl(e.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmittingPartnerUpdate}
                >
                  Simpan Perkembangan
                </Button>
              </form>
            </Card>

            {/* Quick Links Card */}
            <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-2xs space-y-3">
              <h4 className="font-bold text-xs text-nc-navy uppercase tracking-wider">
                Akses Terkait
              </h4>
              <div className="space-y-2 text-xs">
                <Link
                  href="/partner/incidents"
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors font-medium text-nc-navy"
                >
                  <span>Daftar Seluruh Insiden Ditugaskan</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link
                  href="/partner/field-updates"
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors font-medium text-nc-navy"
                >
                  <span>Kirim Laporan Situasi Posko Lapangan</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Mobilize Kloter Modal */}
      <Modal
        isOpen={isMobilizeModalOpen}
        onClose={() => setIsMobilizeModalOpen(false)}
        title="Koordinasi & Mobilisasi Kloter Relawan"
        description={`Kirim instruksi penugasan resmi untuk kloter '${opportunity.taskTitle}' di ${opportunity.location}.`}
        size="md"
      >
        <form onSubmit={handleMobilizeSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-nc-navy mb-1">
              Nama Regu / Kloter Relawan <span className="text-red-500">*</span>
            </label>
            <Input
              value={kloterTeamName}
              onChange={(e) => setKloterTeamName(e.target.value)}
              placeholder="Contoh: Kloter Medis PMI Regu 1"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-nc-navy mb-1">
              Nomor Kontak Koordinator Lapangan <span className="text-red-500">*</span>
            </label>
            <Input
              value={kloterCoordinatorPhone}
              onChange={(e) => setKloterCoordinatorPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-nc-navy mb-1">
              Catatan Instruksi Kloter / Perlengkapan Bawaan
            </label>
            <Textarea
              value={kloterNotes}
              onChange={(e) => setKloterNotes(e.target.value)}
              placeholder="Sebutkan arahan kumpul, titik posko, dan perlengkapan APD..."
              rows={3}
            />
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-nc-gray">
            <p className="font-bold text-nc-navy mb-0.5">Konfirmasi Tanggung Jawab Mitra:</p>
            <p>
              Dengan memobilisasi kloter ini, mitra menyatakan telah membekali personel dengan protokol keselamatan yang berlaku sesuai mandat resmi NusaCare.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsMobilizeModalOpen(false)}
              disabled={isSubmittingMobilize}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-nc-blue-600 hover:bg-nc-blue-700 text-white font-bold"
              disabled={isSubmittingMobilize}
            >
              {isSubmittingMobilize ? "Memproses..." : "Konfirmasi & Mobilisasi"}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
