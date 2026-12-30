"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Heart, Users, MapPin, Sparkles, FilePlus2 } from "lucide-react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LazyMapContainer } from "@/components/maps/LazyMapContainer";
import { useAuth } from "@/lib/auth/AuthContext";

export default function PublicHomePage() {
  const { isAuthenticated, role } = useAuth();
  const isGuest = !isAuthenticated || role === "guest";

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-pill border border-nc-pink-500/20 bg-nc-pink-50/60 px-4 py-1.5 text-caption font-bold text-nc-pink-500 mb-6">
          <Sparkles className="h-4 w-4" />
          <span>National Disaster Response Platform</span>
        </div>

        <h1 className="text-display font-extrabold text-nc-navy tracking-tight max-w-4xl mx-auto">
          Respons Cepat Bencana,{" "}
          <span className="bg-nc-gradient bg-clip-text text-transparent">
            Komunitas Lebih Tangguh
          </span>
        </h1>

        <p className="mt-4 text-body text-nc-slate max-w-2xl mx-auto leading-relaxed">
          NusaCare menghubungkan masyarakat, petugas verifikasi lapangan, mitra relawan, dan pemerintah dalam penanganan bencana yang terkoordinasi, akurat, dan transparan.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/map">
            <Button variant="outline" size="md" leftIcon={<MapPin className="h-4 w-4 text-nc-blue-500" />}>
              Lihat Peta Bencana
            </Button>
          </Link>
          <Link href="/campaigns">
            <Button variant="outline" size="md" leftIcon={<Heart className="h-4 w-4 text-nc-pink-500" />}>
              Kampanye Donasi
            </Button>
          </Link>
          <Link
            href={
              isGuest
                ? "/login?reason=report_required&next=/app/reports/new"
                : role === "user"
                ? "/app/reports/new"
                : role === "officer"
                ? "/officer"
                : role === "partner"
                ? "/partner"
                : "/admin"
            }
          >
            <Button variant="gradient" size="md" leftIcon={<FilePlus2 className="h-4 w-4" />}>
              {isGuest ? "Masuk untuk Melapor & Beraktivitas" : "Buka Dashboard Saya"}
            </Button>
          </Link>
        </div>
      </section>

      {/* Disaster Map Foundation Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <span className="text-caption font-bold uppercase tracking-wider text-nc-blue-500">
              Live Monitoring
            </span>
            <h2 className="text-h2 font-extrabold text-nc-navy">
              Peta Sebaran Bencana Nasional
            </h2>
          </div>
          <p className="text-body-sm text-nc-gray max-w-md">
            Informasi insiden bencana yang telah melewati tahapan verifikasi resmi petugas lapangan NusaCare.
          </p>
        </div>

        <LazyMapContainer />
      </section>

      {/* Core Principles Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h3 className="text-h2 font-bold text-nc-navy">
            Alur Terstruktur Respons Bencana
          </h3>
          <p className="text-body-sm text-nc-gray mt-2">
            Dari laporan masyarakat hingga pemulihan dan transparansi akuntabel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card interactive>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-nc-pink-50 text-nc-pink-500 mb-4">
              <MapPin className="h-6 w-6" />
            </div>
            <CardTitle>1. Laporan Cepat</CardTitle>
            <CardDescription className="mt-2">
              Masyarakat melaporkan kejadian awal tanpa dibebani estimasi teknis yang rumit.
            </CardDescription>
          </Card>

          <Card interactive>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-nc-blue-50 text-nc-blue-500 mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle>2. Verifikasi Lapangan</CardTitle>
            <CardDescription className="mt-2">
              Petugas dan mitra memvalidasi fakta dan bukti pendukung sebelum insiden resmi dibuat.
            </CardDescription>
          </Card>

          <Card interactive>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-nc-purple-50 text-nc-purple-500 mb-4">
              <Heart className="h-6 w-6" />
            </div>
            <CardTitle>3. Bantuan Berbasis Kebutuhan</CardTitle>
            <CardDescription className="mt-2">
              Program donasi dan relawan diaktifkan secara mandiri sesuai hasil assessment aktual.
            </CardDescription>
          </Card>

          <Card interactive>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-nc-success mb-4">
              <Users className="h-6 w-6" />
            </div>
            <CardTitle>4. Distribusi Transparan</CardTitle>
            <CardDescription className="mt-2">
              Pelacakan bantuan dari sumber hingga penerima dengan laporan penggunaan yang terbuka.
            </CardDescription>
          </Card>
        </div>
      </section>
    </div>
  );
}
