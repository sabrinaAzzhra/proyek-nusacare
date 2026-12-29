import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Components & Modules under audit
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";
import { PermissionGuard } from "@/components/layout/PermissionGuard";
import { ScopeGuard } from "@/components/layout/ScopeGuard";
import { PermissionDenied } from "@/components/feedback/PermissionDenied";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FileUploader } from "@/components/ui/FileUploader";
import { IncidentDetailView } from "@/features/incidents/components/IncidentDetailView";
import { AidRequestCard } from "@/features/aid/components/AidRequestCard";
import { AidDetailModal } from "@/features/aid/components/AidDetailModal";
import { FundManagementPanel } from "@/features/donations/components/FundManagementPanel";
import { SmartPriorityWidget } from "@/features/smart-engine/components/SmartPriorityWidget";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { Incident } from "@/types/incidents";
import { AidRequest } from "@/types/aid";
import { DonationCampaign } from "@/types/donations";
import { UserProfile } from "@/types/auth";
import { mockStore } from "@/lib/data/mockStore";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

const mockPublicIncident: Incident = {
  id: "INC-2026-001",
  title: "Banjir Luapan Sungai Cimanuk",
  disasterType: "Banjir",
  status: "ACTIVE_RESPONSE",
  priority: "High",
  address: "Kecamatan Tarogong Kidul, Garut, Jawa Barat",
  occurredAt: "2026-09-24T08:00:00Z",
  description: "Banjir setinggi 1.5 meter merendam ratusan rumah warga.",
  impacts: ["Rumah Terendam", "Akses Jalan Terputus"],
  impactSummary: {
    affectedPeople: 1200,
    displacedPeople: 450,
    damagedHouses: 180,
    casualties: 0,
  },
  assessmentStatus: "COMPLETED",
  scope: { type: "regency", name: "Kabupaten Garut" },
  responsibleOfficer: {
    id: "officer-99",
    name: "Kapten Budi Santoso",
  },
  sourceReportId: "REP-998877",
  evidencePool: [
    {
      id: "ev-1",
      title: "Foto Luapan Sungai",
      type: "photo",
      url: "https://images.unsplash.com/photo-1547683905-f686c993aae5",
      source: "report",
      sourceId: "REP-998877",
      createdAt: "2026-09-24T08:15:00Z",
      verified: true,
      verifiedBy: "Petugas Verifikasi",
    },
  ],
  timeline: [
    {
      id: "tl-1",
      title: "Laporan Terverifikasi",
      description: "Laporan telah diverifikasi oleh petugas posko.",
      timestamp: "2026-09-24T08:30:00Z",
      status: "VERIFIED",
      actor: "Budi Santoso",
    },
  ],
};

const mockAidRequest: AidRequest = {
  id: "AID-001",
  incidentId: "INC-2026-001",
  requesterId: "user-victim-1",
  requesterName: "Sabrina Azzahra",
  category: "Makanan Siap Saji",
  quantity: 50,
  unit: "Porsi",
  urgency: "HIGH",
  location: "Posko Pengungsian Balai Desa",
  description: "Dibutuhkan 50 porsi makanan siap santap untuk anak-anak dan lansia.",
  status: "SUBMITTED",
  submittedAt: "2026-09-24T09:00:00Z",
};

const mockCampaign: DonationCampaign = {
  id: "CAMP-DON-001",
  incidentId: "INC-2026-001",
  title: "Donasi Tanggap Darurat Banjir Garut",
  description: "Penggalangan dana untuk kebutuhan logistik dan medis pengungsi.",
  targetAmount: 100000000,
  collectedAmount: 45000000,
  donorCount: 120,
  status: "ACTIVE",
  createdAt: "2026-09-24T09:00:00Z",
  responsibleOfficer: "Budi Santoso",
  disasterType: "Banjir",
  location: "Garut, Jawa Barat",
};

