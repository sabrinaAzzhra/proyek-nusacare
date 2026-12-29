"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Send,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Logo } from "@/components/ui/Logo";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { DatePicker } from "@/components/ui/DatePicker";
import { FileUploader } from "@/components/ui/FileUploader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Tooltip } from "@/components/ui/Tooltip";
import { Dropdown } from "@/components/ui/Dropdown";
import { Progress } from "@/components/ui/Progress";
import { DataTable, Column } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { Timeline } from "@/components/ui/Timeline";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { DisasterMarker } from "@/components/maps/DisasterMarker";
import { IncidentMapSheet, IncidentMapData } from "@/components/maps/IncidentMapSheet";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { useToast } from "@/components/feedback/Toast";

interface DemoTableRow {
  id: string;
  name: string;
  type: string;
  severity: "critical" | "warning" | "info" | "success";
  statusText: string;
  reportedAt: string;
}

export default function DesignSystemCatalog() {
  const toast = useToast();

  // Overlay states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentMapData | null>(null);
  const [isMapSheetOpen, setIsMapSheetOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formError, setFormError] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [currentStep, setCurrentStep] = useState(1);

  // Table sample data
  const tableData: DemoTableRow[] = [
    {
      id: "1",
      name: "Banjir Citarum Hulu",
      type: "Banjir",
      severity: "critical",
      statusText: "Tanggap Kritis",
      reportedAt: "10 Menit lalu",
    },
    {
      id: "2",
      name: "Gempa Sukabumi",
      type: "Gempa Bumi",
      severity: "warning",
      statusText: "Assessment",
      reportedAt: "1 Jam lalu",
    },
    {
      id: "3",
      name: "Longsor Jalur Cianjur",
      type: "Tanah Longsor",
      severity: "info",
      statusText: "Penanganan Aktif",
      reportedAt: "3 Jam lalu",
    },
  ];

  const tableColumns: Column<DemoTableRow>[] = [
    { key: "name", header: "Nama Insiden", sortable: true },
    { key: "type", header: "Jenis Bencana" },
    {
      key: "severity",
      header: "Status",
      render: (row) => (
        <StatusBadge status={row.severity} label={row.statusText} />
      ),
    },
    { key: "reportedAt", header: "Waktu Lapor" },
  ];

  return (
    <div className="min-h-screen bg-nc-bg px-4 py-8 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-nc-border pb-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-nc-blue-500 hover:text-nc-navy transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-h1 font-extrabold text-nc-navy tracking-tight">
              NusaCare Design System
            </h1>
            <Badge variant="gradient">Phase 0 Baseline</Badge>
          </div>
          <p className="mt-1 text-body-sm text-nc-gray">
            Katalog hidup komponen UI, tokens, typography, dan interaksi yang telah dikunci.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              toast.info("Menjalankan audit token design system...");
            }}
          >
            Audit Tokens
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              toast.success("Design System Phase 0 berhasil diverifikasi!");
            }}
          >
            Test Toast
          </Button>
        </div>
      </div>

      {/* 0. Brand Identity & Logo */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">0. Brand Identity & Logo Compliance</h2>
        <p className="text-body-sm text-nc-gray">
          Canonical logo mark loaded from <code className="bg-nc-bg px-1.5 py-0.5 rounded text-nc-navy">/docs/logo.png</code>.
          Enforces 1:1 aspect ratio without stretching. Safe area guidelines per Design System Section 17: at least 16px around logo on mobile, at least 24px on dashboard header. UI presentation variants ensure high-contrast visibility across light and dark surfaces.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-nc-border bg-white p-4 shadow-nc-sm flex flex-col items-center justify-center text-center">
            <Logo size="md" showText={true} />
            <p className="mt-3 text-caption font-bold text-nc-navy">Standard Nav Display (32px)</p>
            <p className="text-[11px] text-nc-gray">Primary full-color on light canvas</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-nc-navy p-4 shadow-nc-sm flex flex-col items-center justify-center text-center text-white">
            <Logo size="md" variant="dark" showText={true} tagline="Command Center" taglineClassName="text-nc-pink-500 font-bold" />
            <p className="mt-3 text-caption font-bold text-white">Dark / Navy Surface Display</p>
            <p className="text-[11px] text-nc-border/70">White badge container preserves contrast</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-nc-bg p-4 shadow-nc-sm flex flex-col items-center justify-center text-center">
            <Logo size="lg" variant="badge" showText={true} tagline="Stronger Communities" />
            <p className="mt-3 text-caption font-bold text-nc-navy">Large Portal Display (48px)</p>
            <p className="text-[11px] text-nc-gray">Elevated container with brand tagline</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-4 shadow-nc-sm flex flex-col items-center justify-center text-center">
            <Logo size="sm" showText={false} />
            <p className="mt-3 text-caption font-bold text-nc-navy">Compact Mobile Display (24px)</p>
            <p className="text-[11px] text-nc-gray">1:1 natural aspect ratio, ≥16px safe margin</p>
          </div>
        </div>
      </section>

      {/* 1. Color Palette */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">1. Brand & Functional Colors</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-pink-500" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Primary Pink</p>
            <p className="text-[11px] text-nc-gray">#E83E8C</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-blue-500" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Primary Blue</p>
            <p className="text-[11px] text-nc-gray">#3B82F6</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-purple-500" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Purple Bridge</p>
            <p className="text-[11px] text-nc-gray">#A855F7</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-gradient" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Brand Gradient</p>
            <p className="text-[11px] text-nc-gray">Pink → Purple → Blue</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-navy" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Navy Primary</p>
            <p className="text-[11px] text-nc-gray">#172554</p>
          </div>

          <div className="rounded-xl border border-nc-border bg-white p-3 shadow-nc-sm">
            <div className="h-16 w-full rounded-lg bg-nc-bg border border-nc-border" />
            <p className="mt-2 text-caption font-bold text-nc-navy">Off-White BG</p>
            <p className="text-[11px] text-nc-gray">#F8FAFC</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 mt-3">
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-success" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Success</p>
              <p className="text-[10px] text-nc-gray">#16A34A</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-critical" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Critical</p>
              <p className="text-[10px] text-nc-gray">#DC2626</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-pending" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Pending</p>
              <p className="text-[10px] text-nc-gray">#7C3AED</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-warning" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Warning</p>
              <p className="text-[10px] text-nc-gray">#F59E0B</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-info" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Info</p>
              <p className="text-[10px] text-nc-gray">#06B6D4</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-nc-border bg-white p-2.5">
            <div className="h-4 w-4 rounded-full bg-nc-additional" />
            <div>
              <p className="text-caption font-bold text-nc-navy">Additional</p>
              <p className="text-[10px] text-nc-gray">#14B8A6</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Typography Scale */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">2. Typography — Plus Jakarta Sans</h2>
        <Card className="divide-y divide-nc-border/60">
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">Display (48/56, 800)</span>
            <span className="text-display text-nc-navy">Display Heading</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">H1 (36/44, 800)</span>
            <span className="text-h1 text-nc-navy">H1 Page Heading</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">H2 (28/36, 700)</span>
            <span className="text-h2 text-nc-navy">H2 Section Heading</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">H3 (22/30, 700)</span>
            <span className="text-h3 text-nc-navy">H3 Card Heading</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">Body (16/24, 400)</span>
            <span className="text-body text-nc-slate">Body Regular paragraph copy</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">Body SM (14/20, 400)</span>
            <span className="text-body-sm text-nc-slate">Body Small secondary content</span>
          </div>
          <div className="py-3 flex items-baseline justify-between">
            <span className="text-caption text-nc-gray font-mono">Metric (34/42, 800)</span>
            <span className="text-metric text-nc-navy">Rp 1.450.000.000</span>
          </div>
        </Card>
      </section>

      {/* 3. Buttons & States */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">3. Buttons & States</h2>
        <Card className="space-y-6">
          <div>
            <h4 className="text-caption font-bold uppercase tracking-wider text-nc-gray mb-3">
              Variants
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary Pink</Button>
              <Button variant="secondary">Secondary Blue</Button>
              <Button variant="gradient">Brand Gradient</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            </div>
          </div>

          <div>
            <h4 className="text-caption font-bold uppercase tracking-wider text-nc-gray mb-3">
              Sizes & Icons
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" leftIcon={<Heart className="h-4 w-4" />}>
                Small Button
              </Button>
              <Button size="md" rightIcon={<Send className="h-4 w-4" />}>
                Medium Button
              </Button>
              <Button size="lg" leftIcon={<Download className="h-5 w-5" />}>
                Large Button
              </Button>
            </div>
          </div>

          <div>
            <h4 className="text-caption font-bold uppercase tracking-wider text-nc-gray mb-3">
              Interactive States
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" isLoading>
                Loading Action
              </Button>
              <Button variant="primary" disabled>
                Disabled Action
              </Button>
              <IconButton aria-label="Icon button preview" variant="solid">
                <Heart className="h-4 w-4 text-nc-pink-500" />
              </IconButton>
              <IconButton aria-label="Gradient icon button" variant="gradient">
                <Sparkles className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. Status Badges */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">4. Status Badges</h2>
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status="critical" label="Kritis / Darurat" count={3} />
            <StatusBadge status="warning" label="Butuh Tindakan" count={5} />
            <StatusBadge status="pending" label="Menunggu Verifikasi" />
            <StatusBadge status="info" label="Penanganan Berjalan" />
            <StatusBadge status="success" label="Selesai & Aman" />
            <StatusBadge status="neutral" label="Arsip" />
          </div>
        </Card>
      </section>

      {/* 5. Form Foundation */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">5. Form Foundation</h2>
        <Card className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Input
            label="Nama Lengkap"
            placeholder="Masukkan nama sesuai KTP"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            required
            helperText="Digunakan untuk verifikasi akun"
          />

          <Input
            label="Field dengan Validasi Error"
            placeholder="Ketik sesuatu..."
            value={formError}
            onChange={(e) => setFormError(e.target.value)}
            error={formError ? undefined : "Contoh pesan kesalahan validasi"}
          />

          <Select
            label="Jenis Bencana"
            options={[
              { value: "banjir", label: "Banjir Bandang" },
              { value: "gempa", label: "Gempa Bumi" },
              { value: "longsor", label: "Tanah Longsor" },
            ]}
          />

          <DatePicker label="Tanggal Kejadian" />

          <div className="sm:col-span-2">
            <Textarea
              label="Deskripsi Kejadian"
              placeholder="Jelaskan kondisi dampak dan situasi di lokasi..."
              helperText="Minimal 20 karakter"
            />
          </div>

          <div className="sm:col-span-2">
            <FileUploader
              label="Lampiran Bukti Foto / Video"
              helperText="Maksimal 10MB per file"
              multiple
            />
          </div>
        </Card>
      </section>

      {/* 6. Overlays & Navigation Primitives */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">6. Overlays, Dialogs & Navs</h2>
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setIsModalOpen(true)}>
              Buka Modal
            </Button>
            <Button variant="outline" onClick={() => setIsDrawerOpen(true)}>
              Buka Drawer Detail
            </Button>
            <Button variant="outline" onClick={() => setIsBottomSheetOpen(true)}>
              Buka Bottom Sheet
            </Button>

            <Tooltip content="Tooltip demonstrasi bantuan">
              <Button variant="ghost">Hover for Tooltip</Button>
            </Tooltip>

            <Dropdown
              trigger={<Button variant="secondary">Menu Dropdown</Button>}
              items={[
                { label: "Lihat Detail", onClick: () => toast.info("Detail dibuka") },
                { label: "Unduh Laporan", onClick: () => toast.success("Laporan diunduh") },
                { label: "Hapus", danger: true, onClick: () => toast.error("Data dihapus") },
              ]}
            />
          </div>

          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Ringkasan</TabsTrigger>
              <TabsTrigger value="assessment">Assessment</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="p-4 bg-nc-bg/40 rounded-xl">
              <p className="text-body-sm text-nc-slate">Konten tab ringkasan insiden.</p>
            </TabsContent>
            <TabsContent value="assessment" className="p-4 bg-nc-bg/40 rounded-xl">
              <p className="text-body-sm text-nc-slate">Konten tab kajian kebutuhan.</p>
            </TabsContent>
            <TabsContent value="timeline" className="p-4 bg-nc-bg/40 rounded-xl">
              <p className="text-body-sm text-nc-slate">Konten tab riwayat waktu.</p>
            </TabsContent>
          </Tabs>

          <StepIndicator
            steps={[
              { id: 1, label: "Laporan", description: "Form awal" },
              { id: 2, label: "Skrining", description: "Otomatis" },
              { id: 3, label: "Verifikasi", description: "Petugas" },
              { id: 4, label: "Insiden", description: "Resmi" },
            ]}
            currentStep={currentStep}
            onStepClick={setCurrentStep}
          />
        </Card>
      </section>

      {/* 7. Map Foundation & Markers */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">7. Map Markers & Foundation</h2>
        <Card className="space-y-4">
          <p className="text-body-sm text-nc-gray">
            Status core marker, pulse animation, and selected halos:
          </p>
          <div className="flex flex-wrap items-center gap-8 p-6 bg-slate-100 rounded-xl">
            <div className="text-center space-y-2">
              <DisasterMarker
                id="demo-crit"
                type="banjir"
                title="Banjir Kritis"
                status="critical"
              />
              <span className="text-caption text-nc-gray block">Critical</span>
            </div>

            <div className="text-center space-y-2">
              <DisasterMarker
                id="demo-act"
                type="kebakaran_hutan"
                title="Kebakaran Hutan"
                status="active"
              />
              <span className="text-caption text-nc-gray block">Active</span>
            </div>

            <div className="text-center space-y-2">
              <DisasterMarker
                id="demo-rec"
                type="gempa_bumi"
                title="Gempa Bumi"
                status="recovery"
              />
              <span className="text-caption text-nc-gray block">Recovery</span>
            </div>

            <div className="text-center space-y-2">
              <DisasterMarker
                id="demo-closed"
                type="tanah_longsor"
                title="Longsor"
                status="closed"
              />
              <span className="text-caption text-nc-gray block">Closed</span>
            </div>

            <div className="text-center space-y-2">
              <DisasterMarker
                id="demo-sel"
                type="banjir"
                title="Marker Dipilih"
                status="critical"
                isSelected
                onClick={() => {
                  setSelectedIncident({
                    id: "demo-inc",
                    title: "Banjir Citarum Hulu",
                    location: "Baleendah, Jawa Barat",
                    timestamp: "15 Menit lalu",
                    status: "critical",
                    statusLabel: "Tanggap Kritis",
                    summary: "Ketinggian air naik 1.8m di pemukiman.",
                    hasDonation: true,
                    hasVolunteer: true,
                  });
                  setIsMapSheetOpen(true);
                }}
              />
              <span className="text-caption font-bold text-nc-pink-500 block">Selected</span>
            </div>
          </div>
        </Card>
      </section>

      {/* 8. Data Tables & Data Display */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">8. Data Tables, KPI & Timelines</h2>
        <div className="space-y-6">
          <FilterBar
            searchValue={searchValue}
            onSearchChange={(e) => setSearchValue(e.target.value)}
            onSearchClear={() => setSearchValue("")}
            chips={[
              { id: "all", label: "Semua", count: 3 },
              { id: "critical", label: "Kritis", count: 1 },
              { id: "warning", label: "Warning", count: 1 },
            ]}
            activeChipId="all"
          />

          <DataTable
            columns={tableColumns}
            data={tableData}
            keyExtractor={(row) => row.id}
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card>
              <CardTitle className="mb-4">Timeline Peristiwa</CardTitle>
              <Timeline
                items={[
                  {
                    id: "1",
                    title: "Laporan Diterima",
                    timestamp: "10:00 WIB",
                    description: "Warga melaporkan debit sungai meningkat.",
                    status: "completed",
                  },
                  {
                    id: "2",
                    title: "Verifikasi Lapangan",
                    timestamp: "10:25 WIB",
                    description: "Petugas memvalidasi bukti visual dan kondisi fisik.",
                    status: "completed",
                  },
                  {
                    id: "3",
                    title: "Status Insiden Aktif",
                    timestamp: "10:40 WIB",
                    description: "Insiden resmi ditetapkan, bantuan dikoordinasikan.",
                    status: "current",
                  },
                ]}
              />
            </Card>

            <Card>
              <CardTitle className="mb-4">Progress Indikator</CardTitle>
              <div className="space-y-4">
                <Progress value={75} label="Penyaluran Bantuan Sembako" showValue variant="gradient" />
                <Progress value={40} label="Kebutuhan Relawan Medis" showValue variant="primary" />
                <Progress value={90} label="Evakuasi Warga Terdampak" showValue variant="success" />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 9. Feedback States (Skeleton, Empty, Error, Permission) */}
      <section className="space-y-4">
        <h2 className="text-h2 font-bold text-nc-navy">9. Feedback & Boundary States</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <EmptyState
            title="Tidak Ada Laporan Baru"
            description="Semua laporan warga telah selesai diverifikasi."
          />
          <ErrorState
            title="Koneksi API Gagal"
            description="Gagal menghubungkan ke server NusaCare."
            onRetry={() => toast.info("Mencoba ulang...")}
          />
          <PermissionDenied
            title="Khusus Petugas Verifikasi"
            description="Role Anda tidak memiliki wewenang verifikasi laporan."
          />
        </div>
      </section>

      {/* Interactive Overlays */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Konfirmasi Tindakan Sensitif"
        description="Apakah Anda yakin ingin memverifikasi laporan ini sebagai insiden resmi?"
      >
        <p className="text-body-sm text-nc-slate mb-6">
          Tindakan ini akan mengaktifkan nomor insiden resmi di Disaster Map nasional dan dapat memicu alur kajian assessment kebutuhan.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setIsModalOpen(false);
              toast.success("Laporan berhasil diverifikasi.");
            }}
          >
            Konfirmasi Verifikasi
          </Button>
        </div>
      </Modal>

      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Detail Pemeriksaan Laporan #REP-089"
        description="Kroscek bukti foto dan deteksi duplikasi"
      >
        <div className="space-y-4 text-left">
          <div className="rounded-xl border border-nc-border bg-nc-bg p-4">
            <span className="text-caption font-bold text-nc-gray uppercase">Pelapor</span>
            <p className="text-body-sm font-bold text-nc-navy">Budi Santoso (Terverifikasi)</p>
            <p className="text-caption text-nc-gray mt-1">Telepon: +62 812-xxxx-xxxx</p>
          </div>
          <div className="rounded-xl border border-nc-border bg-nc-bg p-4">
            <span className="text-caption font-bold text-nc-gray uppercase">Lokasi Kejadian</span>
            <p className="text-body-sm font-bold text-nc-navy">Baleendah RT 04/RW 02</p>
            <p className="text-caption text-nc-gray mt-1">Kab. Bandung, Jawa Barat</p>
          </div>
        </div>
      </Drawer>

      <BottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        title="Lembar Opsi Mobile"
      >
        <div className="space-y-3 py-2 text-left">
          <button
            onClick={() => {
              setIsBottomSheetOpen(false);
              toast.info("Membuka form filter");
            }}
            className="w-full rounded-xl border border-nc-border bg-nc-surface p-3 text-body-sm font-semibold text-nc-navy hover:bg-nc-bg"
          >
            Filter Wilayah
          </button>
          <button
            onClick={() => {
              setIsBottomSheetOpen(false);
              toast.info("Mengunduh rangkuman");
            }}
            className="w-full rounded-xl border border-nc-border bg-nc-surface p-3 text-body-sm font-semibold text-nc-navy hover:bg-nc-bg"
          >
            Unduh Ringkasan PDF
          </button>
        </div>
      </BottomSheet>

      <IncidentMapSheet
        incident={selectedIncident}
        isOpen={isMapSheetOpen}
        onClose={() => setIsMapSheetOpen(false)}
        onViewDetail={(id) => toast.info(`Membuka insiden ${id}`)}
      />
    </div>
  );
}
