"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  FilePlus2,
  Heart,
  Users,
  Package,
  ArrowRight,
  ShieldCheck,
  Radio,
  FileText,
  Clock,
  MapPin,
  Sparkles,
  ChevronRight,
  Activity,
} from "lucide-react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useReports } from "@/features/reports/hooks/useReports";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { useVolunteerCampaigns } from "@/features/volunteers/hooks/useVolunteers";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { useAuth } from "@/lib/auth/AuthContext";
import { EmergencyAlertBanner } from "@/features/alerts/components/EmergencyAlertBanner";
import { SmartRecommendationSection } from "@/features/smart-engine/components/SmartRecommendationSection";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { CreateReportModal } from "@/features/reports/components/ReportForm";
import { getDefaultDisasterImage } from "@/lib/data/mockStore";

export default function UserHomePage() {
  const { user } = useAuth();
  const userId = user?.id || "user-1";
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const { incidents, isLoading } = useIncidents("ALL");
  const activeIncidents = incidents.filter((i) => i.status !== "CLOSED");

  // Personal Activity Summary
  const { allReports, refresh: refreshReports } = useReports();
  const myReports = allReports.filter(
    (r) =>
      !user ||
      r.reporter?.id === user.id ||
      r.reporter?.email === user.email ||
      user?.email === "user@nusacare.id"
  );
  const aidFilters = useMemo(() => ({ requesterId: userId }), [userId]);

  const { campaigns: donationCampaigns } = useDonationCampaigns();
  const activeDonationCampaigns = useMemo(
    () => donationCampaigns.filter((c) => c.status === "ACTIVE" || c.status === "CLOSING"),
    [donationCampaigns]
  );
  const { campaigns: volunteerCampaigns } = useVolunteerCampaigns();
  const activeVolunteerCampaigns = useMemo(
    () => volunteerCampaigns.filter((c) => c.status === "ACTIVE" || c.status === "IN_OPERATION"),
    [volunteerCampaigns]
  );
  const { requests: myAidRequests } = useAidRequests(aidFilters);

  // Time-based greeting helper
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  }, []);

  return (
    <MobileShell title="NusaCare">
      <div className="space-y-6 text-left pb-16">
        {/* ========================================================= */}
        {/* 1. EXECUTIVE WELCOME & REAL-TIME SITUATION HEADER        */}
        {/* ========================================================= */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-7 text-white shadow-lg">
          {/* Ambient luminous glow accents */}
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -bottom-16 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/10 text-rose-300 border border-white/15 backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                  </span>
                  Portal Siaga Tanggap Bencana
                </span>
                <span className="hidden sm:inline-block text-white/40">•</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Sistem Siaga Nasional Aktif
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
                {greeting},{" "}
                <span className="bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent">
                  {user?.name?.toLowerCase().includes("demo user") ? "User" : (user?.name || "User")}
                </span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
                Pantau peringatan darurat resmi BMKG, koordinasi logistik kemanusiaan, serta status posko penanganan bencana di sekitar Anda.
              </p>
            </div>

            {/* Quick Metrics Capsule */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-rose-300 block uppercase tracking-wider">
                  Bencana Aktif
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {activeIncidents.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-blue-300 block uppercase tracking-wider">
                  Laporan Anda
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {myReports.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-purple-300 block uppercase tracking-wider">
                  Kegiatan Relawan
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {activeVolunteerCampaigns.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. DYNAMIC EMERGENCY ALERT BANNER (BMKG REAL-TIME)       */}
        {/* ========================================================= */}
        <EmergencyAlertBanner />

        {/* ========================================================= */}
        {/* 3. RESPONSIVE DASHBOARD GRID (2 COLS LEFT, 1 COL RIGHT)  */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* ========================================================= */}
          {/* LEFT COLUMN (8 Cols): KASUS BENCANA & REKOMENDASI CERDAS  */}
          {/* ========================================================= */}
          <div className="lg:col-span-8 space-y-7">
            {/* Active Disasters Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200 shadow-2xs">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span>Kasus Bencana Aktif</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-rose-100 text-rose-800">
                        {activeIncidents.length}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Laporan kejadian darurat yang telah diverifikasi oleh petugas lapangan
                    </p>
                  </div>
                </div>

                <Link
                  href="/app/explore"
                  className="group inline-flex items-center gap-1.5 text-xs font-black text-rose-600 hover:text-rose-700 bg-rose-50/80 hover:bg-rose-100/80 px-3 py-1.5 rounded-xl transition-all"
                >
                  <span>Lihat Semua</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-3.5">
                  <div className="h-40 rounded-3xl bg-slate-200/60 animate-pulse" />
                  <div className="h-40 rounded-3xl bg-slate-200/60 animate-pulse" />
                </div>
              ) : activeIncidents.length === 0 ? (
                <Card className="p-8 text-center rounded-3xl border border-slate-200/80 bg-white/60 text-xs text-slate-500 space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <p className="font-bold text-slate-800 text-sm">Semua Wilayah Terpantau Aman</p>
                  <p className="text-slate-500 text-xs max-w-md mx-auto">
                    Saat ini tidak ada laporan bencana aktif yang memerlukan tanggap darurat khusus.
                  </p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {activeIncidents.map((inc) => {
                    const photo =
                      inc.imageUrl ||
                      inc.evidencePool?.[0]?.mediaUrl ||
                      inc.photos?.[0] ||
                      getDefaultDisasterImage(inc.disasterType);

                    return (
                      <Card
                        key={inc.id}
                        className="group overflow-hidden rounded-3xl border border-slate-200/90 bg-white hover:border-rose-300 hover:shadow-xl transition-all duration-300 p-0 text-left"
                      >
                        <div className="flex flex-col sm:flex-row items-stretch">
                          {/* Gambar Lokasi Kejadian */}
                          <div className="relative w-full sm:w-52 h-44 sm:h-auto shrink-0 bg-slate-900 overflow-hidden">
                            <img
                              src={photo}
                              alt={inc.title}
                              onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                const fallback = getDefaultDisasterImage(inc.disasterType);
                                if (target.src !== fallback) {
                                  target.src = fallback;
                                }
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                            />
                            {/* Gradient shadow overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                            {/* Badge Jenis Bencana */}
                            <div className="absolute top-3 left-3">
                              <span className="text-[10px] font-black uppercase tracking-wider text-white bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-xs">
                                {inc.disasterType}
                              </span>
                            </div>

                            {/* Status Verified Indicator on Image */}
                            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] font-bold text-white drop-shadow-md">
                              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                              <span>Respon Lapangan</span>
                            </div>
                          </div>

                          {/* Konten Berita Kasus Bencana */}
                          <div className="p-5 flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/60">
                                  #{inc.id}
                                </span>
                                <StatusBadge status={inc.status} />
                              </div>

                              <h4 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-1 tracking-tight">
                                {inc.title}
                              </h4>

                              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed font-normal">
                                {inc.description || inc.address}
                              </p>

                              <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                                <span className="truncate">{inc.address}</span>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" />
                                {new Date(inc.occurredAt || inc.createdAt).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>

                              <Link
                                href={`/app/incidents/${inc.id}`}
                                className="group/btn inline-flex items-center gap-1.5 font-black text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/80 px-3.5 py-1.5 rounded-xl transition-all"
                              >
                                <span>Buka Rincian</span>
                                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Donation Campaigns Transparency Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-50 text-pink-600 border border-pink-200 shadow-2xs">
                    <Heart className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                      Transparansi Penggalangan Dana Bencana
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Progres penghimpunan dan penyaluran dana kampanye resmi NusaCare
                    </p>
                  </div>
                </div>

                <Link
                  href="/app/donations"
                  className="group inline-flex items-center gap-1.5 text-xs font-black text-pink-600 hover:text-pink-700 bg-pink-50/80 hover:bg-pink-100/80 px-3 py-1.5 rounded-xl transition-all"
                >
                  <span>Semua Kampanye</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {activeDonationCampaigns.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDonationCampaigns.slice(0, 2).map((camp) => (
                    <DonationCampaignCard
                      key={camp.id}
                      campaign={camp}
                      detailHref={`/app/donations/${camp.id}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Phase 4: Smart Recommendation Section */}
            <div className="pt-2">
              <SmartRecommendationSection />
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN (4 Cols): LAYANAN & RINGKASAN AKTIVITAS     */}
          {/* ========================================================= */}
          <div className="lg:col-span-4 space-y-6">
            {/* 1. Quick Actions: Layanan Tanggap Darurat (Master Spec Section 7.2) */}
            <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/70 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                    Layanan Tanggap Darurat
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    Aksi cepat pelaporan dan bantuan kemanusiaan
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-left">
                {/* 1. Lapor */}
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(true)}
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-rose-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-500/25 shadow-md group-hover:scale-105 transition-transform">
                      <FilePlus2 className="h-5 w-5" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-black text-slate-900 block group-hover:text-rose-600 transition-colors">
                      Lapor
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block">
                      Bencana Baru
                    </span>
                  </div>
                </button>

                {/* 2. Informasi Donasi */}
                <Link
                  href="/app/donations"
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/25 shadow-md group-hover:scale-105 transition-transform">
                      <Heart className="h-5 w-5" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-black text-slate-900 block group-hover:text-blue-600 transition-colors">
                      Info Donasi
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block">
                      Transparansi Dana
                    </span>
                  </div>
                </Link>

                {/* 3. Informasi Relawan */}
                <Link
                  href="/app/volunteer"
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:border-purple-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-purple-500/25 shadow-md group-hover:scale-105 transition-transform">
                      <Users className="h-5 w-5" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-black text-slate-900 block group-hover:text-purple-600 transition-colors">
                      Relawan
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block">
                      Info & Pantau
                    </span>
                  </div>
                </Link>

                {/* 4. Bantuan */}
                <Link
                  href="/app/aid"
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25 shadow-md group-hover:scale-105 transition-transform">
                      <Package className="h-5 w-5" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-black text-slate-900 block group-hover:text-emerald-600 transition-colors">
                      Bantuan
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block">
                      Posko & Logistik
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            {/* 2. Personal Activity Summary (Master Spec Section 6.1) */}
            <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/70 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Clock className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                    Ringkasan Aktivitas Saya
                  </h3>
                </div>

                <Link
                  href="/app/activity"
                  className="group inline-flex items-center gap-1 text-xs font-black text-rose-600 hover:text-rose-700"
                >
                  <span>Semua</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-left">
                {/* Laporan */}
                <Link
                  href="/app/reports"
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:border-rose-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Laporan</span>
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-50 text-rose-600">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
                    {myReports.length}
                  </p>
                  <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
                    Bencana Terkirim
                  </span>
                </Link>

                {/* Informasi Kampanye Donasi */}
                <Link
                  href="/app/donations"
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:border-blue-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Kampanye</span>
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                      <Heart className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
                    {activeDonationCampaigns.length}
                  </p>
                  <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
                    Transparansi Aktif
                  </span>
                </Link>

                {/* Informasi Relawan */}
                <Link
                  href="/app/volunteer"
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:border-purple-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Relawan</span>
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-purple-50 text-purple-600">
                      <Users className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
                    {activeVolunteerCampaigns.length}
                  </p>
                  <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
                    Kegiatan Aktif
                  </span>
                </Link>

                {/* Bantuan */}
                <Link
                  href="/app/aid"
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:border-emerald-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Bantuan</span>
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                      <Package className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
                    {myAidRequests.length}
                  </p>
                  <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
                    Permohonan Logistik
                  </span>
                </Link>
              </div>
            </div>

            {/* 3. Latest Official Updates (Master Spec Section 6.1) */}
            <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/70 p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
                  <span>Pembaruan Resmi NusaCare</span>
                </h3>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-black text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" /> Posko Wilayah Jawa Barat
                  </span>
                  <span className="text-slate-400 font-medium">Baru saja</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Tim asesmen lapangan NusaCare telah tiba di wilayah Garut Selatan untuk memvalidasi kebutuhan pengungsi dan penyaluran logistik darurat.
                </p>
              </div>
            </div>
          </div>
        </div>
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
