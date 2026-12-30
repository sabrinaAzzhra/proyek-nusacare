"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Heart,
  Users,
  MapPin,
  FilePlus2,
  ArrowRight,
  Radio,
  AlertTriangle,
} from "lucide-react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LazyMapContainer } from "@/components/maps/LazyMapContainer";
import { useAuth } from "@/lib/auth/AuthContext";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useDonationCampaigns } from "@/features/donations/hooks/useDonations";
import { useVolunteerOpportunities } from "@/features/volunteers/hooks/useVolunteers";

export default function PublicHomePage() {
  const { isAuthenticated, role } = useAuth();
  const isGuest = !isAuthenticated || role === "guest";

  const { incidents, isLoading: isIncidentsLoading } = useIncidents();
  const { campaigns, isLoading: isCampaignsLoading } = useDonationCampaigns();
  const { opportunities, isLoading: isOppsLoading } = useVolunteerOpportunities();

  const activeIncidents = useMemo(
    () => (incidents || []).filter((i) => i.status !== "CLOSED"),
    [incidents]
  );
  const activeCampaigns = useMemo(
    () => (campaigns || []).filter((c) => c.status === "ACTIVE" || c.status === "CLOSING"),
    [campaigns]
  );
  const openOpportunities = useMemo(
    () => (opportunities || []).filter((o) => o.status === "OPEN"),
    [opportunities]
  );

  const featuredIncident = activeIncidents[0] || incidents[0] || null;
  const dashboardHref =
    role === "user"
      ? "/app/reports/new"
      : role === "officer"
      ? "/officer"
      : role === "partner"
      ? "/partner"
      : "/admin";

  return (
    <div className="space-y-14 sm:space-y-16 py-8 sm:py-12">
      {/* 1. Split Editorial Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Mission Headline, Actions & Verified Live Stats */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-nc-navy tracking-tight leading-[1.15] text-balance">
              Respons Cepat Bencana,{" "}
              <span className="text-nc-blue-500">Komunitas Lebih Tangguh</span>
            </h1>

            <p className="text-body text-nc-slate max-w-2xl leading-relaxed">
              Platform tanggap bencana nasional yang menghubungkan warga, petugas verifikasi lapangan, mitra relawan, dan penyaluran bantuan dalam satu alur informasi yang terkoordinasi dan transparan.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/map">
                <Button
                  variant="secondary"
                  size="md"
                  leftIcon={<MapPin className="h-4 w-4" />}
                >
                  Lihat Peta Bencana
                </Button>
              </Link>
              <Link href="/campaigns">
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<Heart className="h-4 w-4 text-nc-pink-500" />}
                >
                  Kampanye Donasi
                </Button>
              </Link>
              <Link
                href={
                  isGuest
                    ? "/login?reason=report_required&next=/app/reports/new"
                    : dashboardHref
                }
              >
                <Button
                  variant="navy"
                  size="md"
                  leftIcon={<FilePlus2 className="h-4 w-4" />}
                >
                  {isGuest ? "Masuk untuk Melapor" : "Buka Dashboard Saya"}
                </Button>
              </Link>
            </div>

            {/* Live Verified Telemetry Strip */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-3 border-t border-nc-border">
              <div className="rounded-xl border border-nc-border bg-nc-surface p-3.5 shadow-nc-sm">
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Insiden Aktif
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-nc-navy tabular-nums">
                  {isIncidentsLoading ? "..." : activeIncidents.length}
                </p>
              </div>
              <div className="rounded-xl border border-nc-border bg-nc-surface p-3.5 shadow-nc-sm">
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Kampanye Aktif
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-nc-blue-600 tabular-nums">
                  {isCampaignsLoading ? "..." : activeCampaigns.length}
                </p>
              </div>
              <div className="rounded-xl border border-nc-border bg-nc-surface p-3.5 shadow-nc-sm">
                <span className="text-[11px] font-semibold text-nc-gray block">
                  Posisi Relawan
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-nc-navy tabular-nums">
                  {isOppsLoading ? "..." : openOpportunities.length}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Indonesia Spatial Response Visual Card */}
          <div className="lg:col-span-5">
            <Card className="overflow-hidden rounded-card border border-nc-border bg-nc-surface p-0 shadow-nc-md">
              <div className="relative h-64 sm:h-72 w-full bg-nc-navy">
                <img
                  src="/images/covers/hero-indonesia-map.jpg"
                  alt="Pemantauan Wilayah Tanggap Bencana Indonesia NusaCare"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-nc-navy/90 px-3 py-1 text-[11px] font-bold text-white border border-white/15 backdrop-blur-sm">
                  <Radio className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Pemantauan Nasional Terverifikasi</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-left text-white space-y-1.5">
                  {featuredIncident ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-nc-pink-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {featuredIncident.disasterType}
                        </span>
                        <span className="text-[11px] font-medium text-slate-200 truncate">
                          {featuredIncident.address}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-bold leading-snug line-clamp-2">
                        {featuredIncident.title}
                      </p>
                      <p className="text-[11px] text-slate-200 line-clamp-1">
                        Prioritas {featuredIncident.priority} • Terverifikasi petugas
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold">Pusat Koordinasi Kemanusiaan Indonesia</p>
                      <p className="text-xs text-slate-200">
                        Data kejadian divalidasi oleh petugas lapangan dan mitra resmi BPBD/PMI.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 bg-nc-surface px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-nc-slate">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  Siap Pantau Kejadian &amp; Penyaluran
                </span>
                <Link
                  href="/map"
                  className="inline-flex items-center gap-1 font-bold text-nc-blue-600 hover:underline shrink-0"
                >
                  <span>Buka Peta</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. Live Monitoring Disaster Map Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="text-left">
            <h2 className="text-h2 font-extrabold text-nc-navy">
              Peta Sebaran Bencana Nasional
            </h2>
            <p className="text-body-sm text-nc-gray mt-1 max-w-2xl">
              Informasi insiden bencana yang telah melewati tahapan verifikasi resmi petugas lapangan NusaCare.
            </p>
          </div>
          <Link href="/map" className="shrink-0">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Layar Penuh Peta
            </Button>
          </Link>
        </div>

        <LazyMapContainer />

        {/* Verified Active Incident Highlights */}
        {activeIncidents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {activeIncidents.slice(0, 3).map((inc) => (
              <Card
                key={inc.id}
                className="rounded-card border border-nc-border bg-nc-surface p-4 shadow-nc-sm hover:border-nc-blue-500/50 transition-colors text-left flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-nc-navy">
                      <AlertTriangle className="h-3.5 w-3.5 text-nc-pink-500 shrink-0" />
                      {inc.disasterType}
                    </span>
                    <StatusBadge status={inc.status} />
                  </div>
                  <h3 className="text-sm font-bold text-nc-navy line-clamp-1">
                    {inc.title}
                  </h3>
                  <p className="text-xs text-nc-gray flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
                    <span className="truncate">{inc.address}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-nc-border/70 text-[11px]">
                  <span className="font-semibold text-nc-slate">
                    Prioritas {inc.priority}
                  </span>
                  <Link
                    href="/map"
                    className="font-bold text-nc-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Detail Peta</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 3. Alur Terstruktur Respons Bencana */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-left sm:text-center mb-8">
          <h2 className="text-h2 font-extrabold text-nc-navy">
            Alur Terstruktur Respons Bencana
          </h2>
          <p className="text-body-sm text-nc-gray mt-1.5 max-w-2xl sm:mx-auto">
            Dari pelaporan warga hingga pemulihan lapangan dengan verifikasi berlapis dan transparansi akuntabel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-card border border-nc-border bg-nc-surface p-6 shadow-nc-sm text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600 mb-4">
              <MapPin className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">1. Laporan Cepat</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              Masyarakat melaporkan kejadian awal dengan titik lokasi dan bukti foto tanpa prosedur yang rumit.
            </CardDescription>
          </Card>

          <Card className="rounded-card border border-nc-border bg-nc-surface p-6 shadow-nc-sm text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-nc-navy mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">2. Verifikasi Lapangan</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              Petugas dan mitra memvalidasi fakta dan bukti pendukung sebelum insiden resmi dipublikasikan.
            </CardDescription>
          </Card>

          <Card className="rounded-card border border-nc-border bg-nc-surface p-6 shadow-nc-sm text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-nc-pink-50 text-nc-pink-500 mb-4">
              <Heart className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">3. Bantuan Berbasis Kebutuhan</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              Program donasi dan relawan dibuka terarah sesuai hasil asesmen kebutuhan aktual di posko.
            </CardDescription>
          </Card>

          <Card className="rounded-card border border-nc-border bg-nc-surface p-6 shadow-nc-sm text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-nc-success mb-4">
              <Users className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">4. Distribusi Transparan</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              Pelacakan bantuan dari sumber hingga penerima disertai laporan penggunaan dana terbuka.
            </CardDescription>
          </Card>
        </div>
      </section>
    </div>
  );
}
