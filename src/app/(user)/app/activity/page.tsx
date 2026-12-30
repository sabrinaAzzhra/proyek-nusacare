"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useReports } from "@/features/reports/hooks/useReports";
import { useAuth } from "@/lib/auth/AuthContext";
import { AdditionalEvidenceModal } from "@/features/reports/components/AdditionalEvidenceModal";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { AidRequestCard } from "@/features/aid/components/AidRequestCard";
import { AidDetailModal } from "@/features/aid/components/AidDetailModal";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { useForumPosts } from "@/features/forum/hooks/useForum";
import { ForumPostCard } from "@/features/forum/components/ForumPostCard";
import { AidRequest } from "@/types/aid";
import {
  FileText,
  AlertCircle,
  UploadCloud,
  ArrowRight,
  Package,
  PlusCircle,
  MessagesSquare,
} from "lucide-react";

function UserActivityContent() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id || "";
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") as "reports" | "aid" | "forum" | null;

  // Phase 1 Reports
  const { allReports, refresh: refreshReports } = useReports();
  const myReports = allReports.filter(
    (r) => !user || !r.reporter?.id || r.reporter.id === user.id || (user.email && r.reporter?.email === user.email)
  );

  // Phase 3 Aid Requests
  const {
    requests: myAidRequestsRaw,
    isLoading: isAidLoading,
    refresh: refreshAidRequests,
    createRequest: createAidRequest,
    confirmReceived: confirmAidReceived,
    reportIssue: reportAidIssue,
  } = useAidRequests({ requesterId: userId || "__pending__" });
  const myAidRequests = !userId ? [] : myAidRequestsRaw.filter((r) => r.requesterId === userId);

  // Phase 4 Forum Posts & User Comments / Likes Interactions
  const { posts: allForumPosts, isLoading: isForumLoading } = useForumPosts();
  const myAuthoredForumPosts = !userId
    ? []
    : allForumPosts.filter((p) => p.authorId === userId);
  const myCommentedForumPosts = !userId
    ? []
    : allForumPosts.filter((p) => Boolean(p.isCommentedByMe));
  const myLikedForumPosts = !userId
    ? []
    : allForumPosts.filter((p) => Boolean(p.isLikedByMe));
  const myForumPosts = !userId
    ? []
    : allForumPosts.filter(
        (p) => p.authorId === userId || p.isCommentedByMe || p.isLikedByMe
      );
  const [forumActivityFilter, setForumActivityFilter] = useState<
    "ALL" | "AUTHORED" | "COMMENTED" | "LIKED"
  >("ALL");
  const visibleForumPosts =
    forumActivityFilter === "AUTHORED"
      ? myAuthoredForumPosts
      : forumActivityFilter === "COMMENTED"
      ? myCommentedForumPosts
      : forumActivityFilter === "LIKED"
      ? myLikedForumPosts
      : myForumPosts;

  const [activeTab, setActiveTab] = useState<"reports" | "aid" | "forum">(
    initialTab && ["reports", "aid", "forum"].includes(initialTab)
      ? initialTab
      : "reports"
  );

  useEffect(() => {
    if (initialTab && ["reports", "aid", "forum"].includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [reportFilter, setReportFilter] = useState<string>("ALL");
  const [aidFilter, setAidFilter] = useState<string>("ALL");

  const [selectedAidForDetail, setSelectedAidForDetail] = useState<AidRequest | null>(null);
  const [isCreateAidModalOpen, setIsCreateAidModalOpen] = useState(false);

  // Additional Evidence Modal
  const [selectedReportForEvidence, setSelectedReportForEvidence] = useState<{ id: string; requestedNote?: string } | null>(null);

  const filteredReports = myReports.filter((r) => {
    if (reportFilter === "ALL") return true;
    return r.status === reportFilter;
  });

  const filteredAidRequests = myAidRequests.filter((r) => {
    if (aidFilter === "ALL") return true;
    return r.status === aidFilter;
  });

  return (
    <MobileShell title="Aktivitas Saya">
      <div className="space-y-4 pb-16 text-left">
        {/* Navigation Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-nc-border pb-px scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "reports"
                ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/30"
                : "border-transparent text-nc-gray hover:text-nc-navy"
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Laporan Saya ({myReports.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("aid")}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "aid"
                ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/30"
                : "border-transparent text-nc-gray hover:text-nc-navy"
            }`}
          >
            <Package className="h-3.5 w-3.5" /> Permohonan Bantuan ({myAidRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("forum")}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "forum"
                ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/30"
                : "border-transparent text-nc-gray hover:text-nc-navy"
            }`}
          >
            <MessagesSquare className="h-3.5 w-3.5" /> Forum Saya ({myForumPosts.length})
          </button>
        </div>

        {/* TAB 1: MY REPORTS (PHASE 1 INTACT) */}
        {activeTab === "reports" && (
          <div className="space-y-3">
            {/* Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {[
                { label: "Semua", value: "ALL" },
                { label: "Screening", value: "SCREENING" },
                { label: "Verifikasi", value: "UNDER_VERIFICATION" },
                { label: "Perlu Bukti", value: "NEEDS_MORE_INFORMATION" },
                { label: "Terverifikasi", value: "VERIFIED" },
                { label: "Ditolak", value: "REJECTED" },
              ].map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setReportFilter(f.value)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    reportFilter === f.value
                      ? "bg-nc-pink-500 text-white font-bold"
                      : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredReports.length === 0 ? (
              <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
                <FileText className="mx-auto mb-2 h-8 w-8 text-nc-gray/40" />
                <p className="font-semibold text-nc-navy">Tidak ada laporan ditemukan</p>
                <p className="mt-1">Laporkan kejadian bencana yang Anda temui di sekitar Anda.</p>
              </Card>
            ) : (
              filteredReports.map((rep) => {
                const isNeedsMoreInfo = rep.status === "NEEDS_MORE_INFORMATION";

                return (
                  <Card
                    key={rep.id}
                    className={`p-4 border transition-all text-left ${
                      isNeedsMoreInfo
                        ? "border-amber-300 bg-amber-50/20"
                        : "border-nc-border bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[10px] text-nc-gray font-bold">
                            {rep.id}
                          </span>
                          <StatusBadge status={rep.status} />
                        </div>
                        <h3 className="font-bold text-nc-navy text-sm">
                          {rep.disasterType} - {rep.address}
                        </h3>
                      </div>
                      <Badge variant="neutral" size="sm" className="text-[10px] shrink-0">
                        {rep.disasterType}
                      </Badge>
                    </div>

                    <p className="mt-2 text-xs text-nc-navy/80 line-clamp-2">
                      {rep.description}
                    </p>

                    {/* Needs more info alert banner */}
                    {isNeedsMoreInfo && (
                      <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                          <div className="space-y-1 flex-1">
                            <span className="font-bold block">Petugas Meminta Bukti Tambahan:</span>
                            <p className="text-[11px] leading-relaxed">
                              {rep.verificationCase?.requestedEvidence ||
                                "Mohon unggah foto/dokumen pendukung tambahan."}
                            </p>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() =>
                                setSelectedReportForEvidence({
                                  id: rep.id,
                                  requestedNote: rep.verificationCase?.requestedEvidence,
                                })
                              }
                              className="mt-1.5 text-xs bg-amber-600 hover:bg-amber-700"
                            >
                              <UploadCloud className="mr-1.5 h-3.5 w-3.5" /> Upload Bukti Tambahan
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-nc-border/60 pt-2 text-[11px] text-nc-gray">
                      <span>{new Date(rep.createdAt).toLocaleString("id-ID")}</span>
                      <Link
                        href={`/app/reports/${rep.id}`}
                        className="font-bold text-nc-pink-500 hover:underline flex items-center gap-0.5"
                      >
                        Detail Laporan <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {/* TAB 4: AID REQUESTS (PHASE 3 OPERATIONAL) */}
        {activeTab === "aid" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              {/* Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-1">
                {[
                  { label: "Semua", value: "ALL" },
                  { label: "Diajukan", value: "SUBMITTED" },
                  { label: "Diverifikasi", value: "VERIFIED" },
                  { label: "Sedang Dikirim", value: "IN_DELIVERY" },
                  { label: "Tiba di Lokasi", value: "DELIVERED" },
                  { label: "Diterima", value: "RECEIVED" },
                ].map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setAidFilter(f.value)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      aidFilter === f.value
                        ? "bg-nc-purple-600 text-white font-bold"
                        : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsCreateAidModalOpen(true)}
                leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
              >
                Ajukan Bantuan
              </Button>
            </div>

            {isAidLoading ? (
              <div className="space-y-3">
                <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
                <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
              </div>
            ) : filteredAidRequests.length === 0 ? (
              <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
                <Package className="mx-auto mb-2 h-8 w-8 text-nc-purple-400/60" />
                <p className="font-semibold text-nc-navy">Tidak Ada Riwayat Permohonan Bantuan</p>
                <p className="mt-1">
                  Jika wilayah atau posko Anda membutuhkan logistik darurat bencana, ajukan permohonan ke posko penanganan.
                </p>
                <div className="mt-4">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setIsCreateAidModalOpen(true)}
                    leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                  >
                    Ajukan Permohonan Sekarang
                  </Button>
                </div>
              </Card>
            ) : (
              filteredAidRequests.map((req) => (
                <AidRequestCard
                  key={req.id}
                  request={req}
                  onOpenDetail={(r) => setSelectedAidForDetail(r)}
                />
              ))
            )}
          </div>
        )}

        {/* TAB 5: MY FORUM POSTS & INTERACTIONS */}
        {activeTab === "forum" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-1.5">
                <MessagesSquare className="h-4 w-4 text-nc-purple-500" />
                <span className="text-xs font-bold text-nc-navy">
                  Forum Saya ({visibleForumPosts.length})
                </span>
              </div>
              <Link href="/app/forum">
                <Button size="sm" className="rounded-xl bg-gradient-to-r from-nc-pink-500 via-pink-600 to-rose-500 text-white hover:opacity-95 shadow-sm shadow-pink-500/25 text-xs font-bold">
                  <PlusCircle className="mr-1 h-3.5 w-3.5" /> Buka Forum & Buat Diskusi
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { value: "ALL", label: `Semua Aktivitas (${myForumPosts.length})` },
                { value: "AUTHORED", label: `Postingan Saya (${myAuthoredForumPosts.length})` },
                { value: "COMMENTED", label: `Dikomentari (${myCommentedForumPosts.length})` },
                { value: "LIKED", label: `Disukai (${myLikedForumPosts.length})` },
              ].map((chip) => (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() =>
                    setForumActivityFilter(
                      chip.value as "ALL" | "AUTHORED" | "COMMENTED" | "LIKED"
                    )
                  }
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    forumActivityFilter === chip.value
                      ? "bg-nc-purple-600 text-white"
                      : "bg-white border border-nc-border text-nc-gray hover:text-nc-navy"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {isForumLoading ? (
              <div className="space-y-3">
                <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
                <div className="h-28 rounded-2xl bg-nc-navy/5 animate-pulse" />
              </div>
            ) : visibleForumPosts.length === 0 ? (
              <Card className="border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
                <MessagesSquare className="mx-auto mb-2 h-8 w-8 text-nc-gray/40" />
                <p className="font-semibold text-nc-navy">
                  Belum ada aktivitas forum pada kategori ini.
                </p>
                <p className="mt-1 text-[11px]">
                  Postingan yang Anda buat maupun diskusi yang Anda komentari/sukai akan tampil di sini.
                </p>
                <div className="mt-4">
                  <Link href="/app/forum">
                    <Button size="sm" variant="outline" className="border-nc-border text-xs">
                      Jelajahi Forum Komunitas
                    </Button>
                  </Link>
                </div>
              </Card>
            ) : (
              visibleForumPosts.map((post) => (
                <div key={post.id} className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {post.authorId === userId && (
                      <Badge variant="purple" size="sm" className="text-[10px]">
                        Postingan Anda
                      </Badge>
                    )}
                    {post.isCommentedByMe && (
                      <Badge variant="blue" size="sm" className="text-[10px]">
                        Anda Berkomentar
                      </Badge>
                    )}
                    {post.isLikedByMe && (
                      <Badge variant="neutral" size="sm" className="text-[10px]">
                        Disukai
                      </Badge>
                    )}
                  </div>
                  <ForumPostCard
                    post={post}
                    onOpenDetail={(p) => router.push(`/app/forum/${p.id}`)}
                  />
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal Upload Additional Evidence (Phase 1) */}
      {selectedReportForEvidence && (
        <AdditionalEvidenceModal
          isOpen={!!selectedReportForEvidence}
          onClose={() => setSelectedReportForEvidence(null)}
          reportId={selectedReportForEvidence.id}
          requestedNote={selectedReportForEvidence.requestedNote}
          onSuccess={refreshReports}
        />
      )}

      {/* Modal Aid Detail (Phase 3) */}
      {selectedAidForDetail && (
        <AidDetailModal
          isOpen={!!selectedAidForDetail}
          onClose={() => setSelectedAidForDetail(null)}
          request={selectedAidForDetail}
          currentUserId={userId}
          onConfirmReceived={async (id, note) => {
            await confirmAidReceived(id, { id: userId, name: user?.name || "Pemohon" }, note);
            await refreshAidRequests();
          }}
          onReportIssue={async (id, note) => {
            await reportAidIssue(id, note, { id: userId, name: user?.name || "Pemohon" });
            await refreshAidRequests();
          }}
        />
      )}

      {/* Modal Create Aid Request (Phase 3) */}
      {isCreateAidModalOpen && (
        <CreateAidRequestModal
          isOpen={isCreateAidModalOpen}
          onClose={() => setIsCreateAidModalOpen(false)}
          incidentId="INC-2026-001"
          incidentTitle="Banjir Luapan Citarum Dayeuhkolot"
          onSubmit={async (dto) => {
            await createAidRequest(dto, {
              id: userId,
              name: user?.name || "Warga Pemohon",
              role: "User",
            });
            await refreshAidRequests();
          }}
        />
      )}
    </MobileShell>
  );
}

export default function UserActivityPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-nc-navy/5 animate-pulse" />}>
      <UserActivityContent />
    </Suspense>
  );
}
