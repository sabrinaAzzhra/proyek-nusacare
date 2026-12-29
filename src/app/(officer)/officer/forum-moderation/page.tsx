"use client";

import React, { useState } from "react";
import { useForumModeration } from "@/features/forum/hooks/useForum";
import { PermissionGuard } from "@/components/layout/PermissionGuard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  ForumReport,
  ModerationAction,
  ModerationReportStatus,
} from "@/types/forum";
import {
  ShieldAlert,
  CheckCircle,
  EyeOff,
  Trash2,
  ArrowUpRight,
  History,
  AlertTriangle,
  Search,
  MessageSquare,
  FileText,
} from "lucide-react";

export default function OfficerForumModerationPage() {
  const [activeTab, setActiveTab] = useState<
    "posts" | "comments" | "hidden" | "history"
  >("posts");
  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] = useState<ForumReport | null>(null);

  // Destructive action dialog state
  const [pendingAction, setPendingAction] = useState<{
    report: ForumReport;
    action: ModerationAction;
  } | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { reports, auditLogs, isLoading, error, moderateContent } = useForumModeration();

  // Filter lists based on tab
  const reportedPosts = reports.filter(
    (r) => r.targetType === "POST" && r.status === "PENDING_REVIEW"
  );
  const reportedComments = reports.filter(
    (r) => r.targetType === "COMMENT" && r.status === "PENDING_REVIEW"
  );
  const hiddenContent = reports.filter(
    (r) => r.status === "HIDDEN" || r.status === "REMOVED"
  );

  const currentItems =
    activeTab === "posts"
      ? reportedPosts
      : activeTab === "comments"
      ? reportedComments
      : activeTab === "hidden"
      ? hiddenContent
      : [];

  const filteredItems = currentItems.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.reportedContent.toLowerCase().includes(q) ||
      item.reporterName.toLowerCase().includes(q) ||
      item.targetAuthorName.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  const handleActionClick = (report: ForumReport, action: ModerationAction) => {
    if (action === "REMOVE" || action === "HIDE") {
      setPendingAction({ report, action });
      setActionNote("");
    } else {
      // Direct action for KEEP or ESCALATE
      moderateContent(report.id, action);
      if (selectedReport?.id === report.id) {
        setSelectedReport(null);
      }
    }
  };

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingAction) return;

    setIsSubmitting(true);
    try {
      await moderateContent(
        pendingAction.report.id,
        pendingAction.action,
        actionNote.trim()
      );
      setPendingAction(null);
      setActionNote("");
      setSelectedReport(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: ModerationReportStatus) => {
    switch (status) {
      case "PENDING_REVIEW":
        return <Badge variant="warning">Menunggu Telaah</Badge>;
      case "KEPT":
        return <Badge variant="green">Dipertahankan</Badge>;
      case "HIDDEN":
        return <Badge variant="neutral">Disembunyikan</Badge>;
      case "REMOVED":
        return <Badge variant="critical">Dihapus Moderasi</Badge>;
      case "ESCALATED":
        return <Badge variant="blue">Dieskalasi</Badge>;
    }
  };

  return (
    <PermissionGuard permission="forum.moderate">
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-nc-border pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-nc-purple-100 text-nc-purple-700">
                <ShieldAlert className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-nc-navy">
                  Moderasi Komunitas Warga
                </h1>
                <p className="text-xs text-nc-gray">
                  Pengawasan konten, penanganan laporan hoaks, dan audit integritas forum
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
            <span>Total Laporan Antrean:</span>
            <span className="font-bold text-nc-purple-700">
              {reportedPosts.length + reportedComments.length}
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-nc-border pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "posts"
                ? "bg-nc-purple-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Laporan Postingan</span>
            {reportedPosts.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white text-nc-purple-700 font-extrabold text-[10px]">
                {reportedPosts.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("comments")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "comments"
                ? "bg-nc-purple-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Laporan Komentar</span>
            {reportedComments.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white text-nc-purple-700 font-extrabold text-[10px]">
                {reportedComments.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hidden")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "hidden"
                ? "bg-nc-purple-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Konten Disembunyikan</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 text-[10px]">
              {hiddenContent.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "history"
                ? "bg-nc-purple-600 text-white shadow-xs"
                : "text-nc-gray hover:text-nc-navy hover:bg-slate-100"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Riwayat & Jejak Audit</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 text-[10px]">
              {auditLogs.length}
            </span>
          </button>
        </div>

        {/* Content View */}
        {activeTab === "history" ? (
          /* Audit History Table */
          <Card className="p-5 rounded-2xl border border-nc-border bg-white shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-nc-navy flex items-center gap-2">
                <History className="w-4 h-4 text-nc-purple-600" />
                <span>Jejak Audit Tindakan Moderasi</span>
              </h3>
              <span className="text-xs text-nc-gray">Terekam resmi per akun petugas</span>
            </div>

            {auditLogs.length === 0 ? (
              <div className="py-8 text-center text-xs text-nc-gray">
                Belum ada rekaman tindakan moderasi.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="p-3">Waktu</th>
                      <th className="p-3">Petugas</th>
                      <th className="p-3">Tindakan</th>
                      <th className="p-3">Target</th>
                      <th className="p-3">Justifikasi</th>
                      <th className="p-3">Perubahan Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="p-3 text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="p-3 font-semibold text-nc-navy whitespace-nowrap">
                          {log.moderatorName}
                        </td>
                        <td className="p-3 font-bold">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] ${
                              log.action === "REMOVE"
                                ? "bg-rose-100 text-rose-800"
                                : log.action === "HIDE"
                                ? "bg-amber-100 text-amber-800"
                                : log.action === "KEEP"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 font-mono text-[11px]">
                          {log.targetType}: {log.targetId}
                        </td>
                        <td className="p-3 text-slate-700 max-w-xs truncate">
                          {log.reason || "-"}
                        </td>
                        <td className="p-3 text-slate-500 whitespace-nowrap">
                          {log.previousStatus} → <span className="font-bold">{log.newStatus}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ) : (
          /* Reported Queue Table */
          <div className="space-y-4">
            <div className="flex items-center gap-3 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-nc-gray" />
                <input
                  type="text"
                  placeholder="Cari pelapor, alasan, atau konten..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-nc-purple-400/20"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-xs text-nc-gray">
                Memuat antrean laporan moderasi...
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-50 text-rose-700 text-xs rounded-2xl border border-rose-200">
                {error}
              </div>
            ) : filteredItems.length === 0 ? (
              <Card className="p-8 text-center rounded-2xl border border-dashed border-nc-border">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-nc-navy">Antrean Bersih</h4>
                <p className="text-xs text-nc-gray mt-1">
                  Tidak ada laporan konten yang memerlukan telaah pada kategori ini.
                </p>
              </Card>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs bg-white rounded-2xl border border-nc-border overflow-hidden">
                  <thead className="bg-slate-50 border-b border-nc-border text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="p-3">ID Laporan</th>
                      <th className="p-3">Isi Konten Terlapor</th>
                      <th className="p-3">Penulis</th>
                      <th className="p-3">Pelapor & Alasan</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Tindakan Moderasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {item.id}
                        </td>
                        <td className="p-3 max-w-sm">
                          <p className="font-medium text-slate-800 line-clamp-2">
                            &ldquo;{item.reportedContent}&rdquo;
                          </p>
                        </td>
                        <td className="p-3 whitespace-nowrap font-semibold text-slate-700">
                          {item.targetAuthorName}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block">{item.reporterName}</span>
                          <span className="text-[10px] text-rose-600 font-semibold uppercase">
                            {item.reason}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedReport(item)}
                              className="text-xs py-1 px-2.5"
                            >
                              Detail
                            </Button>
                            {item.status === "PENDING_REVIEW" && (
                              <>
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() => handleActionClick(item, "KEEP")}
                                  className="text-xs py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                                  title="Pertahankan Konten"
                                >
                                  Pertahankan
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleActionClick(item, "HIDE")}
                                  className="text-xs py-1 px-2.5 text-amber-700 border-amber-300 hover:bg-amber-50"
                                  title="Sembunyikan dari Publik"
                                >
                                  Sembunyikan
                                </Button>
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  onClick={() => handleActionClick(item, "REMOVE")}
                                  className="text-xs py-1 px-2.5"
                                  title="Hapus Konten"
                                >
                                  Hapus
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Report Detail Modal */}
        {selectedReport && (
          <Modal
            isOpen={!!selectedReport}
            onClose={() => setSelectedReport(null)}
            title={`Detail Laporan Moderasi: ${selectedReport.id}`}
          >
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-500 font-bold uppercase block text-[10px]">
                  Konten Terlapor ({selectedReport.targetType}):
                </span>
                <p className="text-sm font-medium text-slate-900 italic">
                  &ldquo;{selectedReport.reportedContent}&rdquo;
                </p>
                <div className="flex justify-between pt-1 text-[11px] text-slate-500">
                  <span>Penulis: {selectedReport.targetAuthorName}</span>
                  <span>ID Objek: {selectedReport.targetId}</span>
                </div>
              </div>

              <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-200 space-y-1 text-rose-900">
                <span className="font-bold block text-[10px] uppercase text-rose-700">
                  Informasi Pelaporan:
                </span>
                <p>
                  <strong>Pelapor:</strong> {selectedReport.reporterName} ({selectedReport.reporterId})
                </p>
                <p>
                  <strong>Alasan:</strong> {selectedReport.reason}
                </p>
                {selectedReport.reasonDetail && (
                  <p>
                    <strong>Keterangan:</strong> {selectedReport.reasonDetail}
                  </p>
                )}
                <p className="text-[10px] text-rose-600 pt-1">
                  Dilaporkan pada: {new Date(selectedReport.createdAt).toLocaleString("id-ID")}
                </p>
              </div>

              {selectedReport.moderatorName && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 space-y-1">
                  <span className="font-bold text-[10px] uppercase text-slate-500 block">
                    Riwayat Keputusan Moderasi:
                  </span>
                  <p>
                    <strong>Status:</strong> {selectedReport.status}
                  </p>
                  <p>
                    <strong>Petugas:</strong> {selectedReport.moderatorName}
                  </p>
                  {selectedReport.moderatedAt && (
                    <p>
                      <strong>Waktu Tindakan:</strong>{" "}
                      {new Date(selectedReport.moderatedAt).toLocaleString("id-ID")}
                    </p>
                  )}
                  {selectedReport.moderationNote && (
                    <p>
                      <strong>Catatan Petugas:</strong> {selectedReport.moderationNote}
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons inside modal */}
              {selectedReport.status === "PENDING_REVIEW" && (
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-nc-border">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleActionClick(selectedReport, "ESCALATE")}
                    className="text-xs text-blue-700"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 mr-1" />
                    Eskalasi
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => handleActionClick(selectedReport, "KEEP")}
                    className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                    Pertahankan
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleActionClick(selectedReport, "HIDE")}
                    className="text-xs text-amber-700 border-amber-300"
                  >
                    <EyeOff className="w-3.5 h-3.5 mr-1" />
                    Sembunyikan
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => handleActionClick(selectedReport, "REMOVE")}
                    className="text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Hapus
                  </Button>
                </div>
              )}
            </div>
          </Modal>
        )}

        {/* Destructive Action Confirmation Dialog */}
        {pendingAction && (
          <Modal
            isOpen={!!pendingAction}
            onClose={() => setPendingAction(null)}
            title={`Konfirmasi Tindakan: ${pendingAction.action}`}
          >
            <form onSubmit={handleConfirmAction} className="space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Konfirmasi Tindakan Sensitif</p>
                  <p className="mt-0.5 text-amber-800">
                    Tindakan <strong>{pendingAction.action}</strong> akan mengubah status tampilan konten di hadapan publik dan dicatat secara permanen di audit trail.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="action-justification" className="block font-bold text-nc-navy mb-1">
                  Justifikasi / Catatan Tindakan Petugas <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="action-justification"
                  rows={3}
                  placeholder="Tuliskan alasan penegakan kebijakan komunitas..."
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  disabled={isSubmitting}
                  required
                  className="w-full px-3 py-2 text-sm rounded-xl border border-nc-border focus:outline-none focus:ring-2 focus:ring-nc-primary/20 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-nc-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPendingAction(null)}
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant={pendingAction.action === "REMOVE" ? "danger" : "primary"}
                  disabled={!actionNote.trim() || isSubmitting}
                  isLoading={isSubmitting}
                >
                  Konfirmasi {pendingAction.action}
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </PermissionGuard>
  );
}
