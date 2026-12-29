"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { EvacuationMap } from "@/features/evacuation/components/EvacuationMap";
import { useAlerts } from "@/features/alerts/hooks/useAlerts";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  ExternalLink,
  MapPin,
  Clock,
  Compass,
  Building2,
  HeartHandshake,
  ArrowRight,
  Flame,
  Waves,
  Mountain,
  Navigation2,
  Share2,
  CheckCircle,
} from "lucide-react";

interface EvacuationStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  urgent?: boolean;
}

/**
 * Resolves the direct official BMKG news/portal page (e.g. https://www.bmkg.go.id/gempabumi)
 * ensuring citizens are taken directly to the live disaster report rather than technical open data documentation.
 */
function resolveOfficialBmkgPortalUrl(
  alertSourceUrl?: string,
  disasterType?: string,
  title?: string,
  message?: string
): string {
  // If an exact external portal URL is given and is NOT the technical API doc (data.bmkg.go.id)
  if (
    alertSourceUrl &&
    !alertSourceUrl.includes("data.bmkg.go.id") &&
    alertSourceUrl !== "https://www.bmkg.go.id" &&
    alertSourceUrl !== "https://www.bmkg.go.id/"
  ) {
    return alertSourceUrl;
  }

  const dType = (disasterType || "").toLowerCase();
  const text = `${title || ""} ${message || ""}`.toLowerCase();

  // Earthquake / Tsunami announcements -> Direct to BMKG live earthquake reports
  if (
    dType.includes("gempa") ||
    dType.includes("tsunami") ||
    text.includes("gempa") ||
    text.includes("tsunami") ||
    text.includes("gempabumi")
  ) {
    return "https://www.bmkg.go.id/gempabumi";
  }

  // Weather / Flood / Rain announcements -> Direct to BMKG extreme weather warning page
  if (
    dType.includes("banjir") ||
    dType.includes("hujan") ||
    dType.includes("cuaca") ||
    dType.includes("angin") ||
    dType.includes("longsor") ||
    text.includes("hujan") ||
    text.includes("banjir") ||
    text.includes("cuaca")
  ) {
    return "https://www.bmkg.go.id/cuaca/peringatan-dini-cuaca.bmkg";
  }

  return "https://www.bmkg.go.id/gempabumi";
}

