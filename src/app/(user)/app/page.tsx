"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FilePlus2,
  Heart,
  Users,
  Package,
  ArrowRight,
  ShieldCheck,
  FileText,
  Clock,
  MessagesSquare,
  Map as MapIcon,
  Compass,
  PlusCircle,
} from "lucide-react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useReports } from "@/features/reports/hooks/useReports";
import { useDonationTransactions } from "@/features/donations/hooks/useDonations";
import {
  useVolunteerApplications,
  useVolunteerAssignments,
} from "@/features/volunteers/hooks/useVolunteers";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { useForumPosts } from "@/features/forum/hooks/useForum";
import { useAuth } from "@/lib/auth/AuthContext";
import { EmergencyAlertBanner } from "@/features/alerts/components/EmergencyAlertBanner";
import { CreateReportModal } from "@/features/reports/components/ReportForm";

interface UserDashboardSummaryApi {
  activitySummary?: {
    reportsCount: number;
    donationsCount: number;
    volunteerApplicationsCount: number;
    volunteerAssignmentsCount: number;
    aidRequestsCount: number;
    forumPostsCount: number;
    forumCommentsCount?: number;
    forumLikesCount?: number;
  };
}

export default function UserHomePage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id || "";
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [dashboardSummary, setDashboardSummary] = useState<UserDashboardSummaryApi | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const token = typeof window !== "undefined" ? localStorage.getItem("nc_token") : null;
    fetch("/api/user/dashboard", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (active && payload?.success && payload?.data) {
          setDashboardSummary(payload.data as UserDashboardSummaryApi);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  // Personal Activity Hooks (strictly scoped to currently logged-in user)
  const {
    allReports,
    isLoading: isReportsLoading,
    refresh: refreshReports,
  } = useReports();
  const myReports = useMemo(
    () =>
      !userId
        ? []
        : allReports.filter(
            (r) => !r.reporter?.id || r.reporter.id === userId || (user?.email && r.reporter?.email === user.email)
          ),
    [allReports, userId, user?.email]
  );

  const txFilters = useMemo(() => ({ donorId: userId || "__pending__" }), [userId]);
  const { transactions: allTransactions, isLoading: isDonationsLoading } =
    useDonationTransactions(txFilters);
  const myDonations = useMemo(
    () => (!userId ? [] : allTransactions.filter((t) => !t.donorId || t.donorId === userId)),
    [allTransactions, userId]
  );

  const volFilters = useMemo(() => ({ userId: userId || "__pending__" }), [userId]);
  const { applications: myVolunteerApps, isLoading: isVolAppsLoading } =
    useVolunteerApplications(volFilters);
  const asgFilters = useMemo(() => ({ volunteerId: userId || "__pending__" }), [userId]);
  const { assignments: myAssignments } = useVolunteerAssignments(asgFilters);

  const aidFilters = useMemo(() => ({ requesterId: userId || "__pending__" }), [userId]);
  const { requests: allAidRequests, isLoading: isAidLoading } = useAidRequests(aidFilters);
  const myAidRequests = useMemo(
    () => (!userId ? [] : allAidRequests.filter((r) => r.requesterId === userId)),
    [allAidRequests, userId]
  );

  const { posts: allForumPosts, isLoading: isForumLoading } = useForumPosts();
  const myForumPosts = useMemo(
    () => (!userId ? [] : allForumPosts.filter((p) => p.authorId === userId)),
    [allForumPosts, userId]
  );
  const myForumInteractions = useMemo(
    () =>
      !userId
        ? []
        : allForumPosts.filter(
            (p) => p.authorId === userId || p.isCommentedByMe || p.isLikedByMe
          ),
    [allForumPosts, userId]
  );

  const summaryCounts = dashboardSummary?.activitySummary;
  const reportsCount = summaryCounts?.reportsCount ?? myReports.length;
  const donationsCount = summaryCounts?.donationsCount ?? myDonations.length;
  const volunteerCount =
    summaryCounts?.volunteerApplicationsCount ?? myVolunteerApps.length;
  const forumActivityCount =
    summaryCounts !== undefined
      ? summaryCounts.forumPostsCount +
        (summaryCounts.forumCommentsCount || 0) +
        (summaryCounts.forumLikesCount || 0)
      : myForumInteractions.length;

  const latestReport = myReports[0] || null;
  const latestDonation = myDonations[0] || null;
  const latestVolunteerApp = myVolunteerApps[0] || null;
  const latestAssignment = latestVolunteerApp
    ? myAssignments.find((a) => a.applicationId === latestVolunteerApp.id) || myAssignments[0]
    : myAssignments[0] || null;
  const latestAid = myAidRequests[0] || null;

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  }, []);

  const displayName =
    user?.name && !user.name.toLowerCase().includes("demo user") ? user.name : "Warga NusaCare";

  return (
    <MobileShell title="Dashboard Saya">
      <div className="space-y-6 text-left pb-16">
        {/* 1. Personal Greeting & Quick Action Header */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-r from-nc-navy via-slate-900 to-indigo-950 p-6 sm:p-7 text-white shadow-lg">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-nc-pink-500/20 blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -bottom-16 w-80 h-80 rounded-full bg-nc-blue-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-200 border border-white/15">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Dashboard Aktivitas Pribadi</span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
                {greeting},{" "}
                <span className="bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent">
                  {displayName}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pantau seluruh laporan bencana, riwayat donasi dan verifikasi bukti, status pendaftaran relawan, permohonan bantuan, serta diskusi forum Anda dalam satu tempat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="gradient"
                size="sm"
                onClick={() => setIsReportModalOpen(true)}
                leftIcon={<FilePlus2 className="h-4 w-4" />}
              >
                Buat Laporan Baru
              </Button>
              <Link href="/app/aid">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                >
                  Ajukan Bantuan
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Dynamic BMKG Emergency Alert Banner */}
        <EmergencyAlertBanner />

        {/* 3. 4 Kartu Ringkasan Aktivitas Pengguna (Data Aktual API) */}
        <section aria-label="Ringkasan Aktivitas Saya" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-extrabold text-nc-navy">
              Ringkasan Aktivitas Anda
            </h3>
            <span className="text-[11px] font-medium text-nc-gray">
              Data akun {user?.email || "terautentikasi"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/app/reports" className="group block">
              <Card className="h-full rounded-2xl border border-nc-border bg-white p-5 hover:border-rose-300 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-nc-gray">Laporan Bencana</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <FileText className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black text-nc-navy tabular-nums">
                  {isAuthLoading || isReportsLoading ? "..." : reportsCount}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-nc-gray">
                  <span>Laporan yang dikirim</span>
                  <ArrowRight className="h-3.5 w-3.5 text-rose-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            </Link>

            <Link href="/app/donations" className="group block">
              <Card className="h-full rounded-2xl border border-nc-border bg-white p-5 hover:border-nc-pink-300 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-nc-gray">Donasi Saya</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-500">
                    <Heart className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black text-nc-navy tabular-nums">
                  {isAuthLoading || isDonationsLoading ? "..." : donationsCount}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-nc-gray">
                  <span>Transaksi donasi dilakukan</span>
                  <ArrowRight className="h-3.5 w-3.5 text-nc-pink-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            </Link>

            <Link href="/app/volunteer" className="group block">
              <Card className="h-full rounded-2xl border border-nc-border bg-white p-5 hover:border-nc-purple-300 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-nc-gray">Aktivitas Relawan</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nc-purple-50 text-nc-purple-600">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black text-nc-navy tabular-nums">
                  {isAuthLoading || isVolAppsLoading ? "..." : volunteerCount}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-nc-gray">
                  <span>Pendaftaran & penugasan</span>
                  <ArrowRight className="h-3.5 w-3.5 text-nc-purple-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            </Link>

            <Link href="/app/activity?tab=forum" className="group block">
              <Card className="h-full rounded-2xl border border-nc-border bg-white p-5 hover:border-nc-blue-300 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-nc-gray">Aktivitas Forum</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600">
                    <MessagesSquare className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black text-nc-navy tabular-nums">
                  {isAuthLoading || isForumLoading ? "..." : forumActivityCount}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-nc-gray">
                  <span>{myForumPosts.length} postingan dibuat</span>
                  <ArrowRight className="h-3.5 w-3.5 text-nc-blue-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            </Link>
          </div>
        </section>

        {/* 4. Status Aktivitas Terbaru (Milik Pengguna yang Sedang Login) */}
        <section aria-label="Status Aktivitas Terbaru" className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-nc-pink-500" />
              <h3 className="text-sm sm:text-base font-extrabold text-nc-navy">
                Status Aktivitas Terbaru
              </h3>
            </div>
            <Link
              href="/app/activity"
              className="inline-flex items-center gap-1 text-xs font-bold text-nc-pink-500 hover:underline"
            >
              <span>Riwayat Lengkap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* A. Status Laporan Bencana */}
            <Card className="rounded-2xl border border-nc-border bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                      <FileText className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-nc-navy">Status Laporan Bencana</h4>
                  </div>
                  {latestReport && <StatusBadge status={latestReport.status} />}
                </div>

                {isReportsLoading ? (
                  <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                ) : !latestReport ? (
                  <div className="rounded-xl border border-dashed border-nc-border bg-slate-50/70 p-4 text-xs text-nc-gray">
                    <p className="font-semibold text-nc-navy">Belum ada laporan bencana dikirim.</p>
                    <p className="mt-1">Laporan yang Anda kirimkan akan menampilkan progres verifikasi di sini.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-nc-navy truncate">
                        {latestReport.disasterType} — {latestReport.address}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 shrink-0">
                        {latestReport.id}
                      </span>
                    </div>
                    <p className="text-slate-600 line-clamp-2">{latestReport.description}</p>
                    {latestReport.status === "REJECTED" && latestReport.verificationCase?.decisionReason && (
                      <p className="text-red-700 font-semibold">
                        Alasan: {latestReport.verificationCase.decisionReason}
                      </p>
                    )}
                    {latestReport.status === "NEEDS_MORE_INFORMATION" &&
                      latestReport.verificationCase?.requestedEvidence && (
                        <p className="text-amber-800 font-semibold">
                          Diminta petugas: {latestReport.verificationCase.requestedEvidence}
                        </p>
                      )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <Link
                  href="/app/reports"
                  className="font-semibold text-nc-gray hover:text-nc-navy"
                >
                  Semua Laporan ({myReports.length})
                </Link>
                {latestReport ? (
                  <Link
                    href={`/app/reports/${latestReport.id}`}
                    className="inline-flex items-center gap-1 font-bold text-nc-pink-500 hover:underline"
                  >
                    <span>Detail Laporan</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-nc-pink-500 hover:underline"
                  >
                    <span>Kirim Laporan</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </Card>

            {/* B. Status Donasi & Verifikasi Bukti */}
            <Card className="rounded-2xl border border-nc-border bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-500">
                      <Heart className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-nc-navy">Status Donasi & Verifikasi</h4>
                  </div>
                  {latestDonation && <StatusBadge status={latestDonation.status} />}
                </div>

                {isDonationsLoading ? (
                  <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                ) : !latestDonation ? (
                  <div className="rounded-xl border border-dashed border-nc-border bg-slate-50/70 p-4 text-xs text-nc-gray">
                    <p className="font-semibold text-nc-navy">Belum ada riwayat transaksi donasi.</p>
                    <p className="mt-1">Transaksi donasi dan status verifikasi bukti pembayaran Anda akan tampil di sini.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-nc-navy truncate">
                        {latestDonation.campaignTitle}
                      </span>
                      <span className="font-extrabold text-nc-pink-600 tabular-nums shrink-0">
                        Rp {latestDonation.amount.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Ref: <span className="font-mono font-semibold">{latestDonation.reference}</span> • {latestDonation.paymentMethod}
                    </p>
                    {latestDonation.verificationNote && (
                      <p className="text-slate-700 font-medium">
                        Catatan verifikasi: {latestDonation.verificationNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <Link
                  href="/app/donations"
                  className="font-semibold text-nc-gray hover:text-nc-navy"
                >
                  Semua Donasi ({myDonations.length})
                </Link>
                {latestDonation ? (
                  <Link
                    href={`/app/donations?tx=${encodeURIComponent(latestDonation.id)}`}
                    className="inline-flex items-center gap-1 font-bold text-nc-pink-500 hover:underline"
                  >
                    <span>Detail Donasi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <Link
                    href="/campaigns"
                    className="inline-flex items-center gap-1 font-bold text-nc-pink-500 hover:underline"
                  >
                    <span>Lihat Kampanye</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </Card>

            {/* C. Status Pendaftaran Relawan */}
            <Card className="rounded-2xl border border-nc-border bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-nc-purple-50 text-nc-purple-600">
                      <Users className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-nc-navy">Status Pendaftaran Relawan</h4>
                  </div>
                  {latestVolunteerApp && <StatusBadge status={latestVolunteerApp.status} />}
                </div>

                {isVolAppsLoading ? (
                  <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                ) : !latestVolunteerApp ? (
                  <div className="rounded-xl border border-dashed border-nc-border bg-slate-50/70 p-4 text-xs text-nc-gray">
                    <p className="font-semibold text-nc-navy">Belum ada pendaftaran relawan aktif.</p>
                    <p className="mt-1">Status seleksi relawan dan surat penugasan lapangan Anda akan tampil di sini.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 text-xs space-y-1.5">
                    <p className="font-bold text-nc-navy truncate">
                      {latestVolunteerApp.opportunityTitle}
                    </p>
                    <p className="text-slate-600">
                      {latestVolunteerApp.incidentTitle} • Ketersediaan: {latestVolunteerApp.profileSnapshot.availability}
                    </p>
                    {latestAssignment && (
                      <p className="text-emerald-700 font-semibold">
                        Penugasan: {latestAssignment.teamName || "Regu Lapangan"} ({latestAssignment.status}) — {latestAssignment.location}
                      </p>
                    )}
                    {latestVolunteerApp.reviewNotes && (
                      <p className="text-slate-600 italic">
                        Catatan: {latestVolunteerApp.reviewNotes}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <Link
                  href="/app/volunteer"
                  className="font-semibold text-nc-gray hover:text-nc-navy"
                >
                  Semua Pendaftaran ({myVolunteerApps.length})
                </Link>
                <Link
                  href={latestVolunteerApp ? "/app/volunteer" : "/volunteers"}
                  className="inline-flex items-center gap-1 font-bold text-nc-purple-600 hover:underline"
                >
                  <span>{latestVolunteerApp ? "Detail Relawan" : "Lihat Peluang"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>

            {/* D. Status Permohonan Bantuan */}
            <Card className="rounded-2xl border border-nc-border bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Package className="h-4 w-4" />
                    </span>
                    <h4 className="text-sm font-bold text-nc-navy">Status Permohonan Bantuan</h4>
                  </div>
                  {latestAid && <StatusBadge status={latestAid.status} />}
                </div>

                {isAidLoading ? (
                  <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                ) : !latestAid ? (
                  <div className="rounded-xl border border-dashed border-nc-border bg-slate-50/70 p-4 text-xs text-nc-gray">
                    <p className="font-semibold text-nc-navy">Belum ada permohonan bantuan diajukan.</p>
                    <p className="mt-1">Ajukan kebutuhan logistik posko bila wilayah Anda memerlukan bantuan darurat.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-nc-navy truncate">
                        {latestAid.category} ({latestAid.quantity} {latestAid.unit})
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 shrink-0">
                        {latestAid.id}
                      </span>
                    </div>
                    <p className="text-slate-600 truncate">Lokasi: {latestAid.location}</p>
                    {latestAid.assignedCourier && (
                      <p className="text-nc-blue-600 font-semibold">
                        Kurir / Armada: {latestAid.assignedCourier}
                      </p>
                    )}
                    {latestAid.rejectionReason && (
                      <p className="text-amber-800 font-semibold">
                        Catatan: {latestAid.rejectionReason}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <Link
                  href="/app/aid"
                  className="font-semibold text-nc-gray hover:text-nc-navy"
                >
                  Semua Pengajuan ({myAidRequests.length})
                </Link>
                <Link
                  href={latestAid ? `/app/aid/${latestAid.id}` : "/app/aid"}
                  className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                >
                  <span>{latestAid ? "Detail Bantuan" : "Ajukan Bantuan"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          </div>
        </section>

        {/* 5. Navigasi Sekunder: Informasi & Eksplorasi Publik */}
        <Card className="rounded-2xl border border-nc-border bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-nc-blue-500" />
              <div>
                <h3 className="text-sm font-bold text-nc-navy">Informasi & Eksplorasi Publik</h3>
                <p className="text-xs text-nc-gray">
                  Akses cepat halaman informasi bencana, peta sebaran, kampanye, relawan, dan forum terbuka.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <Link
              href="/map"
              className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 font-semibold text-nc-navy hover:border-nc-blue-300 hover:bg-nc-blue-50/40 transition-colors"
            >
              <MapIcon className="h-4 w-4 text-nc-blue-500 shrink-0" />
              <span className="truncate">Disaster Map</span>
            </Link>
            <Link
              href="/campaigns"
              className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 font-semibold text-nc-navy hover:border-nc-pink-300 hover:bg-nc-pink-50/40 transition-colors"
            >
              <Heart className="h-4 w-4 text-nc-pink-500 shrink-0" />
              <span className="truncate">Kampanye Donasi</span>
            </Link>
            <Link
              href="/volunteers"
              className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 font-semibold text-nc-navy hover:border-nc-purple-300 hover:bg-nc-purple-50/40 transition-colors"
            >
              <Users className="h-4 w-4 text-nc-purple-600 shrink-0" />
              <span className="truncate">Program Relawan</span>
            </Link>
            <Link
              href="/forum"
              className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 font-semibold text-nc-navy hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
            >
              <MessagesSquare className="h-4 w-4 text-emerald-600 shrink-0" />
              <span className="truncate">Forum Komunitas</span>
            </Link>
          </div>
        </Card>
      </div>

      <CreateReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSuccess={() => {
          refreshReports();
        }}
      />
    </MobileShell>
  );
}
