"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useAuth } from "@/lib/auth/AuthContext";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useFieldOperations } from "@/features/field-operations/hooks/useFieldOperations";
import {
  CreateFieldTaskModal,
  SubmitFieldReportModal,
  ReviewFieldTaskModal,
  FieldTaskDetailModal,
  PhotoPreviewModal,
} from "@/features/field-operations";
import { FieldTask } from "@/types/fieldOperations";
import {
  Truck,
  Plus,
  Clock,
  CheckCircle2,
  Send,
  ShieldCheck,
  AlertTriangle,
  Eye,
  Camera,
  MapPin,
  Building2,
  User,
  AlertCircle,
  FileText,
} from "lucide-react";

export default function OfficerFieldOperationsPage() {
  const { user, hasPermission } = useAuth();
  const { allIncidents } = useIncidents();
  const {
    tasks,
    isLoading,
    error,
    createTask,
    acceptTask,
    submitReport,
    reviewTask,
  } = useFieldOperations();

  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [actorFilter, setActorFilter] = useState("ALL");

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<FieldTask | null>(null);
  const [selectedTaskForSubmit, setSelectedTaskForSubmit] = useState<FieldTask | null>(null);
  const [selectedTaskForReview, setSelectedTaskForReview] = useState<FieldTask | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; caption: string } | null>(null);

  // Success banner
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Check authorization
  const canManageField =
    hasPermission("field_task.manage") ||
    hasPermission("field.update") ||
    hasPermission("field.verify") ||
    user?.role === "officer" ||
    user?.role === "admin";

  if (!canManageField) {
    return (
      <DashboardShell
        breadcrumbs={[
          { label: "Operations", href: "/officer/field-operations" },
          { label: "Field Operations" },
        ]}
      >
        <div className="py-12">
          <PermissionDenied
            title="Akses Terbatas: Operasi Lapangan"
            description="Anda memerlukan izin operasional 'field_task.manage' untuk mengakses dan mengelola penugasan lapangan."
          />
        </div>
      </DashboardShell>
    );
  }

  // Count summaries
  const totalTasks = tasks.length;
  const assignedCount = tasks.filter((t) => t.status === "ASSIGNED").length;
  const inProgressCount = tasks.filter((t) => t.status === "ACCEPTED" || t.status === "IN_PROGRESS").length;
  const submittedCount = tasks.filter((t) => t.status === "SUBMITTED").length;
  const reviewedCount = tasks.filter((t) => t.status === "REVIEWED").length;
  const rejectedCount = tasks.filter((t) => t.status === "REJECTED").length;

  // Filtered tasks
  const filteredTasks = tasks.filter((task) => {
    // Tab filter
    if (activeTab === "ASSIGNED" && task.status !== "ASSIGNED") return false;
    if (activeTab === "IN_PROGRESS" && task.status !== "ACCEPTED" && task.status !== "IN_PROGRESS") return false;
    if (activeTab === "SUBMITTED" && task.status !== "SUBMITTED") return false;
    if (activeTab === "REVIEWED" && task.status !== "REVIEWED") return false;
    if (activeTab === "REJECTED" && task.status !== "REJECTED") return false;

    // Type filter
    if (typeFilter !== "ALL" && task.taskType !== typeFilter) return false;

    // Priority filter
    if (priorityFilter !== "ALL" && task.priority !== priorityFilter) return false;

    // Actor filter
    if (actorFilter !== "ALL" && task.assignedActorType !== actorFilter) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        task.id.toLowerCase().includes(q) ||
        task.title.toLowerCase().includes(q) ||
        task.incidentTitle.toLowerCase().includes(q) ||
        task.assignedToName.toLowerCase().includes(q) ||
        (task.findings && task.findings.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const handleAcceptTask = async (taskId: string) => {
    try {
      await acceptTask(taskId);
      setActionNotice(`Tugas ${taskId} berhasil diterima dan status diubah menjadi Diterima (ACCEPTED).`);
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menerima penugasan");
    }
  };

  const handlePreviewPhoto = (url: string, caption: string) => {
    setPreviewPhoto({ url, caption });
  };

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
    <DashboardShell
      breadcrumbs={[
        { label: "Operations", href: "/officer/field-operations" },
        { label: "Field Operations" },
      ]}
    >
      <div className="space-y-6 text-left pb-16">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-nc-pink-50 rounded-xl text-nc-pink-600">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                  Operasi & Tugas Lapangan (Field Operations)
                </h1>
                <p className="mt-1 text-xs text-nc-gray sm:text-sm">
                  Koordinasi penugasan verifikasi, asesmen, distribusi logistik, dan validasi bukti foto lapangan.
                </p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-nc-pink-500 hover:bg-nc-pink-600 text-white shrink-0 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Buat Penugasan Baru
          </Button>
        </div>

        {/* Action Notice Alert */}
        {actionNotice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 animate-fadeIn"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          <StatCard
            title="Total Tugas"
            value={totalTasks}
            icon={Truck}
            variant="default"
            subtitle="Seluruh penugasan"
          />
          <StatCard
            title="Belum Diterima"
            value={assignedCount}
            icon={Clock}
            variant="blue"
            subtitle="Menunggu respon tim"
          />
          <StatCard
            title="Sedang Berjalan"
            value={inProgressCount}
            icon={MapPin}
            variant="purple"
            subtitle="Di lokasi bencana"
          />
          <StatCard
            title="Perlu Ditinjau"
            value={submittedCount}
            icon={AlertTriangle}
            variant="pink"
            subtitle="Laporan & bukti masuk"
          />
          <StatCard
            title="Telah Ditinjau"
            value={reviewedCount}
            icon={ShieldCheck}
            variant="default"
            subtitle="Divalidasi komando"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex gap-1 overflow-x-auto border-b border-nc-border pb-px">
          {[
            { id: "ALL", label: `Semua Tugas (${totalTasks})` },
            { id: "SUBMITTED", label: `Perlu Review (${submittedCount})`, highlight: submittedCount > 0 },
            { id: "IN_PROGRESS", label: `Sedang Berjalan (${inProgressCount})` },
            { id: "ASSIGNED", label: `Belum Diterima (${assignedCount})` },
            { id: "REVIEWED", label: `Tervalidasi (${reviewedCount})` },
            { id: "REJECTED", label: `Revisi / Ditolak (${rejectedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/40"
                  : "border-transparent text-nc-gray hover:text-nc-navy"
              }`}
            >
              {tab.label}
              {tab.highlight && activeTab !== tab.id && (
                <span className="ml-1.5 inline-block w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>
          ))}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-1">
            <SearchInput
              placeholder="Cari ID, judul, kasus, atau nama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch("")}
            />
          </div>

          <div>
            <Select
              options={[
                { value: "ALL", label: "Semua Tipe Tugas" },
                { value: "VERIFICATION", label: "Verifikasi Lapangan" },
                { value: "ASSESSMENT", label: "Kaji Dampak / Asesmen" },
                { value: "DISTRIBUTION", label: "Distribusi Bantuan" },
                { value: "MONITORING", label: "Pemantauan Situasi" },
                { value: "UPDATE_COLLECTION", label: "Pengumpulan Data" },
              ]}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            />
          </div>

          <div>
            <Select
              options={[
                { value: "ALL", label: "Semua Prioritas" },
                { value: "URGENT", label: "Prioritas Mendesak (URGENT)" },
                { value: "HIGH", label: "Prioritas Tinggi (HIGH)" },
                { value: "MEDIUM", label: "Prioritas Sedang (MEDIUM)" },
                { value: "LOW", label: "Prioritas Rendah (LOW)" },
              ]}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            />
          </div>

          <div>
            <Select
              options={[
                { value: "ALL", label: "Semua Pelaksana" },
                { value: "OFFICER", label: "Petugas NusaCare (OFFICER)" },
                { value: "PARTNER", label: "Organisasi Mitra (PARTNER)" },
              ]}
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Tasks Table / Cards */}
        <Card className="overflow-hidden border border-nc-border p-0 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-nc-surface border-b border-nc-border text-nc-navy uppercase tracking-wider font-bold text-[11px]">
                <tr>
                  <th className="px-4 py-3.5">ID & Tipe Tugas</th>
                  <th className="px-4 py-3.5">Kasus Bencana & Rincian</th>
                  <th className="px-4 py-3.5">Pelaksana</th>
                  <th className="px-4 py-3.5">Status & Bukti</th>
                  <th className="px-4 py-3.5">Prioritas</th>
                  <th className="px-4 py-3.5 text-right">Tindakan Operasional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-nc-gray">
                      Memuat data tugas lapangan...
                    </td>
                  </tr>
                ) : filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-nc-gray">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Truck className="h-8 w-8 text-nc-border" />
                        <p className="font-semibold text-nc-navy text-sm">Tidak ada tugas lapangan yang cocok</p>
                        <p className="text-xs text-nc-gray">Ubah filter pencarian atau buat tugas lapangan baru.</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsCreateModalOpen(true)}
                          className="mt-2"
                        >
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Buat Tugas Baru
                        </Button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* ID & Type */}
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono font-bold text-nc-navy">{task.id}</div>
                        <div className="mt-1">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            {task.taskType}
                          </span>
                        </div>
                        <div className="mt-1 text-[10px] text-nc-gray">
                          {new Date(task.createdAt).toLocaleDateString("id-ID")}
                        </div>
                      </td>

                      {/* Incident & Details */}
                      <td className="px-4 py-3.5 align-top min-w-[280px] max-w-md">
                        <div className="font-bold text-nc-navy text-xs leading-snug">{task.title}</div>
                        <div className="text-[11px] text-nc-gray mt-1 leading-relaxed">
                          {task.description}
                        </div>
                        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-nc-pink-600 font-medium truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{task.incidentTitle}</span>
                        </div>
                        {task.findings && (
                          <div className="mt-2.5 rounded-lg bg-amber-50/90 border border-amber-200 p-2.5 text-[11px] text-amber-950 shadow-2xs">
                            <div className="font-semibold text-amber-900 flex items-center gap-1 mb-1">
                              <FileText className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                              <span>Temuan Lapangan:</span>
                            </div>
                            <p className="leading-relaxed break-words whitespace-normal text-amber-900/90">
                              {task.findings}
                            </p>
                          </div>
                        )}
                      </td>

                      {/* Actor */}
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {task.assignedActorType === "OFFICER" ? (
                            <User className="h-3.5 w-3.5 text-nc-navy" />
                          ) : (
                            <Building2 className="h-3.5 w-3.5 text-purple-600" />
                          )}
                          <span className="font-semibold text-nc-navy">{task.assignedToName}</span>
                        </div>
                        <div className="text-[10px] text-nc-gray mt-0.5">
                          {task.assignedActorType === "OFFICER"
                            ? "Petugas Resmi"
                            : `Mitra: ${task.organizationName || "Organisasi"}`}
                        </div>
                        {task.dueAt && (
                          <div className="mt-1 text-[10px] text-nc-gray flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>Batas: {new Date(task.dueAt).toLocaleDateString("id-ID")}</span>
                          </div>
                        )}
                      </td>

                      {/* Status & Evidence */}
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <div>
                          <StatusBadge status={task.status} />
                        </div>
                        {task.evidence && task.evidence.length > 0 ? (
                          <div className="mt-2 flex items-center gap-1.5">
                            <Camera className="h-3.5 w-3.5 text-nc-pink-500" />
                            <span className="text-[11px] font-semibold text-nc-navy">
                              {task.evidence.length} Foto Bukti
                            </span>
                            <div className="flex -space-x-1.5 ml-1">
                              {task.evidence.slice(0, 3).map((ev, i) => (
                                <img
                                  key={ev.id || i}
                                  src={ev.url}
                                  alt={ev.caption}
                                  onClick={() => handlePreviewPhoto(ev.url, ev.caption)}
                                  className="h-6 w-6 rounded-md object-cover border border-white shadow-xs cursor-pointer hover:scale-110 transition-transform"
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1.5 text-[10px] text-nc-gray">Belum ada foto</div>
                        )}
                      </td>

                      {/* Priority */}
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                          {task.priority}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Accept button for ASSIGNED */}
                          {task.status === "ASSIGNED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAcceptTask(task.id)}
                              className="text-xs text-blue-700 hover:text-blue-800 hover:bg-blue-50 border-blue-200"
                              title="Terima penugasan ini"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-blue-600" />
                              Terima
                            </Button>
                          )}

                          {/* Submit report button for ACCEPTED / IN_PROGRESS */}
                          {(task.status === "ACCEPTED" || task.status === "IN_PROGRESS") && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedTaskForSubmit(task)}
                              className="text-xs text-amber-700 hover:text-amber-800 hover:bg-amber-50 border-amber-200"
                              title="Kirimkan hasil temuan dan bukti lapangan"
                            >
                              <Send className="h-3.5 w-3.5 mr-1 text-amber-600" />
                              Kirim Bukti
                            </Button>
                          )}

                          {/* Review button for SUBMITTED */}
                          {task.status === "SUBMITTED" && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setSelectedTaskForReview(task)}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                              title="Tinjau temuan dan validasi bukti foto"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                              Tinjau Bukti
                            </Button>
                          )}

                          {/* Detail button */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedTaskForDetail(task)}
                            className="text-xs text-nc-gray hover:text-nc-navy"
                            title="Lihat rincian lengkap tugas"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Modals */}
      <CreateFieldTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={async (dto) => {
          await createTask(dto);
          setActionNotice(`Penugasan baru "${dto.title}" berhasil diterbitkan.`);
          setTimeout(() => setActionNotice(null), 4000);
        }}
        incidents={allIncidents}
        currentUserId={user?.id}
        currentUserName={user?.name}
      />

      <SubmitFieldReportModal
        isOpen={!!selectedTaskForSubmit}
        onClose={() => setSelectedTaskForSubmit(null)}
        task={selectedTaskForSubmit}
        onSubmit={async (dto) => {
          await submitReport(dto);
          setActionNotice(`Laporan temuan dan bukti untuk tugas ${dto.taskId} berhasil dikirim.`);
          setTimeout(() => setActionNotice(null), 4000);
        }}
      />

      <ReviewFieldTaskModal
        isOpen={!!selectedTaskForReview}
        onClose={() => setSelectedTaskForReview(null)}
        task={selectedTaskForReview}
        reviewerId={user?.id || "off-1"}
        onSubmit={async (dto) => {
          await reviewTask(dto);
          setActionNotice(`Hasil evaluasi untuk tugas ${dto.taskId} berhasil disimpan.`);
          setTimeout(() => setActionNotice(null), 4000);
        }}
        onPreviewPhoto={handlePreviewPhoto}
      />

      <FieldTaskDetailModal
        isOpen={!!selectedTaskForDetail}
        onClose={() => setSelectedTaskForDetail(null)}
        task={selectedTaskForDetail}
        onAccept={handleAcceptTask}
        onOpenSubmit={(task) => setSelectedTaskForSubmit(task)}
        onOpenReview={(task) => setSelectedTaskForReview(task)}
        onPreviewPhoto={handlePreviewPhoto}
      />

      <PhotoPreviewModal
        isOpen={!!previewPhoto}
        onClose={() => setPreviewPhoto(null)}
        photoUrl={previewPhoto?.url || null}
        caption={previewPhoto?.caption}
      />
    </DashboardShell>
  );
}
