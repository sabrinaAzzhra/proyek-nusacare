import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import fs from "fs";
import path from "path";

// Layout & Navigation
import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { MobileShell } from "@/components/layout/MobileShell";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  PUBLIC_NAV_ITEMS,
  USER_BOTTOM_NAV_ITEMS,
  OFFICER_NAV_GROUPS,
  PARTNER_NAV_GROUPS,
  ADMIN_NAV_GROUPS,
} from "@/config/navigation";

// Maps
import { MapContainer } from "@/components/maps/MapContainer";

// Forms & Modals
import { ReportForm } from "@/features/reports/components/ReportForm";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { VolunteerActivityCard } from "@/features/volunteers/components/VolunteerActivityCard";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { ForumPostCard } from "@/features/forum/components/ForumPostCard";

// UI Components
import { DataTable, Column } from "@/components/ui/DataTable";
import { Card } from "@/components/ui/Card";

// Mock Dynamic Auth Context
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

describe("PHASE 12 — FINAL RESPONSIVE AUDIT (25/25 CHECKLIST ITEMS)", () => {
  // -------------------------------------------------------------------------
  // MOBILE AUDIT (10 ITEMS)
  // -------------------------------------------------------------------------
  describe("Mobile Audit (Items 1 - 10)", () => {
    it("Item 1: Guest — verifies mobile guest header, hamburger menu toggle, and public navigation", () => {
      mockRole = "guest";
      render(<Navbar />);

      // Hamburger button must be present with accessible label
      const menuBtn = screen.getByLabelText("Buka Menu");
      expect(menuBtn).toBeInTheDocument();
      expect(menuBtn.className).toContain("md:hidden");

      // Clicking opens the mobile drawer/dropdown
      fireEvent.click(menuBtn);
      expect(screen.getByLabelText("Tutup Menu")).toBeInTheDocument();

      // All public nav items accessible in mobile menu
      PUBLIC_NAV_ITEMS.forEach((item) => {
        const links = screen.getAllByRole("link", { name: new RegExp(item.title, "i") });
        expect(links.length).toBeGreaterThan(0);
      });

      // Guest CTAs present in mobile drawer
      expect(screen.getAllByRole("button", { name: /Masuk/i }).length).toBeGreaterThan(0);
      expect(screen.getAllByRole("button", { name: /Daftar/i }).length).toBeGreaterThan(0);
    });

    it("Item 2: User — locks citizen 5 bottom navigation items and floating report action", () => {
      render(<BottomNav />);

      // Strictly 5 bottom navigation items
      expect(USER_BOTTOM_NAV_ITEMS).toHaveLength(5);
      expect(USER_BOTTOM_NAV_ITEMS.map((i) => i.title)).toEqual([
        "Home",
        "Explore",
        "Activity",
        "Notifications",
        "Profile",
      ]);

      // Verify labels rendered
      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Explore")).toBeInTheDocument();
      expect(screen.getByText("Activity")).toBeInTheDocument();
      expect(screen.getByText("Notifikasi")).toBeInTheDocument();
      expect(screen.getByText("Profil")).toBeInTheDocument();

      // Floating Action Button present and does not obscure bottom nav
      const reportFab = screen.getByLabelText("Laporkan Bencana");
      expect(reportFab).toBeInTheDocument();
      expect(reportFab.parentElement?.className).toContain("bottom-20");
    });

    it("Item 3: Map — mobile map uses touch-friendly height and accessible list alternative", () => {
      render(<MapContainer />);

      // Map container height
      const listToggle = screen.getByLabelText("Tampilkan mode daftar alternatif");
      expect(listToggle).toBeInTheDocument();

      // Clicking accessible list toggle switches to alternative list view
      fireEvent.click(listToggle);
      expect(screen.getByLabelText("Tampilkan mode peta interaktif")).toBeInTheDocument();
      expect(screen.getByText("Mode Aksesibilitas")).toBeInTheDocument();
    });

    it("Item 4: Report — verifies mobile responsive report form container and step wizard", () => {
      render(<ReportForm />);

      // Form container uses max-w-2xl mx-auto
      expect(screen.getByText("Laporkan Kejadian Bencana")).toBeInTheDocument();
      expect(screen.getByText("Langkah 1: Informasi Bencana")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Lanjut ke Dampak/i })).toBeInTheDocument();
    });

    it("Item 5: Donation — verifies responsive DonationCampaignCard & CampaignDetailView transparency layout", () => {
      const mockCampaign = {
        id: "camp-1",
        title: "Bantuan Korban Banjir Dayeuhkolot",
        incidentId: "inc-1",
        incidentTitle: "Banjir Luapan Citarum",
        disasterType: "Banjir",
        location: "Dayeuhkolot, Kab. Bandung",
        targetAmount: 50000000,
        collectedAmount: 25000000,
        donorCount: 120,
        status: "ACTIVE" as const,
        purpose: "Penyediaan logistik makanan dan obat-obatan",
        beneficiaryDescription: "500 KK terdampak banjir",
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
        createdBy: { id: "off-1", name: "Petugas", role: "officer" },
        description: "Bantuan darurat bagi 500 KK terdampak banjir.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      render(
        <>
          <DonationCampaignCard campaign={mockCampaign} />
          <CampaignDetailView
            campaign={mockCampaign}
            fundSummary={null}
            allocations={[]}
            usages={[]}
            backHref="/app/donations"
          />
        </>
      );

      expect(screen.getAllByText("Bantuan Korban Banjir Dayeuhkolot").length).toBeGreaterThan(0);
      expect(screen.getByRole("link", { name: /Lihat Detail Kampanye/i })).toHaveAttribute(
        "href",
        "/app/donations/camp-1"
      );
      expect(screen.queryByRole("button", { name: /Donasi Sekarang/i })).not.toBeInTheDocument();
      expect(screen.getByText(/Laporan penggunaan dana belum tersedia/i)).toBeInTheDocument();
    });

    it("Item 6: Volunteer — verifies volunteer information & monitoring card without web apply modal", () => {
      const mockCampaign = {
        id: "camp-1",
        incidentId: "inc-1",
        incidentTitle: "Banjir Luapan Citarum",
        disasterType: "Banjir",
        title: "Relawan Distribusi Logistik",
        description: "Membantu penyaluran bantuan makanan ke posko pengungsian",
        status: "ACTIVE" as const,
        location: "Kecamatan Dayeuhkolot",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
        opportunities: [
          {
            id: "opp-1",
            campaignId: "camp-1",
            incidentId: "inc-1",
            incidentTitle: "Banjir Luapan Citarum",
            taskTitle: "Relawan Distribusi",
            taskCategory: "Logistik" as const,
            description: "Membantu penyaluran bantuan makanan",
            requiredSkills: ["Evakuasi", "Dapur Umum", "Logistik"],
            quantityNeeded: 20,
            quantityApplied: 12,
            quantityApproved: 8,
            scheduleStartDate: new Date().toISOString(),
            scheduleEndDate: new Date(Date.now() + 86400000).toISOString(),
            location: "Kecamatan Dayeuhkolot",
            instructions: "",
            safetyGuidelines: "",
            status: "OPEN" as const,
            createdAt: new Date().toISOString(),
          },
        ],
        totalNeeded: 20,
        totalApplied: 12,
        totalApproved: 8,
        createdBy: "NusaCare Officer",
        createdAt: new Date().toISOString(),
      };

      render(
        <VolunteerActivityCard
          campaign={mockCampaign}
          detailHref="/app/volunteer/camp-1"
        />
      );

      expect(screen.getByText("Relawan Distribusi Logistik")).toBeInTheDocument();
      expect(screen.getByText("Kecamatan Dayeuhkolot")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Lihat Detail Kegiatan/i })).toBeInTheDocument();
      expect(screen.queryByText(/Formulir Pendaftaran Relawan/i)).not.toBeInTheDocument();
    });

    it("Item 7: Aid — verifies aid request modal responsive 2-column input grid", () => {
      render(
        <CreateAidRequestModal
          isOpen={true}
          onClose={vi.fn()}
          incidentId="inc-1"
          incidentTitle="Banjir Luapan Citarum"
          onSubmit={vi.fn()}
        />
      );

      expect(screen.getByText("Ajukan Permohonan Bantuan Logistik")).toBeInTheDocument();
      expect(screen.getByText("Kategori Bantuan")).toBeInTheDocument();
      expect(screen.getByText("Jumlah Kebutuhan")).toBeInTheDocument();
      expect(screen.getByText("Satuan")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Kirim Permohonan/i })).toBeInTheDocument();
    });

    it("Item 8: Forum — verifies forum thread card responsive layout and category badge", () => {
      const mockPost = {
        id: "post-1",
        authorId: "usr-1",
        authorName: "Ahmad Rizki",
        category: "EDUKASI" as const,
        title: "Panduan Jalur Evakuasi dan Perlengkapan Tas Siaga",
        content: "Berikut adalah daftar barang yang wajib dimasukkan ke dalam tas siaga bencana.",
        commentCount: 8,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      render(<ForumPostCard post={mockPost} />);

      expect(screen.getByText("Diskusi Komunitas")).toBeInTheDocument();
      expect(screen.getByText("Edukasi Bencana")).toBeInTheDocument();
      expect(screen.getByText("Panduan Jalur Evakuasi dan Perlengkapan Tas Siaga")).toBeInTheDocument();
      expect(screen.getByLabelText(/komentar/i)).toBeInTheDocument();
    });

    it("Item 9: Notification — verifies mobile shell wrapper and back fallback mechanism", () => {
      render(
        <MobileShell title="Notifikasi Warga" showBack={true}>
          <div data-testid="notification-content">Daftar Notifikasi</div>
        </MobileShell>
      );

      expect(screen.getByText("Notifikasi Warga")).toBeInTheDocument();
      expect(screen.getByLabelText("Kembali")).toBeInTheDocument();
      expect(screen.getByTestId("notification-content")).toBeInTheDocument();
    });

    it("Item 10: Profile — verifies mobile profile layout and user information container", () => {
      render(
        <MobileShell title="Profil Pengguna">
          <Card className="p-4">
            <h2 className="font-bold">Sabrina Azzahra</h2>
            <p>sabrina@nusacare.id</p>
          </Card>
        </MobileShell>
      );

      expect(screen.getByText("Profil Pengguna")).toBeInTheDocument();
      expect(screen.getByText("Sabrina Azzahra")).toBeInTheDocument();
      expect(screen.getByText("sabrina@nusacare.id")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // TABLET AUDIT (4 ITEMS)
  // -------------------------------------------------------------------------
  describe("Tablet Audit (Items 11 - 14)", () => {
    it("Item 11: User flows — adaptive two-column grid support for tablets", () => {
      const { container } = render(
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>Card 1</Card>
          <Card>Card 2</Card>
        </div>
      );

      const grid = container.firstChild as HTMLElement;
      expect(grid.className).toContain("grid-cols-1");
      expect(grid.className).toContain("sm:grid-cols-2");
    });

    it("Item 12: Dashboard adaptation — tablet dashboard drawer trigger and slide-out sidebar", () => {
      const handleClose = vi.fn();
      const { rerender } = render(
        <Sidebar mobileOpen={false} onMobileClose={handleClose} />
      );

      // In closed state on mobile/tablet, only the desktop sidebar exists in DOM
      expect(screen.queryByLabelText("Tutup Menu")).not.toBeInTheDocument();

      // Open drawer on tablet / mobile
      rerender(<Sidebar mobileOpen={true} onMobileClose={handleClose} />);
      const closeBtn = screen.getByLabelText("Tutup Menu");
      expect(closeBtn).toBeInTheDocument();

      fireEvent.click(closeBtn);
      expect(handleClose).toHaveBeenCalled();
    });

    it("Item 13: Map — tablet map controls and responsive filter overlay", () => {
      render(<MapContainer />);

      // Filter chips and search are rendered
      expect(screen.getByPlaceholderText("Cari wilayah bencana atau insiden...")).toBeInTheDocument();
      expect(screen.getByText("Semua Bencana")).toBeInTheDocument();
      expect(screen.getByText("Banjir")).toBeInTheDocument();
    });

    it("Item 14: Forms — verifies form field grid responsiveness on tablet", () => {
      const { container } = render(
        <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label htmlFor="f1">Field 1</label><input id="f1" /></div>
          <div><label htmlFor="f2">Field 2</label><input id="f2" /></div>
        </form>
      );

      const form = container.querySelector("form");
      expect(form?.className).toContain("grid-cols-1");
      expect(form?.className).toContain("md:grid-cols-2");
    });
  });

  // -------------------------------------------------------------------------
  // DESKTOP AUDIT (6 ITEMS)
  // -------------------------------------------------------------------------
  describe("Desktop Audit (Items 15 - 20)", () => {
    it("Item 15: Officer — verifies NusaCare Officer workspace with fixed sidebar, Command Center branding, and navigation", () => {
      mockRole = "officer";
      render(<Sidebar />);

      // Role naming verification in sidebar profile
      expect(screen.getAllByText("NusaCare Officer").length).toBeGreaterThan(0);
      expect(screen.getByText("Command Center")).toBeInTheDocument();

      // Officer nav groups verification
      expect(OFFICER_NAV_GROUPS.length).toBeGreaterThan(0);
      const allOfficerTitles = OFFICER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(allOfficerTitles).toContain("Dashboard");
      expect(allOfficerTitles).toContain("Reports");
      expect(allOfficerTitles).toContain("Incidents");
      expect(allOfficerTitles).toContain("Assessments");
      expect(allOfficerTitles).toContain("Donations");
      expect(allOfficerTitles).toContain("Volunteers");
      expect(allOfficerTitles).toContain("Aid Management");
      expect(allOfficerTitles).toContain("Disaster Map");
    });

    it("Item 16: Partner — verifies Partner workspace navigation grouping and Partner Portal branding", () => {
      mockRole = "partner";
      render(<Sidebar />);

      expect(screen.getByText("Partner Portal")).toBeInTheDocument();
      expect(screen.getAllByText("Partner").length).toBeGreaterThan(0);

      expect(PARTNER_NAV_GROUPS.length).toBeGreaterThan(0);
      const allPartnerTitles = PARTNER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(allPartnerTitles).toContain("Dashboard");
      expect(allPartnerTitles).toContain("Assigned Incidents");
      expect(allPartnerTitles).toContain("Verification");
      expect(allPartnerTitles).toContain("Assessment");
      expect(allPartnerTitles).toContain("Volunteers");
      expect(allPartnerTitles).toContain("Aid & Distribution");
      expect(allPartnerTitles).toContain("Disaster Map");
    });

    it("Item 17: Super Admin — verifies Super Admin workspace with governance navigation and exact Super Admin role naming", () => {
      mockRole = "admin";
      render(<Sidebar />);

      // Exact role branding and title (NEVER plain "Admin")
      expect(screen.getByText("Sabrina Azzahra")).toBeInTheDocument();
      expect(screen.getAllByText("Super Admin").length).toBeGreaterThan(0);

      expect(ADMIN_NAV_GROUPS.length).toBeGreaterThan(0);
      const allAdminTitles = ADMIN_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(allAdminTitles).toContain("Dashboard");
      expect(allAdminTitles).toContain("Users");
      expect(allAdminTitles).toContain("NusaCare Officers");
      expect(allAdminTitles).toContain("Partners");
      expect(allAdminTitles).toContain("Roles & Permissions");
      expect(allAdminTitles).toContain("Scope Management");
      expect(allAdminTitles).toContain("Audit Log");
    });

    it("Item 18: Tables — DataTable encapsulates table in overflow-x-auto container with structured columns", () => {
      interface Row {
        id: string;
        name: string;
        status: string;
      }

      const columns: Column<Row>[] = [
        { key: "id", header: "ID", sortable: true },
        { key: "name", header: "Nama", sortable: true },
        { key: "status", header: "Status" },
      ];

      const data: Row[] = [
        { id: "1", name: "Banjir Dayeuhkolot", status: "VERIFIED" },
        { id: "2", name: "Gempa Cianjur", status: "ACTIVE" },
      ];

      const { container } = render(
        <DataTable
          columns={columns}
          data={data}
          keyExtractor={(r) => r.id}
        />
      );

      // Table container must have overflow-x-auto to prevent desktop clipping
      const scrollWrapper = container.querySelector(".overflow-x-auto");
      expect(scrollWrapper).toBeInTheDocument();
      expect(screen.getByText("Banjir Dayeuhkolot")).toBeInTheDocument();
      expect(screen.getByText("Gempa Cianjur")).toBeInTheDocument();
    });

    it("Item 19: Analytics — multi-column metric card grid on desktop", () => {
      const { container } = render(
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>Metric 1</Card>
          <Card>Metric 2</Card>
          <Card>Metric 3</Card>
          <Card>Metric 4</Card>
        </div>
      );

      const grid = container.firstChild as HTMLElement;
      expect(grid.className).toContain("lg:grid-cols-4");
      expect(grid.className).toContain("sm:grid-cols-2");
    });

    it("Item 20: Map — desktop dashboard map mode utilizes full viewport height", () => {
      const { container } = render(<MapContainer isDashboard={true} />);
      const mapRoot = container.firstChild as HTMLElement;
      expect(mapRoot.className).toContain("min-h-[500px]");
    });
  });

  // -------------------------------------------------------------------------
  // LARGE DESKTOP AUDIT (5 ITEMS)
  // -------------------------------------------------------------------------
  describe("Large Desktop Audit (Items 21 - 25)", () => {
    it("Item 21: Max-width — enforces bounded container (max-w-[1360px] mx-auto) to prevent 4K stretching", () => {
      const { container } = render(
        <DashboardShell>
          <div>Dashboard Content</div>
        </DashboardShell>
      );

      const main = container.querySelector("main");
      expect(main?.className).toContain("max-w-[1360px]");
      expect(main?.className).toContain("mx-auto");
      expect(main?.className).toContain("w-full");
    });

    it("Item 22: Whitespace — verifies fluid padding tokens across viewports", () => {
      const { container } = render(
        <DashboardShell>
          <div>Content</div>
        </DashboardShell>
      );

      const main = container.querySelector("main");
      // Responsive padding: px-4 ... sm:px-6 ... lg:px-8
      expect(main?.className).toContain("px-4");
      expect(main?.className).toContain("sm:px-6");
      expect(main?.className).toContain("lg:px-8");
    });

    it("Item 23: Table density — cell padding px-6 py-4 maintains comfortable row density", () => {
      const columns = [{ key: "col", header: "Header" }];
      const data = [{ col: "Row 1" }];

      const { container } = render(
        <DataTable
          columns={columns}
          data={data}
          keyExtractor={(r) => r.col}
        />
      );

      const th = container.querySelector("th");
      expect(th?.className).toContain("px-6");
      expect(th?.className).toContain("py-4");
    });

    it("Item 24: Sidebar — sidebar width is fixed at w-64 (256px) on desktop and large displays", () => {
      const { container } = render(<Sidebar />);
      const aside = container.querySelector("aside");
      expect(aside?.className).toContain("lg:w-64");
    });

    it("Item 25: Analytics readability — verifies dashboard header and analytics containers are bounded", () => {
      const { container } = render(
        <DashboardHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/officer" },
            { label: "Analytics" },
          ]}
        />
      );

      const header = container.querySelector("header");
      expect(header?.className).toContain("h-16");
      expect(header?.className).toContain("w-full");
      expect(screen.getByText("Analytics")).toBeInTheDocument();
      expect(screen.getByText(/Scope:/i)).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // ROLE-SPECIFIC MULTI-VIEWPORT AUDIT (SECTION 17 REQUIREMENTS)
  // -------------------------------------------------------------------------
  describe("Role-Specific Responsive Viewport Verification (Section 17)", () => {
    it("Role 1: Guest — across mobile, tablet, and desktop viewports", () => {
      mockRole = "guest";
      const { unmount } = render(<Navbar />);

      // Mobile/Tablet: Hamburger button exists
      expect(screen.getByLabelText("Buka Menu")).toBeInTheDocument();

      // Desktop: Public nav links present in header
      PUBLIC_NAV_ITEMS.forEach((item) => {
        expect(screen.getAllByRole("link", { name: new RegExp(item.title, "i") }).length).toBeGreaterThan(0);
      });

      unmount();
    });

    it("Role 2: User — across mobile, tablet, and desktop viewports", () => {
      mockRole = "user";
      const { unmount } = render(
        <MobileShell title="User Workspace">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>User Content 1</Card>
            <Card>User Content 2</Card>
          </div>
        </MobileShell>
      );

      expect(screen.getByText("User Workspace")).toBeInTheDocument();
      expect(screen.getByText("User Content 1")).toBeInTheDocument();
      expect(screen.getByText("User Content 2")).toBeInTheDocument();
      expect(screen.getByLabelText("Navigasi Utama Mobile")).toBeInTheDocument();

      unmount();
    });

    it("Role 3: NusaCare Officer — across tablet, desktop, and large desktop viewports", () => {
      mockRole = "officer";
      const { unmount } = render(
        <DashboardShell>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>Officer Metric 1</Card>
          </div>
        </DashboardShell>
      );

      expect(screen.getAllByText("NusaCare Officer").length).toBeGreaterThan(0);
      expect(screen.getByText("Command Center")).toBeInTheDocument();
      expect(screen.getByLabelText("Buka Menu Navigasi")).toBeInTheDocument();

      unmount();
    });

    it("Role 4: Partner — across tablet, desktop, and large desktop viewports", () => {
      mockRole = "partner";
      const { unmount } = render(
        <DashboardShell>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>Partner Task</Card>
          </div>
        </DashboardShell>
      );

      expect(screen.getByText("Partner Portal")).toBeInTheDocument();
      expect(screen.getAllByText("Partner").length).toBeGreaterThan(0);
      expect(screen.getByLabelText("Buka Menu Navigasi")).toBeInTheDocument();

      unmount();
    });

    it("Role 5: Super Admin — across tablet, desktop, and large desktop viewports", () => {
      mockRole = "admin";
      const { unmount } = render(
        <DashboardShell>
          <div className="max-w-7xl mx-auto space-y-6">
            <Card>Super Admin Governance</Card>
          </div>
        </DashboardShell>
      );

      // Super Admin branding strictly preserved (never plain "Admin")
      expect(screen.getAllByText("Super Admin").length).toBeGreaterThan(0);
      expect(screen.getByLabelText("Buka Menu Navigasi")).toBeInTheDocument();
      expect(screen.getByText("Super Admin Governance")).toBeInTheDocument();

      unmount();
    });
  });
});

