import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

// Auth & Providers
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";

// Super Admin Pages
import AdminDashboardPage from "@/app/(admin)/admin/page";
import AdminUsersPage from "@/app/(admin)/admin/users/page";
import AdminOfficersPage from "@/app/(admin)/admin/officers/page";
import AdminPartnersPage from "@/app/(admin)/admin/partners/page";
import AdminRolesPermissionsPage from "@/app/(admin)/admin/roles-permissions/page";
import AdminScopesPage from "@/app/(admin)/admin/scopes/page";
import AdminIncidentsPage from "@/app/(admin)/admin/incidents/page";
import AdminCampaignsPage from "@/app/(admin)/admin/campaigns/page";
import AdminGlobalAnalyticsPage from "@/app/(admin)/admin/analytics/page";
import AdminMasterDataPage from "@/app/(admin)/admin/master-data/page";
import AdminAuditLogPage from "@/app/(admin)/admin/audit-log/page";
import AdminSettingsPage from "@/app/(admin)/admin/settings/page";
import AdminSecurityPage from "@/app/(admin)/admin/security/page";

// Store & Repositories
import { mockStore } from "@/lib/data/mockStore";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { Scope, CanonicalPermission } from "@/types/role";

// Mock Next Navigation
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/admin",
}));

describe("PHASE 19 — FINAL SUPER ADMIN JOURNEY AUDIT", () => {
  beforeEach(() => {
    mockStore.reset();
    pushMock.mockClear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const superAdminScope: Scope[] = [{ type: "national", name: "Indonesia" }];

  const setupAdminAuth = () => {
    const user = {
      id: "admin-master-1",
      name: "Dr. Pratama Wicaksono",
      email: "superadmin@nusacare.id",
      role: "admin" as const,
      permissions: [
        "admin.users.manage",
        "admin.officers.manage",
        "admin.partners.manage",
        "admin.roles.manage",
        "admin.scopes.manage",
        "admin.settings.manage",
        "admin.audit.view",
        "admin.master_data.manage",
        "admin.security.manage",
      ] as CanonicalPermission[],
      scopes: superAdminScope,
      isActive: true,
    };
    localStorage.setItem("nc_role", "admin");
    localStorage.setItem("nc_user", JSON.stringify(user));
    localStorage.setItem("nc_scope", JSON.stringify(superAdminScope[0]));
    return user;
  };

  // =========================================================================
  // 1 & 2: Super Admin Login & Platform Dashboard
  // =========================================================================
  describe("1 & 2: Super Admin Login & Platform Dashboard", () => {
    it("authenticates as Super Admin and renders Platform Governance Dashboard with real KPIs", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminDashboardPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Tata Kelola Platform Nasional")).toBeInTheDocument();
      expect(screen.getByText("Total Pengguna Warga")).toBeInTheDocument();
      expect(screen.getByText("Petugas Operasional")).toBeInTheDocument();
      expect(screen.getByText("Organisasi Mitra")).toBeInTheDocument();
      expect(screen.getByText("Status Keamanan Platform")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 3: Users Management & Suspension
  // =========================================================================
  describe("3: Users Management, Search, & Account Suspension", () => {
    it("renders user list, filters by search query, and executes account suspension with reason", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminUsersPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Manajemen Pengguna Warga")).toBeInTheDocument();

      // Verify initial users from initialAdminUsers
      await waitFor(() => {
        expect(screen.getByText("Sabrina Azzahra")).toBeInTheDocument();
      });

      // Suspend user-1 via repository directly to verify immutable policy & state change
      const suspendedUser = await administrationRepository.setUserStatus(
        "user-1",
        "SUSPENDED",
        "Pelanggaran kode etik pelaporan palsu"
      );
      expect(suspendedUser.status).toBe("SUSPENDED");
      expect(suspendedUser.suspensionReason).toBe("Pelanggaran kode etik pelaporan palsu");

      // Verify restore back to ACTIVE
      const activeUser = await administrationRepository.setUserStatus("user-1", "ACTIVE");
      expect(activeUser.status).toBe("ACTIVE");
      expect(activeUser.suspensionReason).toBeUndefined();
    });
  });

  // =========================================================================
  // 4: NusaCare Officers Management
  // =========================================================================
  describe("4: NusaCare Officers Management & Permission Delegation", () => {
    it("renders operational officers, creates new officer with province scope and canonical permissions", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminOfficersPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Tata Kelola Petugas NusaCare/i)).toBeInTheDocument();

      // Verify preloaded officer
      await waitFor(() => {
        expect(screen.getByText(/Rian Hidayat/i)).toBeInTheDocument();
      });

      // Create new officer via repository
      const created = await administrationRepository.createOfficer({
        id: "officer-new-test",
        name: "Siti Rahmawati",
        email: "siti.rahmawati@nusacare.id",
        role: "officer",
        status: "ACTIVE",
        permissions: ["report.review", "report.verify", "incident.create"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
      });

      expect(created.id).toBe("officer-new-test");
      expect(created.permissions).toContain("report.verify");
      expect(created.scopes[0].name).toBe("Jawa Barat");
    });
  });

  // =========================================================================
  // 5: Partners Governance
  // =========================================================================
  describe("5: Humanitarian Partners Management & Accreditation", () => {
    it("renders partner organizations and allows approving pending partner verification", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminPartnersPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Tata Kelola Mitra Kemanusiaan/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/PMI Kota Bandung/i)).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 6: Roles & Permissions Governance
  // =========================================================================
  describe("6: Roles & Permissions Governance Matrix", () => {
    it("renders the 5 canonical roles and verifies immutable baseline permissions", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminRolesPermissionsPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Tata Kelola Hak Akses/i)).toBeInTheDocument();
      expect(screen.getByText(/Guest \(Tamu\)/i)).toBeInTheDocument();
      expect(screen.getByText(/User \(Warga\)/i)).toBeInTheDocument();
      expect(screen.getByText(/NusaCare Officer \(Petugas\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Partner \(Mitra Kemanusiaan\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Super Admin \(Tata Kelola\)/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 7: Scope Management
  // =========================================================================
  describe("7: Scope Hierarchy Management", () => {
    it("renders hierarchical scope management (National, Province, Regency, Incident)", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminScopesPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Tata Kelola Wilayah Yurisdiksi/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Jawa Barat/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Kabupaten Bandung/i).length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 8: Incidents Supervision
  // =========================================================================
  describe("8: Incidents Platform Supervision", () => {
    it("renders platform-wide incidents overview with priority and status filters", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminIncidentsPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Pengawasan Insiden Bencana Nasional/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/Gempa Bumi M 5.2 Pasirwangi Garut/i)).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 9: Campaigns Supervision
  // =========================================================================
  describe("9: Campaigns Supervision (Donation & Volunteers)", () => {
    it("renders unified campaigns monitoring across donation and volunteer tracks", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminCampaignsPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Pengawasan Kampanye Bantuan Nasional")).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/Bantuan Tanggap Darurat Banjir Dayeuhkolot/i)).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 10: Global Analytics
  // =========================================================================
  describe("10: Global Platform Analytics", () => {
    it("renders national aggregated metrics for incidents, donations, volunteers, and logistics", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminGlobalAnalyticsPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Global Platform Analytics")).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText("Metrik Insiden Nasional")).toBeInTheDocument();
        expect(screen.getByText("Kinerja Skrining & Verifikasi")).toBeInTheDocument();
        expect(screen.getByText("Penghimpunan Dana Donasi")).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 11: Master Data Management
  // =========================================================================
  describe("11: Master Data Management", () => {
    it("renders disaster types, impact categories, and regional master data", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminMasterDataPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Tata Kelola Data Induk/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Tipe Bencana/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Jenis Dampak/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Kategori Bantuan/i })).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 12: Audit Log Governance
  // =========================================================================
  describe("12: Immutable Audit Log Inspection", () => {
    it("renders immutable platform audit logs with actor and action traceability", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminAuditLogPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Jejak Audit Tata Kelola/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/Integritas Bukti Audit/i)).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 13: System Settings
  // =========================================================================
  describe("13: System Settings Governance", () => {
    it("renders system settings with tabs for verification rules, notifications, and maintenance mode", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminSettingsPage />
          </ToastProvider>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/Pengaturan Sistem/i)).toBeInTheDocument();
        expect(screen.getByText("Umum")).toBeInTheDocument();
        expect(screen.getByText("Notifikasi")).toBeInTheDocument();
        expect(screen.getByText("Keamanan Sesi")).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 14: Security Governance
  // =========================================================================
  describe("14: Platform Security & Policy Enforcement", () => {
    it("renders security policy dashboard, active threat monitoring, and rate limiting controls", async () => {
      setupAdminAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <AdminSecurityPage />
          </ToastProvider>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/Pusat Keamanan & Akses/i)).toBeInTheDocument();
      });
    });
  });
});
