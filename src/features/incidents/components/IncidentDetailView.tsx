"use client";

import React, { useState, useEffect } from "react";
import { Incident, IncidentStatus } from "@/types/incidents";
import { incidentsRepository } from "../repositories";
import { useAuth } from "@/lib/auth/AuthContext";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Timeline } from "@/components/ui/Timeline";
import { EvidencePoolView } from "@/features/reports/components/EvidencePoolView";
import { AssessmentForm } from "@/features/assessments/components/AssessmentForm";
import { AssessmentHistoryModal } from "@/features/assessments/components/AssessmentHistoryModal";
import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { FundManagementPanel } from "@/features/donations/components/FundManagementPanel";
import { useVolunteerOpportunities } from "@/features/volunteers/hooks/useVolunteers";
import { VolunteerOpportunityCard } from "@/features/volunteers/components/VolunteerOpportunityCard";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { useOfficialUpdates } from "@/features/incidents/hooks/useOfficialUpdates";
import { AidRequestCard } from "@/features/aid/components/AidRequestCard";
import { AidDetailModal } from "@/features/aid/components/AidDetailModal";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { CreateOfficialUpdateModal } from "@/features/incidents/components/CreateOfficialUpdateModal";
import { AidRequest } from "@/types/aid";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { IncidentDiscussionTab } from "@/features/forum/components/IncidentDiscussionTab";
import { SmartPriorityWidget } from "@/features/smart-engine/components/SmartPriorityWidget";
import {
  MapPin,
  Calendar,
  Layers,
  ClipboardCheck,
  Heart,
  Users,
  Package,
  Radio,
  MessagesSquare,
  History,
  ShieldAlert,
  PlusCircle,
  Clock,
} from "lucide-react";

interface IncidentDetailViewProps {
  incident: Incident;
  viewMode?: "user" | "officer" | "partner";
  onStatusChange?: (newStatus: IncidentStatus) => Promise<unknown> | void;
}