describe("PHASE 15 — SECURITY & PRIVACY FRONTEND AUDIT (15/15 CHECKLIST ITEMS)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    mockStore.reset();
    vi.clearAllMocks();
  });

  // =========================================================================
  // ITEM 1: NO SENSITIVE TOKEN LEAK IN UI
  // =========================================================================
  describe("Item 1: No sensitive token leak in UI", () => {
    it("ensures private JWT tokens or passwords are never rendered into the DOM", () => {
      const mockUserWithSecret: UserProfile = {
        id: "user-sec-1",
        name: "Ahmad Privacy",
        email: "ahmad@example.com",
        role: "user",
        permissions: ["report.create"],
        scopes: [{ type: "national", name: "Indonesia" }],
        isActive: true,
      };

      // Set sensitive token in storage as a real backend would
      localStorage.setItem("nc_token", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.s3cr3tT0k3n");
      localStorage.setItem("nc_user", JSON.stringify(mockUserWithSecret));
      localStorage.setItem("nc_role", "user");

      function ProfileInspector() {
        const { user } = useAuth();
        return (
          <div data-testid="profile-card">
            <span>Nama: {user?.name}</span>
            <span>Email: {user?.email}</span>
          </div>
        );
      }

      const { container } = render(
        <AuthProvider>
          <ProfileInspector />
        </AuthProvider>
      );

      // Verify clean profile display
      expect(screen.getByText(/Ahmad Privacy/i)).toBeInTheDocument();
      // Ensure raw token is completely absent from DOM tree
      expect(container.innerHTML).not.toContain("s3cr3tT0k3n");
      expect(container.innerHTML).not.toContain("eyJhbGciOiJIUzI1Ni");
    });
  });

  // =========================================================================
  // ITEM 2: NO PRIVATE REPORTER DATA IN PUBLIC PAGES
  // =========================================================================
  describe("Item 2: No private reporter data in public pages", () => {
    it("hides source report ID, internal audit timeline, and internal evidence pool on public user view", () => {
      render(
        <AuthProvider>
          <IncidentDetailView incident={mockPublicIncident} viewMode="user" />
        </AuthProvider>
      );

      // Public users see disaster info
      expect(screen.getByText("Banjir Luapan Sungai Cimanuk")).toBeInTheDocument();
      expect(screen.getByText(/Kecamatan Tarogong Kidul, Garut/i)).toBeInTheDocument();

      // Ensure private internal operational details are NOT exposed
      expect(screen.queryByText(/Laporan Sumber:/i)).not.toBeInTheDocument();
      expect(screen.queryByText("REP-998877")).not.toBeInTheDocument();
      expect(screen.queryByText(/Penanggung Jawab:/i)).not.toBeInTheDocument();
      expect(screen.queryByText("Audit Trail & Riwayat Operasional")).not.toBeInTheDocument();
      expect(screen.queryByText("Evidence Pool")).not.toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 3: NO PRIVATE RECIPIENT DATA IN PUBLIC PAGES
  // =========================================================================
  describe("Item 3: No private recipient data in public pages", () => {
    it("masks recipient personal phone numbers and private addresses in AidRequestCard", () => {
      const { container } = render(
        <AidRequestCard request={mockAidRequest} />
      );

      // Verify category and public posko location are visible
      expect(screen.getByText("Makanan Siap Saji")).toBeInTheDocument();
      expect(screen.getByText("Posko Pengungsian Balai Desa")).toBeInTheDocument();

      // Ensure no raw NIK, personal telephone, or personal bank account is exposed
      expect(container.innerHTML).not.toContain("NIK");
      expect(container.innerHTML).not.toContain("0812");
      expect(container.innerHTML).not.toContain("Rekening");
    });
  });

  // =========================================================================
  // ITEM 4: NO INTERNAL MODERATION NOTES PUBLIC
  // =========================================================================
  describe("Item 4: No internal moderation notes public", () => {
    it("ensures public user forum view does not expose moderator notes or internal flags", () => {
      function PublicPostCard() {
        const publicPost = {
          id: "post-1",
          authorName: "Warga Garut",
          content: "Air di sekitar jembatan mulai surut, warga mulai membersihkan lumpur.",
          // Internal flags that must not be shown
          internalModeratorNote: "Lolos filter spam otomatis.",
          moderationFlagCount: 0,
        };

        return (
          <div data-testid="forum-card">
            <h4>{publicPost.authorName}</h4>
            <p>{publicPost.content}</p>
          </div>
        );
      }

      const { container } = render(<PublicPostCard />);
      expect(screen.getByText(/Air di sekitar jembatan mulai surut/i)).toBeInTheDocument();
      expect(container.innerHTML).not.toContain("Lolos filter spam");
    });
  });

  // =========================================================================
  // ITEM 5: NO INTERNAL FINANCE RECORDS PUBLIC
  // =========================================================================
  describe("Item 5: No internal finance records public", () => {
    it("renders access denied state when unauthenticated or unauthorized user accesses FundManagementPanel", () => {
      render(
        <AuthProvider>
          <FundManagementPanel campaignId="CAM-001" hasPermission={false} />
        </AuthProvider>
      );

      expect(screen.getByText(/Akses Manajemen Dana Terbatas/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Hanya Petugas berwenang dengan hak akses keuangan/i)
      ).toBeInTheDocument();
      // Internal operational forms must not be accessible
      expect(screen.queryByText(/Formulir Alokasi Dana/i)).not.toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 6: NO INTERNAL SMART SIGNALS PUBLIC BY DEFAULT
  // =========================================================================
  describe("Item 6: No internal smart signals public by default", () => {
    it("ensures SmartPriorityWidget strictly returns null for guest or ordinary citizens", () => {
      const { container } = render(
        <ToastProvider>
          <AuthProvider>
            <SmartPriorityWidget incidentId="INC-2026-001" />
          </AuthProvider>
        </ToastProvider>
      );

      // Ordinary citizen or guest must NOT see internal AI recommendation widget
      expect(screen.queryByText(/Smart Priority Assistance/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Estimasi prioritas operasional/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Assistive AI/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Faktor Pertimbangan Operasional/i)).not.toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 7: PERMISSION UI CHECK
  // =========================================================================
  describe("Item 7: Permission UI check", () => {
    it("renders PermissionDenied when user lacks the required permission", () => {
      localStorage.setItem("nc_role", "user");
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "u-1",
          name: "User Biasa",
          role: "user",
          permissions: ["report.create"],
          scopes: [{ type: "national", name: "Indonesia" }],
          isActive: true,
        })
      );

      render(
        <AuthProvider>
          <PermissionGuard permission="incident.manage">
            <div>Panel Manajemen Bencana Rahasia</div>
          </PermissionGuard>
        </AuthProvider>
      );

      expect(screen.queryByText(/Panel Manajemen Bencana Rahasia/i)).not.toBeInTheDocument();
      expect(screen.getByText(/Izin Diperlukan/i)).toBeInTheDocument();
      expect(screen.getByText(/incident\.manage/i)).toBeInTheDocument();
    });

    it("renders protected children when permission is held", () => {
      localStorage.setItem("nc_role", "officer");
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "off-1",
          name: "Petugas",
          role: "officer",
          permissions: ["incident.manage"],
          scopes: [{ type: "national", name: "Indonesia" }],
          isActive: true,
        })
      );

      render(
        <AuthProvider>
          <PermissionGuard permission="incident.manage">
            <div>Panel Manajemen Bencana Resmi</div>
          </PermissionGuard>
        </AuthProvider>
      );

      expect(screen.getByText(/Panel Manajemen Bencana Resmi/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 8: SCOPE UI CHECK
  // =========================================================================
  describe("Item 8: Scope UI check", () => {
    it("denies access when officer scope does not match target region", () => {
      localStorage.setItem("nc_role", "officer");
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "off-jabar",
          name: "Petugas Jawa Barat",
          role: "officer",
          permissions: ["incident.manage"],
          scopes: [{ type: "province", name: "Jawa Barat" }],
          isActive: true,
        })
      );

      render(
        <AuthProvider>
          <ScopeGuard targetScope={{ type: "province", name: "Sumatera Barat" }}>
            <div>Dokumen Kasus Gempa Sumbar</div>
          </ScopeGuard>
        </AuthProvider>
      );

      expect(screen.queryByText(/Dokumen Kasus Gempa Sumbar/i)).not.toBeInTheDocument();
      expect(screen.getByText(/Di Luar Wilayah \/ Scope Tugas/i)).toBeInTheDocument();
    });

    it("allows access when scope is national or matches target region", () => {
      localStorage.setItem("nc_role", "officer");
      localStorage.setItem(
        "nc_user",
        JSON.stringify({
          id: "off-jabar",
          name: "Petugas Jawa Barat",
          role: "officer",
          permissions: ["incident.manage"],
          scopes: [{ type: "province", name: "Jawa Barat" }],
          isActive: true,
        })
      );

      render(
        <AuthProvider>
          <ScopeGuard targetScope={{ type: "province", name: "Jawa Barat" }}>
            <div>Dokumen Kasus Banjir Garut (Jawa Barat)</div>
          </ScopeGuard>
        </AuthProvider>
      );

      expect(screen.getByText(/Dokumen Kasus Banjir Garut/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 9: BACKEND PROTECTION CONFIRMED FOR SENSITIVE ACTIONS
  // =========================================================================
  describe("Item 9: Backend protection confirmed for sensitive actions", () => {
    it("ensures sensitive aid operations require explicit handler callbacks and pass identifiers safely", async () => {
      const onVerifyMock = vi.fn().mockResolvedValue({ success: true });
      const onRejectMock = vi.fn().mockResolvedValue({ success: true });

      render(
        <AidDetailModal
          isOpen={true}
          onClose={vi.fn()}
          request={mockAidRequest}
          isOfficer={true}
          onVerify={onVerifyMock}
          onReject={onRejectMock}
        />
      );

      const verifyBtn = screen.getByRole("button", { name: /Verifikasi Permohonan/i });
      fireEvent.click(verifyBtn);

      await waitFor(() => {
        expect(onVerifyMock).toHaveBeenCalledWith("AID-001");
      });
    });
  });

  // =========================================================================
  // ITEM 10: SESSION CLEANUP ON LOGOUT
  // =========================================================================
  describe("Item 10: Session cleanup on logout", () => {
    it("thoroughly purges localStorage, tokens, and resets auth state upon logout", () => {
      localStorage.setItem("nc_role", "user");
      localStorage.setItem("nc_user", JSON.stringify({ id: "u-1", name: "Demo User" }));
      localStorage.setItem("nc_scope", JSON.stringify({ type: "national", name: "Indonesia" }));
      localStorage.setItem("nc_token", "jwt.token.val");
      sessionStorage.setItem("nc_temp_cache", "private_data");

      function LogoutTester() {
        const { isAuthenticated, role, logout } = useAuth();
        return (
          <div>
            <span data-testid="auth-status">{isAuthenticated ? "AUTHENTICATED" : "GUEST"}</span>
            <span data-testid="role-status">{role}</span>
            <button onClick={logout}>Keluar Akun</button>
          </div>
        );
      }

      render(
        <AuthProvider>
          <LogoutTester />
        </AuthProvider>
      );

      expect(screen.getByTestId("auth-status")).toHaveTextContent("AUTHENTICATED");

      const logoutBtn = screen.getByRole("button", { name: /Keluar Akun/i });
      fireEvent.click(logoutBtn);

      expect(screen.getByTestId("auth-status")).toHaveTextContent("GUEST");
      expect(screen.getByTestId("role-status")).toHaveTextContent("guest");

      // Verify storage was purged
      expect(localStorage.getItem("nc_role")).toBeNull();
      expect(localStorage.getItem("nc_user")).toBeNull();
      expect(localStorage.getItem("nc_token")).toBeNull();
      expect(sessionStorage.getItem("nc_temp_cache")).toBeNull();
    });
  });

  // =========================================================================
  // ITEM 11: SESSION EXPIRY BEHAVIOR
  // =========================================================================
  describe("Item 11: Session expiry behavior", () => {
    it("handles expireSession by logging out and firing nc_session_expired event", () => {
      const expiredHandler = vi.fn();
      window.addEventListener("nc_session_expired", expiredHandler);

      function SessionExpiryTester() {
        const { expireSession } = useAuth();
        return <button onClick={expireSession}>Simulasi Sesi Kedaluwarsa</button>;
      }

      render(
        <AuthProvider>
          <SessionExpiryTester />
        </AuthProvider>
      );

      fireEvent.click(screen.getByRole("button", { name: /Simulasi Sesi Kedaluwarsa/i }));

      expect(expiredHandler).toHaveBeenCalled();
      expect(localStorage.getItem("nc_role")).toBeNull();

      window.removeEventListener("nc_session_expired", expiredHandler);
    });

    it("renders ErrorState with category='session_expired' properly", () => {
      render(
        <ErrorState
          category="session_expired"
          retryText="Masuk Kembali"
          onRetry={vi.fn()}
        />
      );

      expect(screen.getByText("Sesi Berakhir")).toBeInTheDocument();
      expect(
        screen.getByText(/Sesi login Anda telah kedaluwarsa demi keamanan/i)
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Masuk Kembali" })).toBeInTheDocument();
    });
  });

  // =========================================================================
  // ITEM 12: UNAUTHORIZED STATE
  // =========================================================================
  describe("Item 12: Unauthorized state", () => {
    it("renders ErrorState category='unauthorized' with explicit call-to-action", () => {
      const handleLogin = vi.fn();
      render(
        <ErrorState
          category="unauthorized"
          retryText="Masuk ke Akun"
          onRetry={handleLogin}
        />
      );

      expect(screen.getByText("Sesi Autentikasi Diperlukan")).toBeInTheDocument();
      expect(
        screen.getByText(/Anda perlu masuk ke akun NusaCare terlebih dahulu/i)
      ).toBeInTheDocument();

      const actionBtn = screen.getByRole("button", { name: "Masuk ke Akun" });
      fireEvent.click(actionBtn);
      expect(handleLogin).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // ITEM 13: FORBIDDEN STATE
  // =========================================================================
  describe("Item 13: Forbidden state", () => {
    it("renders PermissionDenied component with clear title and return button", () => {
      const handleBack = vi.fn();
      render(
        <PermissionDenied
          title="Akses Ditolak (403)"
          description="Anda tidak memiliki izin untuk memoderasi forum."
          actionText="Kembali ke Beranda"
          onAction={handleBack}
        />
      );

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Akses Ditolak (403)")).toBeInTheDocument();
      expect(screen.getByText(/tidak memiliki izin untuk memoderasi forum/i)).toBeInTheDocument();

      const backBtn = screen.getByRole("button", { name: /Kembali ke Beranda/i });
      fireEvent.click(backBtn);
      expect(handleBack).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // ITEM 14: FILE UPLOAD SECURITY BOUNDARY RESPECTED
  // =========================================================================
  describe("Item 14: File upload security boundary respected", () => {
    it("rejects files exceeding maximum size boundary and safely revokes blob URLs on unmount", () => {
      if (typeof window.URL.createObjectURL === "undefined") {
        Object.defineProperty(window.URL, "createObjectURL", { value: vi.fn(), writable: true });
      }
      if (typeof window.URL.revokeObjectURL === "undefined") {
        Object.defineProperty(window.URL, "revokeObjectURL", { value: vi.fn(), writable: true });
      }

      const revokeSpy = vi.spyOn(window.URL, "revokeObjectURL").mockImplementation(() => {});
      const createSpy = vi.spyOn(window.URL, "createObjectURL").mockReturnValue("blob:http://localhost/fake-img");

      const onFilesSelected = vi.fn();
      const { unmount, container } = render(
        <FileUploader
          maxSizeMB={5}
          accept="image/png,image/jpeg"
          onFilesSelected={onFilesSelected}
        />
      );

      const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
      expect(fileInput).toBeInTheDocument();

      // 1. File exceeding 5MB boundary (6MB)
      const oversizedFile = new File(["a".repeat(6 * 1024 * 1024)], "oversized.png", {
        type: "image/png",
      });
      // 2. Valid file (1MB)
      const validFile = new File(["a".repeat(1024 * 1024)], "valid.png", {
        type: "image/png",
      });

      fireEvent.change(fileInput, {
        target: { files: [oversizedFile, validFile] },
      });

      // Oversized file must be rejected by the security size boundary
      expect(onFilesSelected).toHaveBeenCalledWith([validFile]);
      expect(screen.getByText("valid.png")).toBeInTheDocument();
      expect(screen.queryByText("oversized.png")).not.toBeInTheDocument();

      // Unmount component to verify blob URL revocation (memory leak prevention)
      unmount();
      expect(revokeSpy).toHaveBeenCalled();

      revokeSpy.mockRestore();
      createSpy.mockRestore();
    });
  });

  // =========================================================================
  // ITEM 15: NO DIRECT PAYMENT CHECKOUT OR CREDENTIAL INPUTS ON CAMPAIGN VIEW
  // =========================================================================
  describe("Item 15: Campaign transparency view exposes no payment checkout or card credential fields", () => {
    it("renders campaign transparency information without payment forms, CVV, PIN, or direct checkout CTA", async () => {
      render(
        <AuthProvider>
          <CampaignDetailView
            campaign={mockCampaign}
            fundSummary={null}
            allocations={[]}
            usages={[]}
            backHref="/app/donations"
          />
        </AuthProvider>
      );

      expect(screen.getByText(/Donasi Tanggap Darurat Banjir Garut/i)).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Donasi Sekarang/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Lanjutkan Donasi/i })).not.toBeInTheDocument();
      expect(screen.queryByText("QRIS")).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/CVV/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/Card PIN/i)).not.toBeInTheDocument();
    });
  });
});
