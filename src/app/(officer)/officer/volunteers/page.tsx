"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useVolunteerCampaigns,
  useVolunteerOpportunities,
  useVolunteerApplications,
  useVolunteerAssignments,
} from "@/features/volunteers/hooks/useVolunteers";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { VolunteerOpportunityCard } from "@/features/volunteers/components/VolunteerOpportunityCard";
import { VolunteerAssignmentCard } from "@/features/volunteers/components/VolunteerAssignmentCard";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  VolunteerApplication,
  VolunteerTaskCategory,
} from "@/types/volunteers";
import { SmartVolunteerMatchingWidget } from "@/features/smart-engine/components";
import {
  Users,
  PlusCircle,
  Search,
  Briefcase,
  AlertCircle,
  UserCheck,
} from "lucide-react";

const TASK_CATEGORIES: VolunteerTaskCategory[] = [
  "Distribusi Logistik",
  "Dapur Umum",
  "Medis & P3K",
  "Evakuasi & Search",
  "Psikososial",
  "Dokumentasi & Posko",
  "Driver & Transportasi",
  "Lainnya",
];

export default function OfficerVolunteersPage() {
  const { user, role, hasPermission } = useAuth();

  const {
    campaigns,
    createCampaign,
  } = useVolunteerCampaigns();

  const {
    opportunities,
    createOpportunity,
    isLoading: isOpportunitiesLoading,
  } = useVolunteerOpportunities();

  const {
    applications,
    review: reviewApplication,
    isLoading: isApplicationsLoading,
  } = useVolunteerApplications();

  const {
    assignments,
    assign: assignVolunteer,
    isLoading: isAssignmentsLoading,
  } = useVolunteerAssignments();

  const { incidents } = useIncidents();
  const verifiedIncidents = incidents.filter(
    (inc) => inc.status === "VERIFIED" || inc.status === "ASSESSMENT"
  );

  const [activeTab, setActiveTab] = useState<"opportunities" | "applications" | "assignments">("opportunities");
  const [appFilter, setAppFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  // Create Campaign Modal
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [campIncidentId, setCampIncidentId] = useState(verifiedIncidents[0]?.id || "");
  const [campTitle, setCampTitle] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [campStartDate, setCampStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [campEndDate, setCampEndDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [campError, setCampError] = useState<string | null>(null);
  const [isSubmittingCamp, setIsSubmittingCamp] = useState(false);

  // Create Opportunity Modal
  const [showOppModal, setShowOppModal] = useState(false);
  const [oppCampaignId, setOppCampaignId] = useState("");
  const [oppTitle, setOppTitle] = useState("");
  const [oppCategory, setOppCategory] = useState<VolunteerTaskCategory>(TASK_CATEGORIES[0]);
  const [oppDesc, setOppDesc] = useState("");
  const [oppSkills, setOppSkills] = useState("");
  const [oppQty, setOppQty] = useState("10");
  const [oppLocation, setOppLocation] = useState("");
  const [oppInstructions, setOppInstructions] = useState("");
  const [oppSafety, setOppSafety] = useState("");
  const [oppError, setOppError] = useState<string | null>(null);
  const [isSubmittingOpp, setIsSubmittingOpp] = useState(false);

  // Review Application Modal
  const [selectedApp, setSelectedApp] = useState<VolunteerApplication | null>(null);
  const [reviewDecision, setReviewDecision] = useState<"APPROVED" | "REJECTED" | "WAITLISTED">("APPROVED");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Assignment Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignApp, setAssignApp] = useState<VolunteerApplication | null>(null);
  const [assignTeam, setAssignTeam] = useState("Regu Lapangan 1");
  const [coordName, setCoordName] = useState(user?.name || "Budi Santoso");
  const [coordPhone, setCoordPhone] = useState("0812-3456-7890");
  const [assignStartDate, setAssignStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [assignEndDate, setAssignEndDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [safetyInstructions, setSafetyInstructions] = useState(
    "Gunakan rompi relawan, sepatu boot, dan masker debu. Melapor ke posko utama setiap pergantian shift."
  );
  const [assignError, setAssignError] = useState<string | null>(null);
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

  // Permission Checks
  const canManageVolunteer =
    hasPermission("volunteer.manage") || hasPermission("partner.volunteer");

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campIncidentId) {
      setCampError("Kasus bencana terverifikasi wajib dipilih.");
      return;
    }
    try {
      setIsSubmittingCamp(true);
      setCampError(null);
      await createCampaign(
        {
          incidentId: campIncidentId,
          title: campTitle.trim(),
          description: campDesc.trim(),
          startDate: campStartDate,
          endDate: campEndDate,
        },
        {
          id: user?.id || "officer-1",
          name: user?.name || "Petugas Relawan",
          role: role || "OFFICER",
        }
      );
      setShowCampaignModal(false);
      setCampTitle("");
      setCampDesc("");
    } catch (err: unknown) {
      setCampError(err instanceof Error ? err.message : "Gagal membuat kampanye relawan");
    } finally {
      setIsSubmittingCamp(false);
    }
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    const campId = oppCampaignId || campaigns[0]?.id;
    if (!campId) {
      setOppError("Belum ada kampanye relawan untuk menambahkan peluang tugas.");
      return;
    }
    const skillsList = oppSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      setIsSubmittingOpp(true);
      setOppError(null);
      await createOpportunity({
        campaignId: campId,
        taskTitle: oppTitle.trim(),
        taskCategory: oppCategory,
        description: oppDesc.trim(),
        requiredSkills: skillsList.length > 0 ? skillsList : ["Umum"],
        quantityNeeded: parseInt(oppQty, 10) || 5,
        scheduleStartDate: campStartDate,
        scheduleEndDate: campEndDate,
        location: oppLocation.trim() || "Posko Utama Bencana",
        instructions: oppInstructions.trim() || "Melapor ke koordinator saat tiba.",
        safetyGuidelines: oppSafety.trim() || "Wajib mengenakan rompi NusaCare dan sepatu pelindung.",
      });
      setShowOppModal(false);
      setOppTitle("");
      setOppDesc("");
      setOppSkills("");
    } catch (err: unknown) {
      setOppError(err instanceof Error ? err.message : "Gagal menambahkan peluang relawan");
    } finally {
      setIsSubmittingOpp(false);
    }
  };

  const handleReviewApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    try {
      setIsSubmittingReview(true);
      setReviewError(null);
      await reviewApplication(
        selectedApp.id,
        reviewDecision,
        reviewNotes.trim() || undefined,
        user?.name || "Koordinator Relawan"
      );
      setSelectedApp(null);
      setReviewNotes("");
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : "Gagal memproses review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleAssignVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignApp) return;

    // Strict Rule: Only APPROVED applicants can be assigned!
    if (assignApp.status !== "APPROVED") {
      setAssignError("Hanya pendaftar berstatus APPROVED yang dapat diberi penugasan resmi.");
      return;
    }

    try {
      setIsSubmittingAssign(true);
      setAssignError(null);
      await assignVolunteer(
        {
          applicationId: assignApp.id,
          startDate: assignStartDate,
          endDate: assignEndDate,
          teamName: assignTeam.trim(),
          coordinator: {
            id: user?.id || "coord-1",
            name: coordName.trim(),
            phone: coordPhone.trim() || undefined,
          },
          safetyInstructions: safetyInstructions.trim(),
        },
        {
          id: user?.id || "officer-1",
          name: user?.name || "Petugas Koordinator",
          role: role || "OFFICER",
        }
      );
      setShowAssignModal(false);
      setAssignApp(null);
      setActiveTab("assignments");
    } catch (err: unknown) {
      setAssignError(err instanceof Error ? err.message : "Gagal menerbitkan penugasan");
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  const filteredApplications = applications.filter((a) => {
    if (appFilter !== "ALL" && a.status !== appFilter) return false;
    if (
      search &&
      !a.userName.toLowerCase().includes(search.toLowerCase()) &&
      !a.opportunityTitle.toLowerCase().includes(search.toLowerCase()) &&
      !a.id.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 text-left p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-nc-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-nc-blue-100 p-2 text-nc-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-nc-navy">
                Manajemen Relawan & Penugasan Lapangan
              </h1>
              <p className="text-xs text-nc-gray mt-0.5">
                Pengelolaan kampanye relawan, screening seleksi, pembagian regu kerja, dan pelacakan check-in/out.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canManageVolunteer && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCampError(null);
                  setShowCampaignModal(true);
                }}
                className="text-xs font-semibold flex items-center gap-1.5"
              >
                <PlusCircle className="h-4 w-4" /> Buka Kampanye Relawan
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setOppError(null);
                  setShowOppModal(true);
                }}
                disabled={campaigns.length === 0}
                className="text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="h-4 w-4" /> Tambah Kebutuhan Tugas
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex border-b border-nc-border">
        <button
          type="button"
          onClick={() => setActiveTab("opportunities")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "opportunities"
              ? "border-nc-blue-500 text-nc-blue-600 bg-nc-blue-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Kebutuhan Tugas ({opportunities.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("applications")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "applications"
              ? "border-nc-blue-500 text-nc-blue-600 bg-nc-blue-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Users className="h-4 w-4" />
          Pendaftar Masuk ({applications.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("assignments")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "assignments"
              ? "border-nc-blue-500 text-nc-blue-600 bg-nc-blue-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Penugasan Aktif ({assignments.length})
        </button>
      </div>

      {/* Search and Filters */}
      {activeTab === "applications" && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-nc-gray" />
            <Input
              placeholder="Cari nama relawan, posisi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
            {["ALL", "PENDING", "APPROVED", "WAITLISTED", "REJECTED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setAppFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  appFilter === st
                    ? "bg-nc-blue-500 text-white font-bold"
                    : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                }`}
              >
                {st === "ALL" ? "Semua Status" : st}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: OPPORTUNITIES */}
      {activeTab === "opportunities" && (
        <div className="space-y-4">
          {isOpportunitiesLoading ? (
            <Card className="p-8 text-center text-xs text-nc-gray">Memuat peluang relawan...</Card>
          ) : opportunities.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <Briefcase className="h-8 w-8 text-nc-gray/40 mx-auto mb-2" />
              <p className="font-bold text-nc-navy">Belum ada kebutuhan tugas relawan</p>
              <p className="mt-1">Buka kampanye relawan dan tentukan formasi keahlian yang dibutuhkan.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {opportunities.map((opp) => (
                <VolunteerOpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  showManageActions={true}
                  onManage={() => {
                    setActiveTab("applications");
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: APPLICATIONS REVIEW */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          {/* Phase 4: Smart Volunteer Matching Recommendations */}
          {opportunities.length > 0 && (
            <SmartVolunteerMatchingWidget
              opportunityId={opportunities[0].id}
              onSelectVolunteer={(volId) => {
                setSearch(volId);
              }}
            />
          )}

          {isApplicationsLoading ? (
            <Card className="p-8 text-center text-xs text-nc-gray">Memuat daftar pendaftar...</Card>
          ) : filteredApplications.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <Users className="h-8 w-8 text-nc-gray/40 mx-auto mb-2" />
              <p className="font-bold text-nc-navy">Tidak ada data pendaftaran</p>
              <p className="mt-1">Pendaftaran relawan dari masyarakat akan masuk ke antrean ini.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredApplications.map((app) => (
                <Card key={app.id} className="p-4 border border-nc-border bg-white text-left space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-nc-gray font-bold">{app.id}</span>
                      <h4 className="font-bold text-nc-navy text-sm">{app.userName}</h4>
                      <p className="text-xs text-nc-blue-600 font-semibold">{app.opportunityTitle}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="rounded-lg bg-nc-surface border border-nc-border p-2.5 text-xs space-y-1">
                    {app.userEmail && (
                      <p className="text-nc-gray">
                        <strong className="text-nc-navy">Email:</strong> {app.userEmail}
                      </p>
                    )}
                    {app.userPhone && (
                      <p className="text-nc-gray">
                        <strong className="text-nc-navy">No. HP:</strong> {app.userPhone}
                      </p>
                    )}
                    <p className="text-nc-gray">
                      <strong className="text-nc-navy">Keahlian:</strong>{" "}
                      {app.profileSnapshot.skills.join(", ") || "-"}
                    </p>
                    <p className="text-nc-gray">
                      <strong className="text-nc-navy">Waktu:</strong> {app.profileSnapshot.availability}
                    </p>
                    {app.motivation && (
                      <p className="text-nc-gray italic line-clamp-2">&ldquo;{app.motivation}&rdquo;</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-nc-border/60 flex items-center justify-between gap-2">
                    {app.status === "PENDING" && canManageVolunteer && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setSelectedApp(app);
                          setReviewDecision("APPROVED");
                          setReviewError(null);
                        }}
                        className="text-xs font-bold flex-1"
                      >
                        Review Pendaftaran
                      </Button>
                    )}

                    {app.status === "APPROVED" && canManageVolunteer && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAssignApp(app);
                          setShowAssignModal(true);
                          setAssignError(null);
                        }}
                        className="text-xs font-bold flex-1 text-nc-blue-600 border-nc-blue-200 hover:bg-nc-blue-50"
                      >
                        Terbitkan Penugasan
                      </Button>
                    )}

                    {app.status === "WAITLISTED" && canManageVolunteer && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedApp(app);
                          setReviewDecision("APPROVED");
                          setReviewError(null);
                        }}
                        className="text-xs text-amber-700"
                      >
                        Pindahkan ke Approved
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ASSIGNMENTS */}
      {activeTab === "assignments" && (
        <div className="space-y-4">
          {isAssignmentsLoading ? (
            <Card className="p-8 text-center text-xs text-nc-gray">Memuat daftar penugasan...</Card>
          ) : assignments.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <UserCheck className="h-8 w-8 text-nc-gray/40 mx-auto mb-2" />
              <p className="font-bold text-nc-navy">Belum ada penugasan resmi diterbitkan</p>
              <p className="mt-1">Pilih pendaftar yang telah disetujui (Approved) untuk menerbitkan penugasan posko.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignments.map((asg) => (
                <VolunteerAssignmentCard key={asg.id} assignment={asg} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: CREATE VOLUNTEER CAMPAIGN */}
      <Modal
        isOpen={showCampaignModal}
        onClose={() => setShowCampaignModal(false)}
        title="Buka Kampanye Relawan Kasus"
        size="md"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-4 py-1 text-left text-xs">
          {campError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700 flex items-start gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{campError}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Kasus Bencana Terkait</label>
            <select
              value={campIncidentId}
              onChange={(e) => setCampIncidentId(e.target.value)}
              className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              required
            >
              {verifiedIncidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.id} - {inc.title} ({inc.disasterType})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Judul Kampanye Relawan</label>
            <Input
              placeholder="Cth: Relawan Tanggap Darurat Bencana Banjir Baleendah"
              value={campTitle}
              onChange={(e) => setCampTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Tanggal Mulai Operasi</label>
              <Input
                type="date"
                value={campStartDate}
                onChange={(e) => setCampStartDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Tanggal Selesai</label>
              <Input
                type="date"
                value={campEndDate}
                onChange={(e) => setCampEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Deskripsi Kebutuhan</label>
            <Textarea
              placeholder="Jelaskan kebutuhan relawan dan gambaran medan lapangan..."
              value={campDesc}
              onChange={(e) => setCampDesc(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowCampaignModal(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmittingCamp} className="font-bold">
              Terbitkan Kampanye
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: CREATE OPPORTUNITY */}
      <Modal
        isOpen={showOppModal}
        onClose={() => setShowOppModal(false)}
        title="Tambah Kebutuhan Formasi Relawan"
        size="md"
      >
        <form onSubmit={handleCreateOpportunity} className="space-y-4 py-1 text-left text-xs">
          {oppError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {oppError}
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Kampanye Relawan Induk</label>
            <select
              value={oppCampaignId || campaigns[0]?.id || ""}
              onChange={(e) => setOppCampaignId(e.target.value)}
              className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              required
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Nama Tugas / Formasi</label>
              <Input
                placeholder="Cth: Petugas Dapur Umum Siaga"
                value={oppTitle}
                onChange={(e) => setOppTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Kategori Tugas</label>
              <select
                value={oppCategory}
                onChange={(e) => setOppCategory(e.target.value as VolunteerTaskCategory)}
                className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              >
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Jumlah Relawan Dibutuhkan</label>
              <Input
                type="number"
                min="1"
                value={oppQty}
                onChange={(e) => setOppQty(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Keahlian (Pisahkan koma)</label>
              <Input
                placeholder="Cth: Memasak, P3K, Logistik"
                value={oppSkills}
                onChange={(e) => setOppSkills(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Lokasi Posko / Bertugas</label>
            <Input
              placeholder="Cth: Posko Pengungsian Kantor Desa Baleendah"
              value={oppLocation}
              onChange={(e) => setOppLocation(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Instruksi Khusus</label>
              <Input
                placeholder="Cth: Melapor ke koordinator saat tiba di posko"
                value={oppInstructions}
                onChange={(e) => setOppInstructions(e.target.value)}
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Pedoman Keselamatan</label>
              <Input
                placeholder="Cth: Wajib kenakan rompi dan APD"
                value={oppSafety}
                onChange={(e) => setOppSafety(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Deskripsi Tugas</label>
            <Textarea
              placeholder="Rincian aktivitas yang akan dilakukan..."
              value={oppDesc}
              onChange={(e) => setOppDesc(e.target.value)}
              rows={2}
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowOppModal(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmittingOpp} className="font-bold">
              Simpan Formasi
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: REVIEW APPLICATION */}
      {selectedApp && (
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title={`Seleksi Pendaftar: ${selectedApp.userName}`}
          size="md"
        >
          <form onSubmit={handleReviewApplication} className="space-y-4 py-1 text-left text-xs">
            {reviewError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
                {reviewError}
              </div>
            )}

            <div className="rounded-xl bg-nc-surface border border-nc-border p-3 space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-nc-gray">Posisi yang Diajukan:</span>
                <span className="font-bold text-nc-navy text-right">{selectedApp.opportunityTitle}</span>
              </div>
              {selectedApp.userEmail && (
                <div className="flex justify-between gap-2">
                  <span className="text-nc-gray">Email:</span>
                  <span className="font-medium text-nc-navy">{selectedApp.userEmail}</span>
                </div>
              )}
              {selectedApp.userPhone && (
                <div className="flex justify-between gap-2">
                  <span className="text-nc-gray">Nomor HP:</span>
                  <span className="font-medium text-nc-navy">{selectedApp.userPhone}</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-nc-gray">Keahlian:</span>
                <span className="font-semibold text-nc-navy text-right">
                  {selectedApp.profileSnapshot.skills.join(", ") || "Umum"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-nc-gray">Ketersediaan:</span>
                <span className="text-right">{selectedApp.profileSnapshot.availability}</span>
              </div>
              {selectedApp.profileSnapshot.emergencyContact && (
                <div className="flex justify-between gap-2">
                  <span className="text-nc-gray">Kontak Darurat:</span>
                  <span className="text-right">{selectedApp.profileSnapshot.emergencyContact}</span>
                </div>
              )}
              {selectedApp.profileSnapshot.experience && (
                <div className="pt-1 border-t border-nc-border/60">
                  <span className="text-nc-gray block">Pengalaman:</span>
                  <p className="mt-0.5 text-nc-navy leading-relaxed">
                    {selectedApp.profileSnapshot.experience}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block font-bold text-nc-navy mb-1.5">Keputusan Screening</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "APPROVED", label: "Setujui (Approved)", color: "text-emerald-700 border-emerald-300" },
                  { id: "WAITLISTED", label: "Cadangan (Waitlist)", color: "text-amber-700 border-amber-300" },
                  { id: "REJECTED", label: "Tolak (Rejected)", color: "text-red-700 border-red-300" },
                ].map((dec) => (
                  <button
                    key={dec.id}
                    type="button"
                    onClick={() => setReviewDecision(dec.id as "APPROVED" | "REJECTED" | "WAITLISTED")}
                    className={`py-2 px-1 text-center rounded-lg border text-xs font-bold transition-all ${
                      reviewDecision === dec.id
                        ? "bg-nc-navy text-white shadow-xs"
                        : "bg-white text-nc-gray hover:text-nc-navy"
                    }`}
                  >
                    {dec.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-nc-navy mb-1">Catatan Verifikator (Opsional)</label>
              <Textarea
                placeholder="Catatan hasil verifikasi latar belakang / keahlian..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={2}
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelectedApp(null)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmittingReview} className="font-bold">
                Simpan Keputusan
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 4: ASSIGN APPROVED VOLUNTEER */}
      {showAssignModal && assignApp && (
        <Modal
          isOpen={showAssignModal}
          onClose={() => setShowAssignModal(false)}
          title={`Terbitkan Penugasan: ${assignApp.userName}`}
          size="md"
        >
          <form onSubmit={handleAssignVolunteer} className="space-y-4 py-1 text-left text-xs">
            {assignError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
                {assignError}
              </div>
            )}

            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-emerald-800">
              <span className="font-bold block">Relawan Terverifikasi (APPROVED)</span>
              <span>Siap diterbitkan surat tugas dan penempatan posko kerja.</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-nc-navy mb-1">Nama Tim / Regu</label>
                <Input
                  value={assignTeam}
                  onChange={(e) => setAssignTeam(e.target.value)}
                  placeholder="Cth: Regu Logistik 1"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-nc-navy mb-1">Nama Koordinator</label>
                <Input
                  value={coordName}
                  onChange={(e) => setCoordName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold text-nc-navy mb-1">No. HP Koordinator</label>
                <Input
                  value={coordPhone}
                  onChange={(e) => setCoordPhone(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-nc-navy mb-1">Mulai Tugas</label>
                <Input
                  type="date"
                  value={assignStartDate}
                  onChange={(e) => setAssignStartDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-nc-navy mb-1">Selesai Tugas</label>
                <Input
                  type="date"
                  value={assignEndDate}
                  onChange={(e) => setAssignEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-nc-navy mb-1">Instruksi Keselamatan & SOP</label>
              <Textarea
                value={safetyInstructions}
                onChange={(e) => setSafetyInstructions(e.target.value)}
                rows={2}
                required
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowAssignModal(false)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmittingAssign} className="font-bold">
                Terbitkan Penugasan Resmi
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