export function IncidentDetailView({ incident, viewMode = "user", onStatusChange }: IncidentDetailViewProps) {
  const { role, hasPermission, isInScope } = useAuth();
  const effectiveMode = viewMode || (role === "officer" ? "officer" : role === "partner" ? "partner" : "user");

  const [currentIncident, setCurrentIncident] = useState<Incident>(incident);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    setCurrentIncident(incident);
  }, [incident]);

  const handleStatusTransition = async (newStatus: IncidentStatus) => {
    setIsUpdatingStatus(true);
    try {
      if (onStatusChange) {
        await onStatusChange(newStatus);
      } else {
        const updated = await incidentsRepository.updateIncidentStatus(currentIncident.id, newStatus);
        setCurrentIncident(updated);
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Determine active tab
  const [activeTab, setActiveTab] = useState("overview");
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Hook for Assessment
  const { assessment, refresh: refreshAssessment } = useAssessment(incident.id);

  // Hooks for Phase 2: Donations and Volunteers
  const { campaigns: donationCampaigns } = useDonationCampaigns();
  const incidentDonationCampaigns = donationCampaigns.filter(
    (c) => c.incidentId === incident.id
  );

  const { opportunities: volunteerOpportunities } = useVolunteerOpportunities();
  const incidentOpportunities = volunteerOpportunities.filter(
    (o) => o.incidentId === incident.id
  );

  // Phase 3: Aid Requests & Official Updates
  const {
    requests: incidentAidRequests,
    isLoading: isAidLoading,
    refresh: refreshAidRequests,
    createRequest: createAidRequest,
    verifyRequest: verifyAidRequest,
    rejectRequest: rejectAidRequest,
    matchRequest: matchAidRequest,
    assignDelivery: assignAidDelivery,
    startDelivery: startAidDelivery,
    deliver: deliverAid,
    confirmReceived: confirmAidReceived,
    reportIssue: reportAidIssue,
  } = useAidRequests({ incidentId: incident.id });

  const {
    updates: incidentOfficialUpdates,
    isLoading: isUpdatesLoading,
    refresh: refreshOfficialUpdates,
    createUpdate: createOfficialUpdate,
    publishUpdate: publishOfficialUpdate,
  } = useOfficialUpdates({ incidentId: incident.id });

  const [selectedAidForDetail, setSelectedAidForDetail] = useState<AidRequest | null>(null);
  const [isCreateAidModalOpen, setIsCreateAidModalOpen] = useState(false);
  const [isCreateUpdateModalOpen, setIsCreateUpdateModalOpen] = useState(false);

  // Tab definitions based on actor
  const isOfficer = effectiveMode === "officer";

  const tabs = isOfficer
    ? [
        { id: "overview", label: "Overview", icon: Layers },
        { id: "assessment", label: "Assessment", icon: ClipboardCheck, badge: assessment?.status },
        { id: "evidence", label: "Evidence Pool", icon: Layers, count: incident.evidencePool.length },
        { id: "timeline", label: "Timeline", icon: History },
        { id: "donation", label: "Donasi", icon: Heart, count: incidentDonationCampaigns.length },
        { id: "volunteer", label: "Relawan", icon: Users, count: incidentOpportunities.length },
        { id: "aid", label: "Bantuan Logistik", icon: Package, count: incidentAidRequests.length },
        { id: "updates", label: "Update Resmi", icon: Radio, count: incidentOfficialUpdates.length },
        { id: "discussion", label: "Discussion", icon: MessagesSquare },
      ]
    : [
        { id: "overview", label: "Overview", icon: Layers },
        { id: "donation", label: "Donasi", icon: Heart, count: incidentDonationCampaigns.filter(c => c.status === "ACTIVE").length },
        { id: "volunteer", label: "Relawan", icon: Users, count: incidentOpportunities.filter(o => o.status === "OPEN").length },
        { id: "aid", label: "Bantuan Logistik", icon: Package, count: incidentAidRequests.length },
        { id: "updates", label: "Update Resmi", icon: Radio, count: incidentOfficialUpdates.filter(u => u.status === "PUBLISHED").length },
        { id: "discussion", label: "Diskusi Warga", icon: MessagesSquare },
      ];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <Card className="border border-nc-border p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" size="sm">
                {currentIncident.disasterType}
              </Badge>
              <StatusBadge status={currentIncident.status} />
              <Badge variant="neutral" size="sm" className="font-mono">
                {currentIncident.id}
              </Badge>
              {isOfficer && (
                <Badge variant={incident.priority === "Critical" ? "critical" : "warning"} size="sm">
                  Prioritas: {incident.priority}
                </Badge>
              )}
            </div>

            <h1 className="text-xl font-bold tracking-tight text-nc-navy sm:text-2xl">
              {incident.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-nc-gray pt-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-nc-pink-500" />
                <span>{incident.address}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-nc-blue-500" />
                <span>{new Date(incident.occurredAt).toLocaleString("id-ID")}</span>
              </div>
            </div>
          </div>

          {isOfficer && (
            <div className="rounded-xl border border-nc-border bg-nc-surface/60 p-3 text-right text-xs">
              <span className="text-nc-gray">Penanggung Jawab:</span>
              <p className="font-bold text-nc-navy">{incident.responsibleOfficer.name}</p>
              <span className="text-[11px] text-nc-gray">Scope: {incident.scope.name}</span>
            </div>
          )}
        </div>

        {/* Tab Bar */}
        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-nc-border pb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/30"
                    : "border-transparent text-nc-gray hover:text-nc-navy hover:border-nc-border"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="ml-1 rounded-full bg-nc-navy/5 px-1.5 py-0.2 text-[10px] text-nc-navy">
                    {tab.count}
                  </span>
                )}
                {tab.badge && (
                  <span className="ml-1 rounded-full bg-nc-purple-100 px-1.5 py-0.2 text-[10px] text-nc-purple-800 font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="space-y-4 border border-nc-border p-6 shadow-xs">
              <h3 className="text-sm font-bold text-nc-navy">Deskripsi Resmi Kejadian</h3>
              <p className="text-sm leading-relaxed text-nc-navy/90">{incident.description}</p>

              <div>
                <h4 className="text-xs font-bold text-nc-navy mb-2">Dampak Terlaporkan:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(incident.impacts || []).map((imp) => (
                    <Badge key={imp} variant="neutral" size="sm">
                      {imp}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Public media if available */}
              {incident.evidencePool.length > 0 && (
                <div className="border-t border-nc-border pt-4">
                  <h4 className="text-xs font-bold text-nc-navy mb-3">Foto Dokumentasi Bencana:</h4>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {incident.evidencePool.slice(0, 3).map((m, idx) => (
                      <div key={idx} className="h-28 overflow-hidden rounded-xl border border-nc-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.mediaUrl} alt={m.fileName} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="space-y-3 border border-nc-border p-5 shadow-xs">
              <h3 className="text-xs font-bold text-nc-navy">Status Respon Operasional</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-nc-border">
                  <span className="text-nc-gray">Status Incident:</span>
                  <span className="font-bold text-nc-navy">{currentIncident.status}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-nc-border">
                  <span className="text-nc-gray">Status Asesmen:</span>
                  <span className="font-bold text-nc-navy">{currentIncident.assessmentStatus}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-nc-border">
                  <span className="text-nc-gray">Wilayah Operasi:</span>
                  <span className="font-bold text-nc-navy">{currentIncident.scope.name}</span>
                </div>
                {isOfficer && (
                  <div className="flex justify-between py-1">
                    <span className="text-nc-gray">Laporan Sumber:</span>
                    <span className="font-mono text-nc-pink-500 font-bold">{currentIncident.sourceReportId}</span>
                  </div>
                )}
              </div>

              {isOfficer && (
                <div className="pt-2 border-t border-nc-border space-y-2">
                  <span className="text-[11px] font-bold text-nc-navy block">Tindakan Keputusan Respon:</span>
                  {(currentIncident.status === "ASSESSMENT" || currentIncident.status === "VERIFIED") && currentIncident.assessmentStatus === "COMPLETED" && (
                    <Button
                      size="sm"
                      variant="primary"
                      className="w-full text-xs"
                      disabled={isUpdatingStatus}
                      onClick={() => handleStatusTransition("RESPONSE_READY")}
                    >
                      {isUpdatingStatus ? "Memproses..." : "Tetapkan Siap Respon (RESPONSE_READY)"}
                    </Button>
                  )}
                  {currentIncident.status === "RESPONSE_READY" && (
                    <Button
                      size="sm"
                      variant="primary"
                      className="w-full text-xs"
                      disabled={isUpdatingStatus}
                      onClick={() => handleStatusTransition("ACTIVE_RESPONSE")}
                    >
                      {isUpdatingStatus ? "Memproses..." : "Aktifkan Tanggap Darurat"}
                    </Button>
                  )}
                  {currentIncident.status === "ACTIVE_RESPONSE" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs font-semibold text-nc-blue-600 border-nc-blue-300 hover:bg-nc-blue-50"
                      disabled={isUpdatingStatus}
                      onClick={() => handleStatusTransition("RECOVERY")}
                    >
                      {isUpdatingStatus ? "Memproses..." : "Beralih ke Fase Pemulihan"}
                    </Button>
                  )}
                  {currentIncident.status === "RECOVERY" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs font-semibold text-amber-700 border-amber-300 hover:bg-amber-50"
                      disabled={isUpdatingStatus}
                      onClick={() => handleStatusTransition("CLOSURE_REVIEW")}
                    >
                      {isUpdatingStatus ? "Memproses..." : "Mulai Peninjauan Penutupan (CLOSURE_REVIEW)"}
                    </Button>
                  )}
                  {currentIncident.status === "CLOSURE_REVIEW" && (
                    <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
                      <div className="text-[11px] font-semibold text-amber-900">
                        Evaluasi Kesiapan Penutupan Operasi:
                      </div>
                      <ul className="text-[10px] text-amber-800 list-disc list-inside space-y-0.5">
                        <li>Seluruh bantuan logistik darurat telah terdistribusi/diterima</li>
                        <li>Penugasan relawan telah tuntas dan laporan akhir diterima</li>
                        <li>Transparansi dan riwayat penanganan tercatat lengkap</li>
                      </ul>
                      <Button
                        size="sm"
                        variant="primary"
                        className="w-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={isUpdatingStatus}
                        onClick={() => handleStatusTransition("CLOSED")}
                      >
                        {isUpdatingStatus ? "Memproses..." : "Konfirmasi & Tutup Kasus Bencana"}
                      </Button>
                    </div>
                  )}
                  {currentIncident.status === "CLOSED" && (
                    <div className="rounded-xl border border-nc-border bg-nc-surface/80 p-2 text-center text-[11px] text-nc-gray">
                      Kasus Resmi Ditutup. Arsip, bukti, dan riwayat transparansi tetap tersimpan.
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Smart Priority Assistance (Officer / Admin Only) */}
            {isOfficer && <SmartPriorityWidget incidentId={incident.id} />}
          </div>
        </div>
      )}

      {/* TAB 2 (OFFICER ONLY): ASSESSMENT */}
      {isOfficer && activeTab === "assessment" && (
        <AssessmentForm
          incidentId={incident.id}
          initialAssessment={assessment}
          onSuccess={refreshAssessment}
          onViewHistory={() => setIsHistoryModalOpen(true)}
        />
      )}

      {/* TAB 3 (OFFICER ONLY): EVIDENCE POOL */}
      {isOfficer && activeTab === "evidence" && (
        <EvidencePoolView evidenceList={incident.evidencePool} isInternalView={true} />
      )}

      {/* TAB 4 (OFFICER ONLY): TIMELINE */}
      {isOfficer && activeTab === "timeline" && (
        <Card className="border border-nc-border p-6 shadow-xs">
          <h3 className="text-sm font-bold text-nc-navy mb-4">Audit Trail & Riwayat Operasional</h3>
          <Timeline items={incident.timeline} />
        </Card>
      )}

      {/* PHASE 2 OPERATIONAL TAB: DONATION */}
      {activeTab === "donation" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-nc-navy">Penggalangan Dana Bencana</h3>
              <p className="text-xs text-nc-gray">
                Penyaluran bantuan keuangan terverifikasi untuk tanggap darurat dan pemulihan.
              </p>
            </div>
            {isOfficer && (
              <Link href="/officer/donations">
                <Button size="sm" variant="primary" className="font-bold">
                  <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                  Kelola Donasi & Alokasi
                </Button>
              </Link>
            )}
          </div>

          {incidentDonationCampaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incidentDonationCampaigns.map((camp) => (
                <div key={camp.id} className="space-y-4">
                  <DonationCampaignCard
                    campaign={camp}
                    detailHref={`/app/donations/${camp.id}`}
                  />
                  {isOfficer && (
                    <div className="mt-4">
                      <FundManagementPanel
                        campaignId={camp.id}
                        hasPermission={
                          hasPermission("donation_finance.manage") &&
                          isInScope(currentIncident.scope)
                        }
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Card className="border border-dashed border-nc-border p-8 text-center">
              <Heart className="mx-auto mb-2 h-10 w-10 text-nc-pink-400/60" />
              <h3 className="text-base font-bold text-nc-navy">Belum Ada Kampanye Donasi Aktif</h3>
              <p className="mt-1 max-w-md mx-auto text-xs text-nc-gray">
                Penggalangan dana untuk insiden ini belum dibuka oleh petugas operasional.
              </p>
              {isOfficer && (
                <div className="mt-4">
                  <Link href="/officer/donations">
                    <Button size="sm" variant="primary">
                      Buka Penggalangan Donasi
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* PHASE 2 OPERATIONAL TAB: VOLUNTEER */}
      {activeTab === "volunteer" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-nc-navy">Peluang Relawan Terbuka</h3>
              <p className="text-xs text-nc-gray">
                Bergabung dalam penanganan darurat langsung di posko dan lokasi terdampak.
              </p>
            </div>
            {isOfficer && (
              <Link href="/officer/volunteers">
                <Button size="sm" variant="primary" className="font-bold">
                  <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                  Kelola Formasi & Relawan
                </Button>
              </Link>
            )}
          </div>

          {incidentOpportunities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incidentOpportunities.map((opp) => (
                <VolunteerOpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  detailHref={`/app/volunteer/${opp.campaignId}`}
                />
              ))}
            </div>
          ) : (
            <Card className="border border-dashed border-nc-border p-8 text-center">
              <Users className="mx-auto mb-2 h-10 w-10 text-nc-blue-400/60" />
              <h3 className="text-base font-bold text-nc-navy">Belum Ada Formasi Relawan Aktif</h3>
              <p className="mt-1 max-w-md mx-auto text-xs text-nc-gray">
                Perekrutan relawan untuk kebutuhan posko insiden ini belum dibuka oleh koordinator.
              </p>
              {isOfficer && (
                <div className="mt-4">
                  <Link href="/officer/volunteers">
                    <Button size="sm" variant="primary">
                      Buat Formasi Relawan
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* TAB 4: AID REQUESTS & LOGISTICS */}
      {activeTab === "aid" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
            <div>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-nc-purple-600" />
                <h3 className="text-sm font-bold text-nc-navy">Kanal Bantuan Logistik Lapangan</h3>
                <Badge variant="purple" size="sm">Phase 3 Aktif</Badge>
              </div>
              <p className="mt-0.5 text-xs text-nc-gray">
                Kebutuhan logistik darurat untuk posko pengungsian dan keluarga terdampak insiden ini.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateAidModalOpen(true)}
              leftIcon={<PlusCircle className="h-4 w-4" />}
            >
              Ajukan Permohonan Bantuan
            </Button>
          </div>

          {isAidLoading ? (
            <div className="space-y-3">
              <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
              <div className="h-32 rounded-2xl bg-nc-navy/5 animate-pulse" />
            </div>
          ) : incidentAidRequests.length === 0 ? (
            <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
              <Package className="mx-auto mb-2 h-10 w-10 text-nc-purple-400/60" />
              <h3 className="text-base font-bold text-nc-navy">Belum Ada Permohonan Bantuan</h3>
              <p className="mt-1 max-w-md mx-auto">
                Warga atau posko lapangan yang membutuhkan air bersih, makanan, medis, atau terpal dapat mengajukan permohonan langsung.
              </p>
              <div className="mt-4">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setIsCreateAidModalOpen(true)}
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                >
                  Ajukan Kebutuhan Sekarang
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {incidentAidRequests.map((req) => (
                <AidRequestCard
                  key={req.id}
                  request={req}
                  onOpenDetail={(r) => setSelectedAidForDetail(r)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: OFFICIAL INCIDENT UPDATES */}
      {activeTab === "updates" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
            <div>
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-nc-pink-500" />
                <h3 className="text-sm font-bold text-nc-navy">Pusat Informasi & Rilis Resmi NusaCare</h3>
                <span className="rounded-full bg-nc-blue-100 px-2 py-0.5 text-[10px] font-black text-nc-blue-800 uppercase tracking-wider">
                  OFFICIAL
                </span>
              </div>
              <p className="mt-0.5 text-xs text-nc-gray">
                Pembaruan terverifikasi dari posko komando penanganan darurat bencana (bukan forum publik).
              </p>
            </div>

            {isOfficer && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsCreateUpdateModalOpen(true)}
                leftIcon={<PlusCircle className="h-4 w-4" />}
              >
                Buat Update Resmi
              </Button>
            )}
          </div>

          {isUpdatesLoading ? (
            <div className="space-y-3">
              <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
              <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
            </div>
          ) : incidentOfficialUpdates.length === 0 ? (
            <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
              <Radio className="mx-auto mb-2 h-10 w-10 text-nc-pink-400/50" />
              <h3 className="text-base font-bold text-nc-navy">Belum Ada Rilis Pembaruan Resmi</h3>
              <p className="mt-1 max-w-md mx-auto">
                Petugas posko komando sedang memantau situasi dan akan mempublikasikan data berkala penanganan insiden.
              </p>
              {isOfficer && (
                <div className="mt-4">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setIsCreateUpdateModalOpen(true)}
                    leftIcon={<PlusCircle className="h-4 w-4" />}
                  >
                    Terbitkan Update Pertama
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <div className="space-y-3">
              {incidentOfficialUpdates.map((upd) => (
                <Card key={upd.id} className="border border-nc-border p-5 shadow-xs text-left space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nc-border/70 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-nc-blue-500 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        RILIS RESMI
                      </span>
                      <span className="font-mono text-xs text-nc-gray font-bold">{upd.id}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-nc-gray">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{new Date(upd.publishedAt || upd.createdAt).toLocaleString("id-ID")}</span>
                      {upd.status === "DRAFT" && (
                        <Badge variant="neutral" size="sm">Draf</Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-nc-navy leading-snug">{upd.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-nc-navy/90 whitespace-pre-line bg-nc-bg/40 p-3 rounded-xl border border-nc-border/50">
                      {upd.content}
                    </p>
                  </div>

                  {upd.mediaUrl && (
                    <div className="h-48 w-full max-w-md overflow-hidden rounded-xl border border-nc-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={upd.mediaUrl} alt={upd.title} className="h-full w-full object-cover" />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-nc-gray border-t border-nc-border/50 pt-2">
                    <div className="flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3 text-nc-blue-600" />
                      <span>Otoritas: <strong className="text-nc-navy">{upd.authorName}</strong> ({upd.authorRole})</span>
                    </div>

                    {isOfficer && upd.status === "DRAFT" && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={async () => {
                          await publishOfficialUpdate(upd.id, {
                            id: incident.responsibleOfficer.id,
                            name: incident.responsibleOfficer.name,
                            role: "Koordinator Lapangan NusaCare",
                          });
                        }}
                      >
                        Publikasikan
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: INCIDENT COMMUNITY DISCUSSION */}
      {activeTab === "discussion" && (
        <IncidentDiscussionTab
          incidentId={incident.id}
          incidentTitle={incident.title}
        />
      )}

      {/* History Modal */}
      {assessment?.history && (
        <AssessmentHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          history={assessment.history}
        />
      )}

      {/* Phase 3: Create Aid Request Modal */}
      {isCreateAidModalOpen && (
        <CreateAidRequestModal
          isOpen={isCreateAidModalOpen}
          onClose={() => setIsCreateAidModalOpen(false)}
          incidentId={incident.id}
          incidentTitle={incident.title}
          defaultLocation={incident.address}
          onSubmit={async (dto) => {
            await createAidRequest(dto, {
              id: "user-1",
              name: "Warga Pelapor",
              role: isOfficer ? "Petugas Lapangan" : "User",
            });
            await refreshAidRequests();
          }}
        />
      )}

      {/* Phase 3: Aid Detail Modal */}
      {selectedAidForDetail && (
        <AidDetailModal
          isOpen={!!selectedAidForDetail}
          onClose={() => setSelectedAidForDetail(null)}
          request={selectedAidForDetail}
          isOfficer={isOfficer}
          currentUserId="user-1"
          onVerify={async (id) => {
            await verifyAidRequest(id, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onReject={async (id, reason) => {
            await rejectAidRequest(id, reason, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onMatch={async (id, source) => {
            await matchAidRequest(id, source, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onAssign={async (id, courier) => {
            await assignAidDelivery(id, courier, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onStartDelivery={async (id) => {
            await startAidDelivery(id, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onDeliver={async (id, proofUrl) => {
            await deliverAid(id, proofUrl, { id: incident.responsibleOfficer.id, name: incident.responsibleOfficer.name });
            await refreshAidRequests();
          }}
          onConfirmReceived={async (id, note) => {
            await confirmAidReceived(id, { id: "user-1", name: "Sabrina Azzahra" }, note);
            await refreshAidRequests();
          }}
          onReportIssue={async (id, note) => {
            await reportAidIssue(id, note, { id: "user-1", name: "Sabrina Azzahra" });
            await refreshAidRequests();
          }}
        />
      )}

      {/* Phase 3: Create Official Update Modal */}
      {isCreateUpdateModalOpen && (
        <CreateOfficialUpdateModal
          isOpen={isCreateUpdateModalOpen}
          onClose={() => setIsCreateUpdateModalOpen(false)}
          incidentId={incident.id}
          incidentTitle={incident.title}
          onSubmit={async (dto) => {
            await createOfficialUpdate(dto, {
              id: incident.responsibleOfficer.id,
              name: incident.responsibleOfficer.name,
              role: "Koordinator Lapangan NusaCare",
            });
            await refreshOfficialUpdates();
          }}
        />
      )}
    </div>
  );
}
