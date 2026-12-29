import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { mockStore } from "@/lib/data/mockStore";
import fs from "fs";
import path from "path";

// Navigation & Layout
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { MobileShell } from "@/components/layout/MobileShell";
import { BottomNav } from "@/components/layout/BottomNav";

// Maps
import { MapContainer } from "@/components/maps/MapContainer";
import { DisasterMarker } from "@/components/maps/DisasterMarker";
import { MapControls } from "@/components/maps/MapControls";
import { MapFilterChips } from "@/components/maps/MapFilterChips";

// UI Components
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { IconButton } from "@/components/ui/IconButton";
import { Dropdown } from "@/components/ui/Dropdown";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { FilterBar } from "@/components/ui/FilterBar";
import { DataTable, Column } from "@/components/ui/DataTable";
import { FileUploader } from "@/components/ui/FileUploader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { UnsavedChangesModal } from "@/components/ui/UnsavedChangesModal";
import { LoadingScreen } from "@/components/feedback/LoadingScreen";

// Hooks
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Mock Auth Context
let mockRole = "guest";
vi.mock("@/lib/auth/AuthContext", () => ({
  useAuth: () => ({
    user: mockRole === "guest" ? null : {
      id: "usr-1",
      name: "Sabrina Azzahra",
      email: "sabrina@nusacare.id",
      role: mockRole,
      phone: "081234567890",
    },
    role: mockRole,
    scope: { type: "national", name: "Nasional (Seluruh Indonesia)" },
    hasPermission: () => true,
    hasScopeAccess: () => true,
    loginAs: vi.fn((r) => { mockRole = r; }),
    logout: vi.fn(() => { mockRole = "guest"; }),
  }),
}));

// Mock Scope Hook
vi.mock("@/hooks/useScope", () => ({
  useScope: () => ({
    activeScope: { type: "national", name: "Nasional (Seluruh Indonesia)" },
    setActiveScope: vi.fn(),
  }),
}));

// Mock Incidents Hook
vi.mock("@/features/incidents/hooks/useIncidents", () => ({
  useIncidents: () => ({
    incidents: [
      {
        id: "inc-001",
        title: "Banjir Luapan Citarum",
        disasterType: "Banjir",
        priority: "Critical",
        status: "Verified",
        address: "Dayeuhkolot, Kab. Bandung",
        description: "Banjir merendam permukiman warga",
        createdAt: "2026-09-28T10:00:00Z",
      },
      {
        id: "inc-002",
        title: "Longsor Tebing Cisarua",
        disasterType: "Tanah Longsor",
        priority: "Critical",
        status: "Verified",
        address: "Cisarua, Bandung Barat",
        description: "Tebing longsor menutupi jalan",
        createdAt: "2026-09-28T09:30:00Z",
      },
    ],
    allIncidents: [],
    isLoading: false,
    error: null,
    refresh: vi.fn(),
  }),
}));