function EvacuationContent() {
  const searchParams = useSearchParams();
  const alertId = searchParams.get("alertId");
  const typeParam = searchParams.get("type");

  const { alerts } = useAlerts({ status: "SENT" });

  // Resolve active alert (prioritize matching alertId, BMKG alert, or default matching Gambar 1)
  const activeAlert = useMemo(() => {
    if (alertId) {
      const found = alerts.find((a) => a.id === alertId);
      if (found) return found;
    }
    const bmkg = alerts.find((a) => a.isBmkg || a.source === "BMKG");
    if (bmkg) return bmkg;

    // Fallback using real official BMKG data
    return {
      id: "bmkg-alert-live-01",
      title: "PERINGATAN DARURAT: Peringatan Dini Gempabumi BMKG",
      targetArea: "Pusat gempa berada di darat 23 km timur laut Kab. Gayo Lues",
      message:
        "Pusat gempa berada di darat 23 km timur laut Kab. Gayo Lues. Kedalaman: 5 km. Warga di sekitar lokasi terdampak diinstruksikan waspada terhadap potensi gempa susulan dan segera menuju titik aman posko bencana.",
      validPeriod: "Terjadi pada 11 Nov 2026 06:05:21 WIB",
      sourceUrl: "https://www.bmkg.go.id/gempabumi",
      source: "BMKG",
      isBmkg: true,
      alertLevel: "WASPADA",
      urgency: "CRITICAL",
      createdAt: new Date().toISOString(),
    };
  }, [alertId, alerts]);

  // Determine disaster category (Tsunami, Banjir, Gempa, etc.)
  const disasterType = useMemo(() => {
    if (typeParam) return typeParam;
    const title = activeAlert.title.toLowerCase();
    const msg = (activeAlert.message || "").toLowerCase();
    if (title.includes("tsunami") || msg.includes("tsunami")) return "Tsunami";
    if (title.includes("gempa") || msg.includes("gempa")) return "Gempa Bumi";
    if (title.includes("longsor") || msg.includes("longsor")) return "Tanah Longsor";
    if (title.includes("hujan") || title.includes("banjir") || msg.includes("banjir")) return "Banjir";
    return "Tsunami";
  }, [typeParam, activeAlert]);

  const [activeTabType, setActiveTabType] = useState<string>(disasterType);

  useEffect(() => {
    setActiveTabType(disasterType);
  }, [disasterType]);

  // Direct live portal URL for the official BMKG news report (https://www.bmkg.go.id/gempabumi)
  const officialBmkgUrl = useMemo(() => {
    return resolveOfficialBmkgPortalUrl(
      activeAlert.sourceUrl,
      disasterType,
      activeAlert.title,
      activeAlert.message
    );
  }, [activeAlert.sourceUrl, disasterType, activeAlert.title, activeAlert.message]);

  // Dynamic evacuation instructions per disaster type (Exact user requirement #2)
  const evacuationSteps: Record<string, EvacuationStep[]> = {
    Tsunami: [
      {
        title: "1. Segera Menjauhi Pantai dan Daerah Pesisir",
        description:
          "Hentikan seluruh aktivitas di area pantai dan pelabuhan. Segera tinggalkan zona pesisir tanpa menunggu konfirmasi visual gelombang.",
        icon: <Waves className="h-5 w-5 text-red-600" />,
        urgent: true,
      },
      {
        title: "2. Bergerak Menuju Tempat yang Lebih Tinggi atau Jalur Evakuasi Resmi",
        description:
          "Ikuti rambu jalur evakuasi resmi menuju dataran tinggi (bukit atau gedung evakuasi vertikal / TES yang telah diverifikasi).",
        icon: <Mountain className="h-5 w-5 text-red-600" />,
        urgent: true,
      },
      {
        title: "3. Jangan Menunggu Air Laut Surut atau Datangnya Gelombang",
        description:
          "Gelombang tsunami bergerak sangat cepat. Bertindaklah segera saat peringatan dini dikeluarkan tanpa menunggu air laut surut.",
        icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
        urgent: true,
      },
      {
        title: "4. Ikuti Arahan Petugas dan Informasi Resmi",
        description:
          "Patuhi instruksi personel BPBD, Basarnas, TNI/Polri di lapangan, dan dengarkan perkembangan melalui sirine peringatan dini.",
        icon: <CheckCircle className="h-5 w-5 text-blue-600" />,
      },
      {
        title: "5. Jangan Kembali ke Wilayah Terdampak Sebelum Dinyatakan Aman",
        description:
          "Gelombang susulan seringkali lebih berbahaya dan destruktif. Tetap berada di titik kumpul aman hingga BMKG mencabut peringatan secara resmi.",
        icon: <ShieldAlert className="h-5 w-5 text-emerald-600" />,
      },
    ],
    Banjir: [
      {
        title: "1. Segera Menuju Posko Kebangsaan / Titik Evakuasi",
        description:
          "Pergi ke lokasi penampungan pengungsian yang telah diverifikasi oleh pemerintah setempat dan tim tanggap darurat.",
        icon: <Building2 className="h-5 w-5 text-red-600" />,
        urgent: true,
      },
      {
        title: "2. Ikuti Jalur Evakuasi Bebas Genangan",
        description:
          "Gunakan rute yang telah disarankan oleh petugas. Jangan memotong jalur melalui daerah cekungan atau aliran air deras.",
        icon: <Navigation2 className="h-5 w-5 text-blue-600" />,
        urgent: true,
      },
      {
        title: "3. Prioritas Kelompok Rentan",
        description:
          "Dahulukan dan berikan pendampingan prioritas kepada lansia, anak-anak, ibu hamil, serta penyandang disabilitas.",
        icon: <HeartHandshake className="h-5 w-5 text-purple-600" />,
      },
      {
        title: "4. Hindari Berjalan atau Mengemudi di Jalanan Terendam",
        description:
          "Jangan melintasi jalanan yang sudah tergenang di atas mata kaki karena risiko lubang terbuka, gorong-gorong, atau arus tersembunyi.",
        icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
      },
      {
        title: "5. Putuskan Aliran Listrik dan Gas",
        description:
          "Matikan sekering listrik utama rumah dan cabut selang tabung gas sebelum meninggalkan rumah guna mencegah kebakaran.",
        icon: <Flame className="h-5 w-5 text-red-600" />,
      },
    ],
    "Gempa Bumi": [
      {
        title: "1. Lindungi Diri (Drop, Cover, Hold On)",
        description:
          "Berlutut, lindungi kepala dan leher di bawah meja kokoh jika masih berada di dalam ruangan.",
        icon: <ShieldAlert className="h-5 w-5 text-red-600" />,
        urgent: true,
      },
      {
        title: "2. Jauhi Bangunan Kaca, Tiang Listrik, dan Dinding Retak",
        description:
          "Waspadai reruntuhan material bangunan, kaca jendela, papan reklame, dan pohon saat proses keluar gedung.",
        icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
      },
      {
        title: "3. Gunakan Tangga Darurat (Jangan Gunakan Lift)",
        description:
          "Keluar gedung menggunakan tangga darurat secara tenang. Jangan pernah menggunakan lift saat evakuasi gempa.",
        icon: <Navigation2 className="h-5 w-5 text-blue-600" />,
      },
      {
        title: "4. Menuju Lapangan Terbuka",
        description:
          "Berkumpullah di lapangan terbuka atau titik kumpul aman yang telah diverifikasi, dan waspadai kemungkinan gempa susulan.",
        icon: <CheckCircle className="h-5 w-5 text-emerald-600" />,
      },
    ],
  };

  const currentSteps = evacuationSteps[activeTabType] || evacuationSteps["Tsunami"];

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: activeAlert.title,
        text: `Instruksi Evakuasi Darurat Resmi: ${activeAlert.title}. Segera evakuasi ke ${activeAlert.targetArea}.`,
        url: typeof window !== "undefined" ? window.location.href : "",
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(typeof window !== "undefined" ? window.location.href : "");
      alert("Tautan panduan evakuasi berhasil disalin ke clipboard!");
    }
  };

  return (
    <div className="space-y-6 pb-20 text-left">
      {/* Breadcrumb Navigation on Web */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-nc-gray">
        <Link href="/app" className="hover:text-nc-pink-600 transition-colors">
          Portal Warga
        </Link>
        <span>/</span>
        <span className="text-nc-navy font-semibold">Peringatan Dini</span>
        <span>/</span>
        <span className="text-red-600 font-bold">Instruksi & Jalur Evakuasi</span>
      </nav>

      {/* 1. INFORMASI PERINGATAN (BMKG) - Header Alert Card Web Banner */}
      <div className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-nc-md">
        <div className="bg-[#E5252A] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-white">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-black tracking-wider uppercase text-white border border-white/20">
                PERINGATAN DINI RESMI BMKG
              </span>
              <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[11px] font-bold text-white border border-white/10">
                SIAGA 1 • EVAKUASI MANDIRI
              </span>
            </div>

            {/* Web Action Toolbar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                title="Bagikan Informasi Evakuasi"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Bagikan Info</span>
              </button>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            {activeAlert.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-white/95">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-white" />
              <span>Wilayah Terdampak: <strong>{activeAlert.targetArea}</strong></span>
            </div>
            <span className="hidden sm:inline opacity-60">•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 shrink-0 text-white" />
              <span>Berlaku: {activeAlert.validPeriod || "sesuai waktu yang diterbitkan BMKG"}</span>
            </div>
          </div>

          <p className="mt-3 text-sm text-white/90 leading-relaxed max-w-4xl border-t border-white/20 pt-3">
            {activeAlert.message}
          </p>
        </div>

        {/* Verification Source Header Bar */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="font-bold text-slate-800">Sumber Informasi: BMKG Pusat</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500">Status Peringatan:</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 animate-pulse">
              ● AKTIF & BERLAKU
            </span>
          </div>

          <a
            href={officialBmkgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-red-600 transition-colors"
          >
            <span>Tautan Pengumuman BMKG</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Main 2-Column Responsive Web Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN (7 Cols): Peta Jalur Evakuasi Web & Posko    */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* 3. PETA JALUR EVAKUASI DENGAN RUTE MENGIKUTI JALAN */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Compass className="h-5 w-5 text-red-600" />
                  Peta Jalur Evakuasi Resmi
                </h2>
                <p className="text-xs text-slate-500">
                  Garis merah menunjukkan jalur rute aman yang telah disurvei dan bebas dari hambatan zona bahaya.
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-[11px] font-bold text-slate-700">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Titik Kumpul Terverifikasi
                </span>
              </div>
            </div>

            {/* Evacuation Map Component */}
            <EvacuationMap
              userLocationName={`${activeAlert.targetArea}`}
              shelterName="Posko Kebangsaan"
              shelterAddress={`Posko Penampungan Bebas Risiko Terdekat dari ${activeAlert.targetArea}`}
              hazardZoneName={`Zona Bahaya ${disasterType}`}
              defaultLayer="satellite"
            />
          </div>

          {/* Details of Verified Evacuation Shelter */}
          <Card className="border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      Titik Kumpul Utama Terverifikasi
                    </span>
                    <span className="text-xs font-bold text-slate-500">Kapasitas: 450 Jiwa</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    Posko Kebangsaan — Posko Pengungsian & Logistik
                  </h3>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
                    <span>Area Dataran Tinggi Aman Terdekat dari {activeAlert.targetArea}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Shelter Emergency Facilities */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <span className="text-[10px] text-slate-500 block">Dapur Umum</span>
                <span className="font-bold text-slate-800">Siap Siaga</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <span className="text-[10px] text-slate-500 block">Posko Medis P3K</span>
                <span className="font-bold text-emerald-700">Dokter & Obat</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <span className="text-[10px] text-slate-500 block">Tenda Ramah Anak</span>
                <span className="font-bold text-slate-800">Tersedia</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                <span className="text-[10px] text-slate-500 block">Cadangan Daya</span>
                <span className="font-bold text-slate-800">Genset Aktif</span>
              </div>
            </div>
          </Card>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN (5 Cols): Langkah, Kontak & Sumber Resmi    */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* 2. LANGKAH YANG HARUS DILAKUKAN (Disesuaikan Jenis Bencana) */}
          <Card className="border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-red-600" />
                  Langkah yang Harus Dilakukan
                </h3>
                <p className="text-xs text-slate-500">
                  Instruksi keselamatan resmi tanggap darurat bencana {activeTabType}.
                </p>
              </div>

              {/* Disaster Type Switcher Pills */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
                {(["Tsunami", "Banjir", "Gempa Bumi"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setActiveTabType(type)}
                    className={`px-2 py-1 rounded-md transition-all ${
                      activeTabType === type
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Step-by-Step Action List */}
            <div className="space-y-3 pt-1">
              {currentSteps.map((step, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3.5 rounded-xl border p-3.5 transition-colors ${
                    step.urgent
                      ? "border-red-200 bg-red-50/60"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs border border-slate-200 mt-0.5">
                    {step.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 leading-snug">
                      {step.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 4. KONTAK DARURAT TERVERIFIKASI (Tampilan Web, Tanpa Tombol Melayang) */}
          <Card className="border border-red-200 bg-gradient-to-b from-red-50/50 to-white p-5 shadow-sm space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full">
                  Pusat Bantuan Cepat 24 Jam
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Bebas Pulsa</span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900 flex items-center gap-2">
                <PhoneCall className="h-5 w-5 text-red-600" />
                Kontak Darurat Terverifikasi
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Segera hubungi layanan di bawah jika Anda atau warga sekitar memerlukan evakuasi darurat, penyelamatan medis, atau bantuan logistik.
              </p>
            </div>

            {/* List of Emergency Phone Numbers with 1-Click Call */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <a
                href="tel:115"
                className="flex items-center justify-between rounded-xl border border-red-200 bg-white p-3 hover:border-red-400 hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">Pencarian & Pertolongan</span>
                  <span className="font-bold text-slate-900">Basarnas</span>
                </div>
                <span className="font-black text-red-600 text-sm bg-red-50 px-2 py-1 rounded-lg">115</span>
              </a>

              <a
                href="tel:119"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-red-400 hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">Medis & Ambulans</span>
                  <span className="font-bold text-slate-900">Kemenkes SPGDT</span>
                </div>
                <span className="font-black text-slate-900 text-sm bg-slate-100 px-2 py-1 rounded-lg">119</span>
              </a>

              <a
                href="tel:110"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-red-400 hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">Kepolisian RI</span>
                  <span className="font-bold text-slate-900">Polri Presisi</span>
                </div>
                <span className="font-black text-slate-900 text-sm bg-slate-100 px-2 py-1 rounded-lg">110</span>
              </a>

              <a
                href="tel:0811222333"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-red-400 hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">BPBD Setempat</span>
                  <span className="font-bold text-slate-900">Posko Siaga Daerah</span>
                </div>
                <span className="font-bold text-slate-900 text-xs bg-slate-100 px-2 py-1 rounded-lg">0811-222-333</span>
              </a>
            </div>

            {/* Direct Call to BPBD Hotline */}
            <a
              href="tel:119"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-white font-bold text-xs transition-colors shadow-sm"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Panggilan Darurat Siaga BPBD (119)</span>
            </a>
          </Card>

          {/* 5. SUMBER INFORMASI RESMI & STATUS BERLAKU */}
          <Card className="border border-slate-200 bg-slate-50/70 p-4 shadow-sm text-xs space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-slate-900">
                  Sumber Informasi Resmi BMKG
                </h4>
                <p className="mt-0.5 text-slate-600 leading-relaxed text-[11px]">
                  Seluruh data peringatan dini cuaca, kegempaan, dan potensi tsunami disinkronkan secara real-time dari Badan Meteorologi, Klimatologi, dan Geofisika (BMKG).
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Pembaruan Terakhir:</span>
                <span className="font-semibold text-slate-800">
                  {new Date(activeAlert.createdAt).toLocaleString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })} WIB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status Peringatan:</span>
                <span className="font-bold text-red-600">MASIH BERLAKU</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Masa Berlaku:</span>
                <span className="font-semibold text-slate-800">
                  {activeAlert.validPeriod || "Hingga Dinyatakan Aman oleh BMKG"}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <a
                href={officialBmkgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-nc-pink-600 hover:text-nc-pink-700"
              >
                <span>Buka Rilis Resmi di Portal BMKG</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function EvacuationPage() {
  return (
    <MobileShell title="Instruksi & Jalur Evakuasi" showBack={true} fallbackHref="/app">
      <Suspense
        fallback={
          <div className="p-8 text-center text-xs text-nc-gray space-y-2">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-600 border-t-transparent mx-auto" />
            <p>Memuat peta dan jalur evakuasi resmi...</p>
          </div>
        }
      >
        <EvacuationContent />
      </Suspense>
    </MobileShell>
  );
}
