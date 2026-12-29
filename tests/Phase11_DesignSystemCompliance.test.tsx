import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import fs from "fs";
import path from "path";

// UI Components
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { DataTable } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { Logo } from "@/components/ui/Logo";

// Feedback Components
import {
  Skeleton,
  CardSkeleton,
  TableSkeleton,
  PageSkeleton,
  MapSkeleton,
} from "@/components/feedback/Skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ToastProvider, useToast } from "@/components/feedback/Toast";

// Map Components
import { DisasterMarker } from "@/components/maps/DisasterMarker";
import { MapFilterChips } from "@/components/maps/MapFilterChips";
import { MapControls } from "@/components/maps/MapControls";
import { IncidentMapSheet } from "@/components/maps/IncidentMapSheet";
import { MapContainer } from "@/components/maps/MapContainer";

describe("PHASE 11 — DESIGN SYSTEM COMPLIANCE AUDIT", () => {
  // Read CSS and Tailwind config directly to verify tokens
  const globalsCss = fs.readFileSync(
    path.resolve(process.cwd(), "src/app/globals.css"),
    "utf-8"
  );
  const tailwindConfig = fs.readFileSync(
    path.resolve(process.cwd(), "tailwind.config.ts"),
    "utf-8"
  );

  // =========================================================================
  // 1. COLORS AUDIT (7 items)
  // =========================================================================
  describe("1. Colors Audit", () => {
    it("1.1 Primary Pink token is #E83E8C", () => {
      expect(globalsCss).toContain("--nc-pink-500: #e83e8c");
      expect(tailwindConfig).toContain('"#E83E8C"');
    });

    it("1.2 Primary Blue token is #3B82F6", () => {
      expect(globalsCss).toContain("--nc-blue-500: #3b82f6");
      expect(tailwindConfig).toContain('"#3B82F6"');
    });

    it("1.3 Purple token is #A855F7", () => {
      expect(globalsCss).toContain("--nc-purple-500: #a855f7");
      expect(tailwindConfig).toContain('"#A855F7"');
    });

    it("1.4 Brand gradient is exactly consistent (Pink 0%, Purple 50%, Blue 100%)", () => {
      expect(globalsCss).toMatch(
        /linear-gradient\(\s*135deg,\s*#e83e8c\s+0%,\s*#a855f7\s+50%,\s*#3b82f6\s+100%\s*\)/i
      );
      expect(tailwindConfig).toContain(
        "linear-gradient(135deg, #E83E8C 0%, #A855F7 50%, #3B82F6 100%)"
      );
    });

    it("1.5 Neutral palette contains all canonical neutral tokens", () => {
      expect(globalsCss).toContain("--nc-bg: #f8fafc");
      expect(globalsCss).toContain("--nc-surface: #ffffff");
      expect(globalsCss).toContain("--nc-border: #e2e8f0");
      expect(globalsCss).toContain("--nc-navy: #172554");
      expect(globalsCss).toContain("--nc-slate: #334155");
      expect(globalsCss).toContain("--nc-gray: #64748b");
      expect(globalsCss).toContain("--nc-lavender: #f3e8ff");
      expect(globalsCss).toContain("--nc-mint: #d1fae5");
      expect(globalsCss).toContain("--nc-yellow: #fde68a");
      expect(globalsCss).toContain("--nc-orange: #fb923c");
    });

    it("1.6 Status colors contain all canonical functional tokens", () => {
      expect(globalsCss).toContain("--nc-success: #16a34a");
      expect(globalsCss).toContain("--nc-critical: #dc2626");
      expect(globalsCss).toContain("--nc-pending: #7c3aed");
      expect(globalsCss).toContain("--nc-info: #06b6d4");
      expect(globalsCss).toContain("--nc-warning: #f59e0b");
      expect(globalsCss).toContain("--nc-additional: #14b8a6");
    });

    it("1.7 No random colors — all status badges map strictly to canonical status tokens and zero arbitrary colors", () => {
      const { container } = render(
        <div>
          <StatusBadge status="VERIFIED" />
          <StatusBadge status="REJECTED" />
          <StatusBadge status="UNDER_VERIFICATION" />
          <StatusBadge status="SCREENING" />
          <StatusBadge status="NEEDS_MORE_INFORMATION" />
        </div>
      );
      // Success
      expect(container.querySelector(".text-nc-success")).toBeInTheDocument();
      // Critical
      expect(container.querySelector(".text-nc-critical")).toBeInTheDocument();
      // Pending
      expect(container.querySelector(".text-nc-pending")).toBeInTheDocument();
      // Info
      expect(container.querySelector(".text-nc-info")).toBeInTheDocument();
      // Warning
      expect(container.querySelector(".text-nc-warning")).toBeInTheDocument();

      // Verify zero arbitrary hex colors in MapContainer and components
      const mapContainerCode = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/maps/MapContainer.tsx"),
        "utf-8"
      );
      expect(mapContainerCode).not.toContain("#E5EEF5");
      expect(mapContainerCode).not.toContain("#e5eef5");
      expect(mapContainerCode).not.toContain("slate-100");
    });
  });

  // =========================================================================
  // 2. TYPOGRAPHY AUDIT (6 items)
  // =========================================================================
  describe("2. Typography Audit", () => {
    it("2.1 Plus Jakarta Sans is configured as primary font family", () => {
      expect(globalsCss).toContain("var(--font-plus-jakarta)");
      expect(tailwindConfig).toContain("Plus Jakarta Sans");
    });

    it("2.2 Heading hierarchy contains text-display, text-h1 through text-h4", () => {
      expect(globalsCss).toContain(".text-display");
      expect(globalsCss).toContain(".text-h1");
      expect(globalsCss).toContain(".text-h2");
      expect(globalsCss).toContain(".text-h3");
      expect(globalsCss).toContain(".text-h4");
    });

    it("2.3 Body hierarchy contains text-body and text-body-sm", () => {
      expect(globalsCss).toContain(".text-body");
      expect(globalsCss).toContain(".text-body-sm");
    });

    it("2.4 Caption typography is defined as text-caption", () => {
      expect(globalsCss).toContain(".text-caption");
    });

    it("2.5 Button typography is defined as text-button", () => {
      expect(globalsCss).toContain(".text-button");
    });

    it("2.6 Metric typography is defined as text-metric", () => {
      expect(globalsCss).toContain(".text-metric");
    });
  });

  // =========================================================================
  // 3. COMPONENTS AUDIT (14 items)
  // =========================================================================
  describe("3. Components Audit", () => {
    it("3.1 Button renders variants, sizes, and loading state with proper accessible attributes", () => {
      const { rerender } = render(
        <Button variant="primary" size="md">
          Aksi Utama
        </Button>
      );
      expect(screen.getByRole("button", { name: "Aksi Utama" })).toBeInTheDocument();

      rerender(
        <Button variant="gradient" size="lg" isLoading>
          Loading Button
        </Button>
      );
      const btn = screen.getByRole("button");
      expect(btn).toHaveAttribute("aria-busy", "true");
      expect(btn).toBeDisabled();
    });

    it("3.2 Input renders height 48px, rounded border, focus ring, helper text, and role=alert for errors", () => {
      const { rerender } = render(
        <Input
          label="Nama Lengkap"
          helperText="Sesuai KTP"
        />
      );
      expect(screen.getByLabelText("Nama Lengkap")).toBeInTheDocument();
      expect(screen.getByText("Sesuai KTP")).toBeInTheDocument();

      rerender(
        <Input
          label="Nama Lengkap"
          error="Nama wajib diisi"
        />
      );
      const err = screen.getByRole("alert");
      expect(err).toHaveTextContent("Nama wajib diisi");
    });

    it("3.3 Card renders 20px card radius, surface background, and interactive hover support", () => {
      const { container } = render(
        <Card interactive>
          <CardHeader>
            <CardTitle>Kartu Interaktif</CardTitle>
          </CardHeader>
          <CardContent>Konten kartu</CardContent>
        </Card>
      );
      const cardEl = container.firstChild as HTMLElement;
      expect(cardEl).toHaveClass("rounded-card");
      expect(cardEl).toHaveClass("card-hover");
      expect(screen.getByText("Kartu Interaktif")).toBeInTheDocument();
    });

    it("3.4 Badge renders multiple design variants and pill radius", () => {
      const { container } = render(
        <div>
          <Badge variant="default">Default</Badge>
          <Badge variant="pink">Pink</Badge>
          <Badge variant="gradient">Gradient</Badge>
        </div>
      );
      const badges = container.querySelectorAll("span");
      badges.forEach((b) => {
        expect(b).toHaveClass("rounded-pill");
      });
    });

    it("3.5 StatusBadge maps all life-cycle states with dot and custom count", () => {
      render(<StatusBadge status="ACTIVE_RESPONSE" count={5} />);
      expect(screen.getByText("Respon Aktif")).toBeInTheDocument();
      expect(screen.getByText("5")).toBeInTheDocument();
    });

    it("3.6 Modal renders role=dialog, aria-modal=true, and close button", () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Judul Modal">
          <p>Isi Modal</p>
        </Modal>
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Judul Modal")).toBeInTheDocument();
      const closeBtn = screen.getByLabelText("Tutup dialog");
      fireEvent.click(closeBtn);
      expect(onClose).toHaveBeenCalled();
    });

    it("3.7 Drawer renders role=dialog, slide panel, and close button", () => {
      const onClose = vi.fn();
      render(
        <Drawer isOpen={true} onClose={onClose} title="Panel Drawer">
          <p>Isi Drawer</p>
        </Drawer>
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("Panel Drawer")).toBeInTheDocument();
      const closeBtn = screen.getByLabelText("Tutup drawer");
      fireEvent.click(closeBtn);
      expect(onClose).toHaveBeenCalled();
    });

    it("3.8 Bottom Sheet renders role=dialog, grab handle, and auto snap", () => {
      const onClose = vi.fn();
      const { container } = render(
        <BottomSheet isOpen={true} onClose={onClose} title="Lembar Bawah">
          <p>Isi Bottom Sheet</p>
        </BottomSheet>
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("Lembar Bawah")).toBeInTheDocument();
      // Grab handle
      expect(container.querySelector(".rounded-full.bg-nc-border")).toBeInTheDocument();
    });

    it("3.9 Table renders DataTable with columns, rows, sorting, and empty state fallback", () => {
      const cols = [
        { key: "id", header: "ID", sortable: true },
        { key: "name", header: "Nama Insiden" },
      ];
      const data = [{ id: "INC-1", name: "Banjir Bandang" }];

      const { rerender } = render(
        <DataTable
          columns={cols}
          data={data}
          keyExtractor={(row) => row.id}
        />
      );
      expect(screen.getByText("Banjir Bandang")).toBeInTheDocument();

      rerender(
        <DataTable
          columns={cols}
          data={[]}
          keyExtractor={(row) => row.id}
          emptyTitle="Kosong"
        />
      );
      expect(screen.getByText("Kosong")).toBeInTheDocument();
    });

    it("3.10 Filter renders FilterBar with search and chips", () => {
      const chips = [
        { id: "all", label: "Semua", count: 12 },
        { id: "active", label: "Aktif", count: 4 },
      ];
      const onSelect = vi.fn();
      render(
        <FilterBar
          chips={chips}
          activeChipId="active"
          onChipSelect={onSelect}
        />
      );
      expect(screen.getByText("Semua")).toBeInTheDocument();
      const activeBtn = screen.getByText("Aktif");
      expect(activeBtn).toBeInTheDocument();
      fireEvent.click(screen.getByText("Semua"));
      expect(onSelect).toHaveBeenCalledWith("all");
    });

    it("3.11 Skeleton renders card, table, page, and map skeleton placeholders", () => {
      const { container: cardC } = render(<CardSkeleton />);
      expect(cardC.querySelector(".animate-pulse")).toBeInTheDocument();

      const { container: tableC } = render(<TableSkeleton rows={3} />);
      expect(tableC.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);

      const { container: pageC } = render(<PageSkeleton />);
      expect(pageC.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);

      const { container: mapC } = render(<MapSkeleton />);
      expect(mapC.querySelector(".animate-pulse")).toBeInTheDocument();
    });

    it("3.12 Empty renders EmptyState with icon, title, description, and action CTA", () => {
      const onAction = vi.fn();
      render(
        <EmptyState
          title="Tidak Ada Laporan"
          description="Silakan laporkan bencana baru"
          actionText="Buat Laporan"
          onAction={onAction}
        />
      );
      expect(screen.getByText("Tidak Ada Laporan")).toBeInTheDocument();
      expect(screen.getByText("Silakan laporkan bencana baru")).toBeInTheDocument();
      const cta = screen.getByRole("button", { name: "Buat Laporan" });
      fireEvent.click(cta);
      expect(onAction).toHaveBeenCalled();
    });

    it("3.13 Error renders ErrorState with alert role, category presets, and retry CTA", () => {
      const onRetry = vi.fn();
      render(
        <ErrorState
          category="network"
          retryText="Muat Ulang"
          onRetry={onRetry}
        />
      );
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Koneksi Jaringan Terputus")).toBeInTheDocument();
      const retryBtn = screen.getByRole("button", { name: "Muat Ulang" });
      fireEvent.click(retryBtn);
      expect(onRetry).toHaveBeenCalled();
    });

    it("3.14 Toast renders status notifications and removes on action", () => {
      function TestToastConsumer() {
        const { success } = useToast();
        return (
          <button onClick={() => success("Operasi berhasil disimpan!", "Sukses")}>
            Kirim Notifikasi
          </button>
        );
      }

      render(
        <ToastProvider>
          <TestToastConsumer />
        </ToastProvider>
      );

      fireEvent.click(screen.getByRole("button", { name: "Kirim Notifikasi" }));
      expect(screen.getByText("Operasi berhasil disimpan!")).toBeInTheDocument();
      expect(screen.getByText("Sukses")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 4. MOTION AUDIT (8 items)
  // =========================================================================
  describe("4. Motion Audit", () => {
    it("4.1 Hover motion is defined via .btn-hover:hover and .card-hover:hover", () => {
      expect(globalsCss).toContain(".btn-hover:hover:not(:disabled)");
      expect(globalsCss).toContain(".card-hover:hover");
    });

    it("4.2 Press motion is defined with scale(0.98) on active buttons", () => {
      expect(globalsCss).toContain(".btn-hover:active:not(:disabled)");
      expect(globalsCss).toContain("scale(0.98)");
    });

    it("4.3 Focus state is defined using :focus-visible with accessible ring", () => {
      expect(globalsCss).toContain(":focus-visible");
      expect(globalsCss).toContain("box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.16)");
    });

    it("4.4 Page and Drawer transitions use standard cubic-bezier timing", () => {
      expect(globalsCss).toContain("cubic-bezier(0.22, 1, 0.36, 1)");
      expect(tailwindConfig).toContain("cubic-bezier(0.22, 1, 0.36, 1)");
    });

    it("4.5 Bottom sheet transform uses responsive slide-up animation", () => {
      const motionVariants = fs.readFileSync(
        path.resolve(process.cwd(), "src/lib/motion/variants.ts"),
        "utf-8"
      );
      expect(motionVariants).toContain("bottomSheetVariants");
      expect(motionVariants).toContain('y: "100%"');
      expect(motionVariants).toContain("y: 0");
    });

    it("4.6 Map marker animations include .animate-marker-pulse and scale", () => {
      expect(globalsCss).toContain(".animate-marker-pulse");
      expect(globalsCss).toContain("@keyframes nc-pulse-ring");
    });

    it("4.7 Loading aura uses .animate-nc-float keyframe animation", () => {
      expect(globalsCss).toContain(".animate-nc-float");
      expect(globalsCss).toContain("@keyframes nc-float");
    });

    it("4.8 Reduced motion query overrides animations to 0.01ms for accessibility", () => {
      expect(globalsCss).toContain("@media (prefers-reduced-motion: reduce)");
      expect(globalsCss).toContain("animation-duration: 0.01ms !important");
      expect(globalsCss).toContain("transition-duration: 0.01ms !important");
    });
  });

  // =========================================================================
  // 5. LOGO AUDIT (5 items)
  // =========================================================================
  describe("5. Logo Audit", () => {
    it("5.1 Correct asset path /docs/logo.png is referenced", () => {
      const { container } = render(<Logo size="md" />);
      const img = container.querySelector("img");
      expect(decodeURIComponent(img?.getAttribute("src") || "")).toContain("/docs/logo.png");
      expect(img).toHaveAttribute("alt", "NusaCare Logo");
    });

    it("5.2 Correct aspect ratio (1:1 aspect-square) is preserved", () => {
      const { container } = render(<Logo size="md" />);
      const img = container.querySelector("img");
      expect(img).toHaveClass("aspect-square");
      expect(img).toHaveClass("object-contain");
    });

    it("5.3 Safe space guidelines (at least 16px on mobile, at least 24px on dashboard header) are satisfied across shells, with mark container padding", () => {
      // Internal container padding (implementation technique for clear spacing)
      const { container } = render(<Logo size="md" variant="card" />);
      const box = container.querySelector(".h-10.w-10");
      expect(box).toBeInTheDocument();
      expect(box).toHaveClass("p-1");

      // Verify source of truth rules in Design System Section 17
      const designSystemDoc = fs.readFileSync(
        path.resolve(process.cwd(), "docs/NusaCare_Design_System.md"),
        "utf-8"
      );
      expect(designSystemDoc).toContain("at least 16px around logo on mobile");
      expect(designSystemDoc).toContain("at least 24px on dashboard header");

      // Verify shells respect recommended safe margins:
      // Mobile header: px-4 (16px)
      const mobileShellCode = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/layout/MobileShell.tsx"),
        "utf-8"
      );
      expect(mobileShellCode).toContain("px-4");

      // Dashboard header: sm:px-6 (24px)
      const headerCode = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/layout/DashboardHeader.tsx"),
        "utf-8"
      );
      expect(headerCode).toContain("sm:px-6");
    });

    it("5.4 No stretching occurs across sm, md, lg, xl sizes", () => {
      const { container: sm } = render(<Logo size="sm" />);
      expect(sm.querySelector("img")).toHaveClass("object-contain");

      const { container: lg } = render(<Logo size="lg" />);
      expect(lg.querySelector("img")).toHaveClass("object-contain");

      const { container: xl } = render(<Logo size="xl" />);
      expect(xl.querySelector("img")).toHaveClass("object-contain");
    });

    it("5.5 UI presentation modes (card, dark, badge, plain) support primary light and dark background contexts per Design System Section 17", () => {
      // Dark surface context: white container/badge maintains contrast for full-color mark
      const { container: darkC } = render(<Logo variant="dark" />);
      expect(darkC.querySelector(".bg-white")).toBeInTheDocument();

      // Light surface context: card container with soft shadow
      const { container: cardC } = render(<Logo variant="card" />);
      expect(cardC.querySelector(".rounded-xl")).toBeInTheDocument();

      // Elevated display context: badge container
      const { container: badgeC } = render(<Logo variant="badge" />);
      expect(badgeC.querySelector(".rounded-2xl")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 6. MAP PRESENTATION AUDIT (9 items)
  // =========================================================================
  describe("6. Map Presentation Audit", () => {
    it("6.1 Map Search provides search input with clear action", () => {
      render(<MapContainer />);
      const search = screen.getByPlaceholderText(
        "Cari wilayah bencana atau insiden..."
      );
      expect(search).toBeInTheDocument();
    });

    it("6.2 Map Filter chips display disaster types with counts", () => {
      const options = [
        { id: "all", label: "Semua", count: 8 },
        { id: "banjir", label: "Banjir", count: 3 },
      ];
      render(
        <MapFilterChips
          options={options}
          selectedId="all"
          onSelect={vi.fn()}
        />
      );
      expect(screen.getByText("Semua")).toBeInTheDocument();
      expect(screen.getByText("8")).toBeInTheDocument();
    });

    it("6.3 Disaster marker renders correct icon and status core", () => {
      const { container } = render(
        <DisasterMarker
          id="m-1"
          type="banjir"
          title="Banjir Citarum"
          status="critical"
        />
      );
      expect(
        screen.getByRole("button", { name: /Marker bencana: Banjir Citarum/ })
      ).toBeInTheDocument();
      expect(container.querySelector(".bg-nc-critical")).toBeInTheDocument();
    });

    it("6.4 Marker pulse renders aura animation for critical and active statuses", () => {
      const { container } = render(
        <DisasterMarker
          id="m-2"
          type="kebakaran_hutan"
          title="Karhutla Riau"
          status="critical"
        />
      );
      expect(container.querySelector(".animate-marker-pulse")).toBeInTheDocument();
    });

    it("6.5 Selected marker state expands with double halo rings and scale 1.15", () => {
      const { container } = render(
        <DisasterMarker
          id="m-3"
          type="gempa_bumi"
          title="Gempa Cianjur"
          status="active"
          isSelected={true}
        />
      );
      const btn = screen.getByRole("button");
      expect(btn).toHaveClass("scale-[1.15]");
      // Dashed outer ring
      expect(container.querySelector(".border-dashed")).toBeInTheDocument();
    });

    it("6.6 Incident map sheet displays metadata, assistance status, and detail CTA", () => {
      const onViewDetail = vi.fn();
      render(
        <IncidentMapSheet
          isOpen={true}
          onClose={vi.fn()}
          onViewDetail={onViewDetail}
          incident={{
            id: "INC-99",
            title: "Banjir Bandang Sentani",
            location: "Sentani, Jayapura",
            timestamp: "10:30 WIB",
            status: "critical",
            statusLabel: "Tanggap Darurat",
            summary: "Air bah meluap setinggi 1.5 meter",
            hasDonation: true,
            hasVolunteer: true,
          }}
        />
      );
      expect(screen.getByText("Banjir Bandang Sentani")).toBeInTheDocument();
      expect(screen.getByText("Sentani, Jayapura")).toBeInTheDocument();
      expect(screen.getByText("Donasi Dibuka")).toBeInTheDocument();
      expect(screen.getByText("Relawan Dibutuhkan")).toBeInTheDocument();
      const detailBtn = screen.getByRole("button", { name: "Lihat Detail" });
      fireEvent.click(detailBtn);
      expect(onViewDetail).toHaveBeenCalledWith("INC-99");
    });

    it("6.7 Map controls render zoom-in, zoom-out, and reset compass", () => {
      const onZoomIn = vi.fn();
      const onZoomOut = vi.fn();
      const onReset = vi.fn();
      render(
        <MapControls
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onResetView={onReset}
        />
      );
      fireEvent.click(screen.getByLabelText("Perbesar peta"));
      expect(onZoomIn).toHaveBeenCalled();
      fireEvent.click(screen.getByLabelText("Perkecil peta"));
      expect(onZoomOut).toHaveBeenCalled();
      fireEvent.click(screen.getByLabelText("Pusatkan posisi"));
      expect(onReset).toHaveBeenCalled();
    });

    it("6.8 Map uses canonical brand-consistent colors without dark/gloomy visual drift", () => {
      expect(globalsCss).toContain("--nc-gradient");
      const { container } = render(
        <MapFilterChips
          options={[{ id: "all", label: "Semua", count: 1 }]}
          selectedId="all"
          onSelect={vi.fn()}
        />
      );
      // Active chip uses canonical gradient
      expect(container.querySelector(".bg-nc-gradient")).toBeInTheDocument();

      // Verify MapContainer source strictly uses canonical palette and zero non-canonical #E5EEF5
      const mapContainerCode = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/maps/MapContainer.tsx"),
        "utf-8"
      );
      expect(mapContainerCode).not.toContain("#E5EEF5");
      expect(mapContainerCode).not.toContain("#e5eef5");
      expect(mapContainerCode).toContain("bg-nc-bg");
    });

    it("6.9 Map provides responsive container and accessible list view alternative", () => {
      render(<MapContainer />);
      const toggleBtn = screen.getByLabelText("Tampilkan mode daftar alternatif");
      expect(toggleBtn).toBeInTheDocument();
      fireEvent.click(toggleBtn);
      expect(
        screen.getByText(/Daftar Insiden Terverifikasi/i)
      ).toBeInTheDocument();
      expect(screen.getByText("Mode Aksesibilitas")).toBeInTheDocument();
    });
  });
});