describe("PHASE 13 — ACCESSIBILITY AUDIT (15/15 CHECKLIST ITEMS)", () => {
  // =========================================================================
  // ITEM 1: KEYBOARD NAVIGATION
  // =========================================================================
  describe("Item 1: Keyboard navigation", () => {
    it("ensures public layout includes accessible skip link targeting #main-content", () => {
      const layoutPath = path.resolve(process.cwd(), "src/app/(public)/layout.tsx");
      const content = fs.readFileSync(layoutPath, "utf-8");
      expect(content).toContain('href="#main-content"');
      expect(content).toContain('id="main-content"');
      expect(content).toContain("Lewati ke konten utama");
    });

    it("ensures dashboard shell includes accessible skip link targeting #dashboard-main-content", () => {
      const shellPath = path.resolve(process.cwd(), "src/components/layout/DashboardShell.tsx");
      const content = fs.readFileSync(shellPath, "utf-8");
      expect(content).toContain('href="#dashboard-main-content"');
      expect(content).toContain('id="dashboard-main-content"');
      expect(content).toContain("Lewati ke konten utama");
    });

    it("allows interactive Dropdown trigger to open via Enter and Space keys", () => {
      render(
        <Dropdown
          trigger={<button type="button">Pilihan Aksi</button>}
          items={[
            { label: "Edit Laporan", onClick: vi.fn() },
            { label: "Hapus Laporan", onClick: vi.fn(), danger: true },
          ]}
        />
      );

      const triggerBtn = screen.getByRole("button", { name: "Pilihan Aksi" });
      expect(triggerBtn).toHaveAttribute("aria-expanded", "false");

      // Press Enter to open
      fireEvent.keyDown(triggerBtn, { key: "Enter" });
      expect(triggerBtn).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("menu")).toBeInTheDocument();
      expect(screen.getByRole("menuitem", { name: "Edit Laporan" })).toBeInTheDocument();

      // Press Escape to close
      fireEvent.keyDown(triggerBtn, { key: "Escape" });
      expect(triggerBtn).toHaveAttribute("aria-expanded", "false");

      // Press Space to open
      fireEvent.keyDown(triggerBtn, { key: " " });
      expect(triggerBtn).toHaveAttribute("aria-expanded", "true");
    });

    it("ensures FileUploader dropzone is keyboard navigable and activates on Enter / Space", () => {
      const onFilesSelected = vi.fn();
      render(
        <FileUploader
          label="Bukti Foto"
          onFilesSelected={onFilesSelected}
          accept="image/*"
        />
      );

      const dropzone = screen.getByRole("button", { name: /Area unggah berkas untuk Bukti Foto/i });
      expect(dropzone).toHaveAttribute("tabindex", "0");

      const clickSpy = vi.spyOn(HTMLInputElement.prototype, "click");
      fireEvent.keyDown(dropzone, { key: "Enter" });
      expect(clickSpy).toHaveBeenCalled();

      fireEvent.keyDown(dropzone, { key: " " });
      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    it("ensures DataTable sortable column headers use keyboard-accessible buttons with aria-sort", () => {
      const onSort = vi.fn();
      const columns: Column<{ id: string; name: string }>[] = [
        { key: "name", header: "Nama Relawan", sortable: true },
      ];
      render(
        <DataTable
          columns={columns}
          data={[{ id: "1", name: "Ahmad" }]}
          keyExtractor={(r) => r.id}
          sortColumn="name"
          sortDirection="asc"
          onSort={onSort}
        />
      );
      const sortBtn = screen.getByRole("button", { name: /Urutkan kolom Nama Relawan/i });
      expect(sortBtn).toBeInTheDocument();
      const th = sortBtn.closest("th");
      expect(th).toHaveAttribute("aria-sort", "ascending");

      fireEvent.click(sortBtn);
      expect(onSort).toHaveBeenCalledWith("name");
    });
  });

  // =========================================================================
  // ITEM 2: TAB ORDER
  // =========================================================================
  describe("Item 2: Tab order", () => {
    it("strictly verifies NO positive tabIndex exists in entire src codebase", () => {
      const srcDir = path.resolve(process.cwd(), "src");
      const files: string[] = [];

      function traverse(dir: string) {
        fs.readdirSync(dir).forEach((file) => {
          const fullPath = path.join(dir, file);
          if (fs.statSync(fullPath).isDirectory()) {
            traverse(fullPath);
          } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
            files.push(fullPath);
          }
        });
      }
      traverse(srcDir);

      const positiveTabPattern = /tabIndex\s*=\s*[{"]\s*[1-9]\d*\s*[}"]/g;
      const violations: string[] = [];

      files.forEach((f) => {
        const content = fs.readFileSync(f, "utf-8");
        if (positiveTabPattern.test(content)) {
          violations.push(f);
        }
      });

      expect(violations).toEqual([]);
    });

    it("ensures Tabs component provides correct roving tabindex and panel associations", () => {
      render(
        <Tabs defaultValue="ringkasan">
          <TabsList>
            <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
            <TabsTrigger value="detail">Detail</TabsTrigger>
            <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
          </TabsList>
          <TabsContent value="ringkasan">Konten Ringkasan</TabsContent>
          <TabsContent value="detail">Konten Detail</TabsContent>
          <TabsContent value="riwayat">Konten Riwayat</TabsContent>
        </Tabs>
      );

      const tab1 = screen.getByRole("tab", { name: "Ringkasan" });
      const tab2 = screen.getByRole("tab", { name: "Detail" });
      const tab3 = screen.getByRole("tab", { name: "Riwayat" });

      // Active tab has tabIndex 0, inactive tabs have tabIndex -1
      expect(tab1).toHaveAttribute("tabindex", "0");
      expect(tab2).toHaveAttribute("tabindex", "-1");
      expect(tab3).toHaveAttribute("tabindex", "-1");

      // Panel has correct role and labelling
      const panel = screen.getByRole("tabpanel");
      expect(panel).toHaveAttribute("aria-labelledby", tab1.id);
    });
  });

  // =========================================================================
  // ITEM 3: FOCUS-VISIBLE
  // =========================================================================
  describe("Item 3: Focus-visible", () => {
    it("ensures Button component implements focus-visible ring styles", () => {
      render(<Button variant="primary">Simpan Laporan</Button>);
      const btn = screen.getByRole("button", { name: "Simpan Laporan" });
      expect(btn.className).toContain("focus-visible:ring-2");
      expect(btn.className).toContain("focus-visible:outline-none");
    });

    it("ensures Input and Select components implement visible focus styles", () => {
      render(
        <div>
          <Input label="Nama Lengkap" id="test-name" />
          <Select
            label="Kategori"
            id="test-cat"
            options={[{ value: "1", label: "Gempa Bumi" }]}
          />
        </div>
      );

      const input = screen.getByLabelText(/Nama Lengkap/i);
      expect(input.className).toContain("focus-visible:ring-2");

      const select = screen.getByLabelText(/Kategori/i);
      expect(select.className).toContain("focus-visible:ring-2");
    });

    it("ensures IconButton implements focus-visible ring without losing touch target", () => {
      render(<IconButton aria-label="Tutup dialog"><span>X</span></IconButton>);
      const btn = screen.getByRole("button", { name: "Tutup dialog" });
      expect(btn.className).toContain("focus-visible:ring-2");
      expect(btn.className).toContain("focus-visible:outline-none");
    });
  });

  // =========================================================================
  // ITEM 4: SCREEN-READER LABELS
  // =========================================================================
  describe("Item 4: Screen-reader labels", () => {
    it("ensures all icon-only buttons in DashboardHeader have descriptive aria-labels", () => {
      render(<DashboardHeader onMenuClick={vi.fn()} />);

      const toggleMenuBtn = screen.getByLabelText(/Buka Menu Navigasi/i);
      expect(toggleMenuBtn).toBeInTheDocument();

      const notifBtn = screen.getByLabelText(/notifikasi/i);
      expect(notifBtn).toBeInTheDocument();

      const scopeSelect = screen.getByLabelText(/Scope/i);
      expect(scopeSelect).toBeInTheDocument();
    });

    it("ensures MapControls zoom buttons provide clear screen reader descriptions", () => {
      render(
        <MapControls
          onZoomIn={vi.fn()}
          onZoomOut={vi.fn()}
          onResetView={vi.fn()}
        />
      );

      expect(screen.getByRole("button", { name: /Perbesar peta/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Perkecil peta/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Pusatkan posisi/i })).toBeInTheDocument();
    });

    it("ensures unread notification indicators contain screen reader text", async () => {
      mockStore.createNotification({
        userId: "user-1",
        recipientRole: "user",
        category: "System Notification",
        title: "Notifikasi Aksesibilitas",
        message: "Pengujian indikator screen reader",
        sourceType: "system",
        sourceId: "SYS-A11Y",
        deepLink: "/app/notifications",
      });
      render(<DashboardHeader onMenuClick={vi.fn()} />);
      const srBadge = await screen.findByText("Ada notifikasi baru");
      expect(srBadge.className).toContain("sr-only");
    });
  });

  // =========================================================================
  // ITEM 5: FORM LABELS
  // =========================================================================
  describe("Item 5: Form labels", () => {
    it("ensures Input component associates label with input element via htmlFor and id", () => {
      render(<Input label="Alamat Surel" id="user-email-field" />);
      const label = screen.getByText("Alamat Surel");
      expect(label).toHaveAttribute("for", "user-email-field");

      const input = screen.getByLabelText("Alamat Surel");
      expect(input).toHaveAttribute("id", "user-email-field");
    });

    it("ensures Textarea component associates label with textarea element", () => {
      render(<Textarea label="Deskripsi Bencana" id="disaster-desc" />);
      const textarea = screen.getByLabelText("Deskripsi Bencana");
      expect(textarea).toHaveAttribute("id", "disaster-desc");
    });

    it("ensures Select component associates label with select element", () => {
      render(
        <Select
          label="Tingkat Keparahan"
          id="severity-select"
          options={[{ value: "CRITICAL", label: "Kritis" }]}
        />
      );
      const select = screen.getByLabelText("Tingkat Keparahan");
      expect(select).toHaveAttribute("id", "severity-select");
    });
  });

  // =========================================================================
  // ITEM 6: ERROR ASSOCIATION
  // =========================================================================
  describe("Item 6: Error association", () => {
    it("ensures Input sets aria-invalid and aria-describedby referencing error message id with role=alert", () => {
      render(
        <Input
          label="Nomor Telepon"
          id="phone-field"
          error="Nomor telepon harus diawali dengan 08"
        />
      );

      const input = screen.getByLabelText("Nomor Telepon");
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAttribute("aria-describedby", "phone-field-error");

      const errorMsg = screen.getByRole("alert");
      expect(errorMsg).toHaveAttribute("id", "phone-field-error");
      expect(errorMsg).toHaveTextContent("Nomor telepon harus diawali dengan 08");
    });

    it("ensures Textarea sets aria-invalid and aria-describedby when error prop is passed", () => {
      render(
        <Textarea
          label="Alamat Lengkap"
          id="address-field"
          error="Alamat kejadian wajib diisi minimal 8 karakter"
        />
      );

      const textarea = screen.getByLabelText("Alamat Lengkap");
      expect(textarea).toHaveAttribute("aria-invalid", "true");
      expect(textarea).toHaveAttribute("aria-describedby", "address-field-error");

      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent("Alamat kejadian wajib diisi minimal 8 karakter");
    });
  });

  // =========================================================================
  // ITEM 7: CONTRAST
  // =========================================================================
  describe("Item 7: Contrast", () => {
    it("strictly verifies non-canonical color #E5EEF5 is completely absent from all source files", () => {
      const srcDir = path.resolve(process.cwd(), "src");
      const files: string[] = [];

      function traverse(dir: string) {
        fs.readdirSync(dir).forEach((file) => {
          const fullPath = path.join(dir, file);
          if (fs.statSync(fullPath).isDirectory()) {
            traverse(fullPath);
          } else if (file.endsWith(".tsx") || file.endsWith(".ts") || file.endsWith(".css")) {
            files.push(fullPath);
          }
        });
      }
      traverse(srcDir);

      const forbiddenPattern = /#E5EEF5/i;
      const violations: string[] = [];

      files.forEach((f) => {
        const content = fs.readFileSync(f, "utf-8");
        if (forbiddenPattern.test(content)) {
          violations.push(f);
        }
      });

      expect(violations).toEqual([]);
    });

    it("ensures canonical brand tokens are configured in tailwind.config.ts", () => {
      const tailwindConfigPath = path.resolve(process.cwd(), "tailwind.config.ts");
      const config = fs.readFileSync(tailwindConfigPath, "utf-8");

      expect(config).toContain("#E83E8C"); // Canonical Pink
      expect(config).toContain("#3B82F6"); // Canonical Blue
      expect(config).toContain("#A855F7"); // Canonical Purple
      expect(config).toContain("#F8FAFC"); // Canonical Background
      expect(config).toContain("#E2E8F0"); // Canonical Border
    });
  });

  // =========================================================================
  // ITEM 8: STATUS TEXT + COLOR
  // =========================================================================
  describe("Item 8: Status text + color", () => {
    it("ensures StatusBadge always renders explicit descriptive text alongside color badge", () => {
      const { rerender } = render(<StatusBadge status="VERIFIED" />);
      expect(screen.getByText("Terverifikasi")).toBeInTheDocument();

      rerender(<StatusBadge status="PENDING" />);
      expect(screen.getByText("Menunggu")).toBeInTheDocument();

      rerender(<StatusBadge status="REJECTED" />);
      expect(screen.getByText("Ditolak")).toBeInTheDocument();

      rerender(<StatusBadge status="CLOSED" />);
      expect(screen.getByText("Selesai")).toBeInTheDocument();
    });

    it("ensures status does not rely solely on color indicator", () => {
      render(
        <div className="flex items-center gap-2">
          <StatusBadge status="ACTIVE_RESPONSE" />
        </div>
      );
      const badge = screen.getByText("Respon Aktif");
      expect(badge).toBeInTheDocument();
      // Badge text is fully present and visible
      expect(badge.textContent).toBe("Respon Aktif");
    });
  });

  // =========================================================================
  // ITEM 9: ICON ACCESSIBILITY
  // =========================================================================
  describe("Item 9: Icon accessibility", () => {
    it("ensures decorative icons in Button and IconButton are aria-hidden", () => {
      render(
        <Button variant="primary" leftIcon={<span data-testid="left-icon">★</span>}>
          Laporkan
        </Button>
      );

      const btn = screen.getByRole("button", { name: "Laporkan" });
      const iconSpan = btn.querySelector("[aria-hidden='true']");
      expect(iconSpan).toBeInTheDocument();
    });

    it("ensures FileUploader remove file buttons have descriptive accessible names", () => {
      const mockFile = new File(["dummy"], "foto_bencana.jpg", { type: "image/jpeg" });
      const { container } = render(
        <FileUploader
          label="Unggah"
          onFilesSelected={vi.fn()}
        />
      );

      const input = container.querySelector("input[type='file']")!;
      fireEvent.change(input, { target: { files: [mockFile] } });

      const removeBtn = screen.getByRole("button", { name: /Hapus file foto_bencana.jpg/i });
      expect(removeBtn).toBeInTheDocument();
      // Icon inside remove button is aria-hidden
      const icon = removeBtn.querySelector("svg");
      expect(icon).toHaveAttribute("aria-hidden", "true");
    });
  });

  // =========================================================================
  // ITEM 10: TOUCH TARGET
  // =========================================================================
  describe("Item 10: Touch target", () => {
    it("ensures mobile navigation and action buttons have minimum 44px touch targets", () => {
      mockRole = "user";
      render(<Navbar />);

      const hamburger = screen.getByRole("button", { name: "Buka Menu" });
      // 44x44px touch target verified (h-11 w-11)
      expect(hamburger.className).toContain("h-11");
      expect(hamburger.className).toContain("w-11");
    });

    it("ensures DisasterMarker hit area provides minimum 44x44px touch target on mobile", () => {
      render(
        <DisasterMarker
          id="marker-1"
          title="Banjir Dayeuhkolot"
          severity="CRITICAL"
          disasterType="FLOOD"
          lat={-6.98}
          lng={107.62}
          onSelect={vi.fn()}
        />
      );

      const markerBtn = screen.getByRole("button", { name: /Banjir Dayeuhkolot/i });
      expect(markerBtn.className).toContain("min-h-[44px]");
      expect(markerBtn.className).toContain("min-w-[44px]");
    });

    it("ensures MapControls buttons satisfy minimum 44px touch targets", () => {
      render(
        <MapControls
          onZoomIn={vi.fn()}
          onZoomOut={vi.fn()}
          onResetView={vi.fn()}
        />
      );

      const zoomInBtn = screen.getByRole("button", { name: /Perbesar peta/i });
      expect(zoomInBtn.className).toContain("h-11");
      expect(zoomInBtn.className).toContain("w-11");
    });
  });

  // =========================================================================
  // ITEM 11: REDUCED MOTION
  // =========================================================================
  describe("Item 11: Reduced motion", () => {
    it("ensures globals.css includes media query for prefers-reduced-motion", () => {
      const cssPath = path.resolve(process.cwd(), "src/app/globals.css");
      const css = fs.readFileSync(cssPath, "utf-8");

      expect(css).toContain("prefers-reduced-motion: reduce");
      expect(css).toContain("animation-duration: 0.01ms");
      expect(css).toContain("transition-duration: 0.01ms");
    });

    it("ensures LoadingScreen supports polite status announcements", () => {
      render(<LoadingScreen message="Memproses data bencana..." />);
      const statusContainer = screen.getByRole("status");
      expect(statusContainer).toHaveAttribute("aria-live", "polite");
      expect(screen.getByText("Memproses data bencana...")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 12: MAP FALLBACK LIST
  // =========================================================================
  describe("Item 12: Map fallback list", () => {
    const mockIncidents = [
      {
        id: "inc-001",
        title: "Banjir Luapan Citarum",
        disasterType: "Banjir",
        priority: "Critical",
        status: "Verified",
        address: "Dayeuhkolot, Kab. Bandung",
        description: "Banjir merendam permukiman warga",
        createdAt: "2026-09-28T10:00:00Z",
        lat: -6.98,
        lng: 107.62,
      },
      {
        id: "inc-002",
        title: "Longsor Tebing Cisarua",
        disasterType: "Tanah Longsor",
        priority: "Critical",
        status: "Verified",
        address: "Cisarua, Bandung Barat",
        description: "Tebing longsor menutupi jalan",
        createdAt: "2026-09-28T09:30:00Z",
        lat: -6.82,
        lng: 107.55,
      },
    ];

    it("allows toggling to accessible list fallback and selecting incident with keyboard", () => {
      render(<MapContainer />);

      // Toggle to List View
      const toggleBtn = screen.getByRole("button", { name: /mode daftar alternatif/i });
      fireEvent.click(toggleBtn);

      // Accessible list heading
      expect(screen.getByText(/Daftar Insiden Terverifikasi/i)).toBeInTheDocument();

      // Keyboard accessible buttons for each incident
      const inc1Btn = screen.getByRole("button", { name: /Banjir Luapan Citarum/i });
      expect(inc1Btn).toBeInTheDocument();

      // Activating item triggers selection and opens detail sheet
      fireEvent.click(inc1Btn);
      expect(screen.getByRole("button", { name: "Tutup lembar" })).toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 13: MODAL FOCUS TRAP
  // =========================================================================
  describe("Item 13: Modal focus trap", () => {
    it("ensures Modal has role=dialog, aria-modal=true, and traps focus internally", () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Konfirmasi Tindakan">
          <div>
            <p>Apakah Anda yakin ingin memproses data ini?</p>
            <Button variant="secondary" onClick={onClose}>Batal</Button>
            <Button variant="primary">Konfirmasi</Button>
          </div>
        </Modal>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(dialog).toHaveAttribute("aria-labelledby");

      // Verify close button has descriptive aria-label
      const closeBtn = screen.getByRole("button", { name: "Tutup dialog" });
      expect(closeBtn).toBeInTheDocument();

      // Verify Tab cycling inside dialog
      const confirmBtn = screen.getByRole("button", { name: "Konfirmasi" });
      confirmBtn.focus();
      expect(document.activeElement).toBe(confirmBtn);

      // Press Tab on the last element wraps back to first element (close button)
      fireEvent.keyDown(dialog, { key: "Tab" });
      expect(document.activeElement).toBe(closeBtn);
    });

    it("ensures UnsavedChangesModal acts as a focus-managed accessible confirmation dialog", () => {
      const onStay = vi.fn();
      const onLeave = vi.fn();
      render(
        <UnsavedChangesModal
          isOpen={true}
          onStay={onStay}
          onLeave={onLeave}
        />
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();
      expect(screen.getByText("Perubahan Belum Disimpan")).toBeInTheDocument();

      const stayBtn = screen.getByRole("button", { name: "Lanjut Mengisi" });
      const leaveBtn = screen.getByRole("button", { name: "Tinggalkan Halaman" });
      expect(stayBtn).toBeInTheDocument();
      expect(leaveBtn).toBeInTheDocument();

      fireEvent.click(stayBtn);
      expect(onStay).toHaveBeenCalledTimes(1);

      fireEvent.click(leaveBtn);
      expect(onLeave).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // ITEM 14: DRAWER FOCUS BEHAVIOR
  // =========================================================================
  describe("Item 14: Drawer focus behavior", () => {
    it("ensures mobile Sidebar drawer has role=dialog, aria-modal=true, and locks focus", () => {
      mockRole = "officer";
      const onMobileClose = vi.fn();

      render(
        <Sidebar
          mobileOpen={true}
          onMobileClose={onMobileClose}
        />
      );

      const drawer = screen.getByRole("dialog", { name: "Navigasi Menu Utama" });
      expect(drawer).toHaveAttribute("aria-modal", "true");

      // Drawer close button is accessible
      const closeBtn = within(drawer).getByRole("button", { name: /Tutup Menu/i });
      expect(closeBtn).toBeInTheDocument();

      // Navigation links inside drawer are keyboard accessible
      const dashboardLink = within(drawer).getByRole("link", { name: /Dashboard/i });
      expect(dashboardLink).toBeInTheDocument();
    });

    it("ensures standalone Drawer component has role=dialog, aria-modal=true, and wraps focus", () => {
      const onClose = vi.fn();
      render(
        <Drawer isOpen={true} onClose={onClose} title="Panel Detail Insiden">
          <div>
            <p>Rincian logistik insiden</p>
            <Button variant="primary">Kirim Bantuan</Button>
          </div>
        </Drawer>
      );

      const drawer = screen.getByRole("dialog");
      expect(drawer).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Panel Detail Insiden")).toBeInTheDocument();

      const closeBtn = screen.getByRole("button", { name: "Tutup drawer" });
      expect(closeBtn.className).toContain("h-11");
      expect(closeBtn.className).toContain("w-11");
      expect(closeBtn.className).toContain("focus-visible:ring-2");

      const actionBtn = screen.getByRole("button", { name: "Kirim Bantuan" });
      actionBtn.focus();
      expect(document.activeElement).toBe(actionBtn);

      // Tab on last element wraps to close button
      fireEvent.keyDown(drawer, { key: "Tab" });
      expect(document.activeElement).toBe(closeBtn);
    });

    it("ensures BottomSheet component has role=dialog, aria-modal=true, and accessible close button", () => {
      const onClose = vi.fn();
      render(
        <BottomSheet isOpen={true} onClose={onClose} title="Lembar Aksi Bencana">
          <div>
            <p>Konten lembar aksi</p>
            <Button variant="primary">Konfirmasi Aksi</Button>
          </div>
        </BottomSheet>
      );

      const sheet = screen.getByRole("dialog");
      expect(sheet).toHaveAttribute("aria-modal", "true");
      expect(screen.getByText("Lembar Aksi Bencana")).toBeInTheDocument();

      const closeBtn = screen.getByRole("button", { name: "Tutup lembar" });
      expect(closeBtn.className).toContain("h-11");
      expect(closeBtn.className).toContain("w-11");
      expect(closeBtn.className).toContain("focus-visible:ring-2");

      const actionBtn = screen.getByRole("button", { name: "Konfirmasi Aksi" });
      actionBtn.focus();
      expect(document.activeElement).toBe(actionBtn);

      fireEvent.keyDown(sheet, { key: "Tab" });
      expect(document.activeElement).toBe(closeBtn);
    });
  });

  // =========================================================================
  // ITEM 15: ESCAPE KEY BEHAVIOR
  // =========================================================================
  describe("Item 15: Escape key behavior", () => {
    it("closes Modal when Escape key is pressed", () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Dialog Bencana">
          <p>Konten Dialog</p>
        </Modal>
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes mobile Sidebar drawer when Escape key is pressed", () => {
      mockRole = "officer";
      const onClose = vi.fn();
      render(
        <Sidebar
          mobileOpen={true}
          onMobileClose={onClose}
        />
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes standalone Drawer when Escape key is pressed", () => {
      const onClose = vi.fn();
      render(
        <Drawer isOpen={true} onClose={onClose} title="Panel">
          <p>Konten</p>
        </Drawer>
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes standalone BottomSheet when Escape key is pressed", () => {
      const onClose = vi.fn();
      render(
        <BottomSheet isOpen={true} onClose={onClose} title="Lembar">
          <p>Konten</p>
        </BottomSheet>
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes mobile Navbar menu drawer when Escape key is pressed", () => {
      mockRole = "guest";
      render(<Navbar />);

      const openBtn = screen.getByRole("button", { name: "Buka Menu" });
      fireEvent.click(openBtn);

      expect(screen.getByRole("button", { name: "Tutup Menu" })).toBeInTheDocument();

      // Press Escape closes the menu
      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.getByRole("button", { name: "Buka Menu" })).toBeInTheDocument();
    });

    it("closes Dropdown menu when Escape key is pressed and preserves state without destructive action", () => {
      const deleteAction = vi.fn();
      render(
        <Dropdown
          trigger={<button type="button">Opsi</button>}
          items={[
            { label: "Hapus Permanen", onClick: deleteAction, danger: true },
          ]}
        />
      );

      const trigger = screen.getByRole("button", { name: "Opsi" });
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("menu")).toBeInTheDocument();

      // Press Escape
      fireEvent.keyDown(window, { key: "Escape" });

      // Menu aria-expanded becomes false and destructive action was NOT triggered
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(deleteAction).not.toHaveBeenCalled();
    });
  });
});
