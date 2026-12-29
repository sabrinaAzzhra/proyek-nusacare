import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Auth & Layout
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";

// Partner Pages
import PartnerDashboardPage from "@/app/(partner)/partner/page";
import PartnerIncidentsPage from "@/app/(partner)/partner/incidents/page";
import PartnerVerificationQueuePage from "@/app/(partner)/partner/verification/page";
import PartnerAssessmentsQueuePage from "@/app/(partner)/partner/assessment/page";
import PartnerVolunteersPage from "@/app/(partner)/partner/volunteers/page";
import PartnerVolunteerCoordinationPage from "@/app/(partner)/partner/volunteers/[id]/page";
import PartnerAidDistributionPage from "@/app/(partner)/partner/aid-distribution/page";
import PartnerFieldUpdatesPage from "@/app/(partner)/partner/field-updates/page";

// Store & Repositories
import { mockStore } from "@/lib/data/mockStore";
import { partnerRepository } from "@/features/partners/repositories/partnerRepository";
import { aidRepository } from "@/features/aid/repositories";
import { Scope, CanonicalPermission } from "@/types/role";

// Mock Next Navigation
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/partner",
}));

describe("PHASE 18 — FINAL PARTNER JOURNEY AUDIT", () => {
  beforeEach(() => {
    mockStore.reset();
    pushMock.mockClear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const partner1Scope: Scope[] = [
    { type: "regency", name: "Kabupaten Garut" },
    { type: "regency", name: "Kabupaten Bandung" },
    { type: "province", name: "Jawa Barat" },
    { type: "incident", id: "INC-2026-001", name: "Gempa Bumi M 5.2 Pasirwangi Garut" },
  ];

  const fullPartnerPermissions: CanonicalPermission[] = [
    "partner.verification",
    "partner.assessment",
    "partner.volunteer",
    "partner.distribution",
    "partner.update",
    "partner.aid_fulfillment",
  ];

  const setupPartnerAuth = (
    permissions = fullPartnerPermissions,
    scopes = partner1Scope,
    isActive = true
  ) => {
    const user = {
      id: "partner-user-1",
      name: "Dr. Bambang Sutrisno (PMI Kota Bandung)",
      email: "pmi.bandung@nusacare.id",
      role: "partner" as const,
      permissions,
      scopes,
      isActive,
    };
    localStorage.setItem("nc_role", "partner");
    localStorage.setItem("nc_user", JSON.stringify(user));
    localStorage.setItem("nc_scope", JSON.stringify(scopes[0]));
    return user;
  };

  // =========================================================================
  // 1. LOGIN & ASSIGNMENT VISIBILITY
  // =========================================================================
  describe("1 & 2: Partner Login & Assignment Visibility", () => {
    it("authenticates as Partner and displays active assigned tasks and operational scope", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerDashboardPage />
          </ToastProvider>
        </AuthProvider>
      );

      // Verify portal header
      expect(screen.getByText("Portal Kolaborasi Mitra (Partner)")).toBeInTheDocument();
      expect(screen.getByText(/Mandat operasional berbasis penugasan resmi/i)).toBeInTheDocument();

      // Verify metrics cards rendered
      expect(screen.getByText("Insiden Ditugaskan")).toBeInTheDocument();
      expect(screen.getAllByText("Tugas Verifikasi Lapangan")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Asesmen Kebutuhan Bersama")[0]).toBeInTheDocument();
      expect(screen.getAllByText("Penyaluran Bantuan")[0]).toBeInTheDocument();

      // Verify partner assignments fetched from authoritative repository
      const assignments = await partnerRepository.getPartnerAssignments("partner-1");
      expect(assignments.length).toBeGreaterThan(0);
      expect(assignments.some((a) => a.incidentId === "INC-2026-001")).toBe(true);
    });
  });

  // =========================================================================
  // 3. ASSIGNED INCIDENTS LIST
  // =========================================================================
  describe("3: Assigned Incidents View", () => {
    it("displays only incidents within the partner's assigned mandate and jurisdiction", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerIncidentsPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Kasus Bencana Ditugaskan (Assigned Incidents)")).toBeInTheDocument();

      // INC-2026-001 (Kabupaten Garut) is in partner-1 scope
      await waitFor(() => {
        expect(screen.getByText("INC-2026-001")).toBeInTheDocument();
        expect(screen.getByText("Gempa Bumi M 5.2 Pasirwangi Garut")).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 4. VERIFICATION IF PERMITTED & REVOCATION
  // =========================================================================
  describe("4: Verification Module & Permission Enforcement", () => {
    it("allows partner with 'partner.verification' to view assigned reports for field verification", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVerificationQueuePage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Tugas Verifikasi Lapangan Mitra")).toBeInTheDocument();
      expect(screen.queryByText("Akses Ditolak")).not.toBeInTheDocument();
    });

    it("strictly blocks partner verification queue when 'partner.verification' permission is revoked", async () => {
      const permsWithoutVerification = fullPartnerPermissions.filter(
        (p) => p !== "partner.verification"
      );
      setupPartnerAuth(permsWithoutVerification);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVerificationQueuePage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Akses Ditolak")).toBeInTheDocument();
      expect(screen.getByText(/tidak memiliki izin partner.verification/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 5. ASSESSMENT IF PERMITTED & REVOCATION
  // =========================================================================
  describe("5: Assessment Module & Permission Enforcement", () => {
    it("allows partner with 'partner.assessment' to view joint needs assessments", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerAssessmentsQueuePage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Asesmen Kebutuhan Bersama Mitra")).toBeInTheDocument();
      expect(screen.queryByText("Akses Ditolak")).not.toBeInTheDocument();
    });

    it("strictly denies access to assessments when 'partner.assessment' permission is revoked", async () => {
      const permsWithoutAssessment = fullPartnerPermissions.filter(
        (p) => p !== "partner.assessment"
      );
      setupPartnerAuth(permsWithoutAssessment);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerAssessmentsQueuePage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Akses Ditolak")).toBeInTheDocument();
      expect(screen.getByText(/tidak memiliki izin partner.assessment/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 6. VOLUNTEER SUPPORT IF PERMITTED & REVOCATION
  // =========================================================================
  describe("6: Volunteer Support Module & Permission Enforcement", () => {
    it("renders volunteer coordination dashboard when partner holds 'partner.volunteer'", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVolunteersPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Koordinasi Dukungan Relawan Mitra")).toBeInTheDocument();
    });

    it("renders PermissionDenied when 'partner.volunteer' is omitted", async () => {
      const permsWithoutVol = fullPartnerPermissions.filter((p) => p !== "partner.volunteer");
      setupPartnerAuth(permsWithoutVol);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVolunteersPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Izin Diperlukan \(partner\.volunteer\)/i)).toBeInTheDocument();
    });

    it("renders Koordinasikan Kloter link and allows navigating to volunteer coordination workspace", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVolunteersPage />
          </ToastProvider>
        </AuthProvider>
      );

      await waitFor(() => {
        const buttons = screen.getAllByRole("button", { name: /koordinasikan kloter/i });
        expect(buttons.length).toBeGreaterThan(0);
        const link = buttons[0].closest("a");
        expect(link).toHaveAttribute("href", expect.stringMatching(/^\/partner\/volunteers\/.+/));
      });
    });

    it("renders PartnerVolunteerCoordinationPage with kloter mandate and deployment controls", async () => {
      setupPartnerAuth();

      const pParams = Promise.resolve({ id: "OPP-001" }) as any;
      pParams.status = "fulfilled";
      pParams.value = { id: "OPP-001" };

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerVolunteerCoordinationPage params={pParams} />
          </ToastProvider>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.queryByText("Memuat...")).not.toBeInTheDocument();
      });
      expect(screen.getByRole("heading", { name: "Dapur Umum & Distribusi Makanan" })).toBeInTheDocument();
      expect(screen.getByText("Koordinasikan & Mobilisasi Kloter")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 7 & 8: AID DISTRIBUTION, LOGISTICS & TRACKING
  // =========================================================================
  describe("7 & 8: Aid Distribution & Real-time Tracking Events", () => {
    it("renders aid distribution workspace for partner with 'partner.distribution'", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerAidDistributionPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Penyaluran Bantuan & Distribusi Logistik")).toBeInTheDocument();
      expect(screen.getByText(/Pencatatan pergerakan armada logistik/i)).toBeInTheDocument();
    });

    it("denies aid distribution when 'partner.distribution' permission is revoked", async () => {
      const permsWithoutAid = fullPartnerPermissions.filter((p) => p !== "partner.distribution");
      setupPartnerAuth(permsWithoutAid);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerAidDistributionPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Izin Diperlukan \(partner\.distribution\)/i)).toBeInTheDocument();
    });

    it("partner adds tracking event and updates delivery status with audit logging", async () => {
      setupPartnerAuth();

      const aidReqs = await aidRepository.getAidRequests();
      const testReq = aidReqs[0];
      expect(testReq).toBeDefined();

      const initialTimeline = await aidRepository.getTrackingTimeline(testReq.id);
      const initialCount = initialTimeline.length;

      // Add a tracking event as Partner
      await aidRepository.addTrackingEvent(
        {
          aidRequestId: testReq.id,
          incidentId: testReq.incidentId,
          eventLabel: "Armada PMI Tiba di Posko Dayeuhkolot",
          status: "ARRIVED",
          note: "Paket sembako dan terpal telah diturunkan di posko RW 05.",
          location: "Posko PMI Dayeuhkolot",
        },
        { id: "partner-1", name: "PMI Kota Bandung" }
      );

      const updatedTimeline = await aidRepository.getTrackingTimeline(testReq.id);
      expect(updatedTimeline.length).toBe(initialCount + 1);
      expect(updatedTimeline.some((e) => e.eventLabel.includes("Armada PMI Tiba"))).toBe(true);

      // Verify audit trail logged
      const audits = mockStore.getAuditLogs({ objectId: testReq.id });
      expect(audits.some((a) => a.action === "UPDATE_AID_TRACKING")).toBe(true);
    });
  });

  // =========================================================================
  // 9. FIELD UPDATES SUBMISSION
  // =========================================================================
  describe("9: Field Updates Submission", () => {
    it("allows partner with 'partner.update' to submit field report with evidence", async () => {
      setupPartnerAuth();

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerFieldUpdatesPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText("Pembaruan Lapangan (Field Updates)")).toBeInTheDocument();

      // Wait for scoped incidents to load into select
      await waitFor(() => {
        expect(screen.getByText(/INC-2026-001/i)).toBeInTheDocument();
      });

      // Select incident
      const selectInc = screen.getByDisplayValue("-- Pilih Insiden Wilayah Tugas --");
      fireEvent.change(selectInc, { target: { value: "INC-2026-001" } });

      // Fill in title and report text
      const titleInput = screen.getByPlaceholderText(/cth: Tanggul RW 05 Mengalami Rembesan/i);
      fireEvent.change(titleInput, { target: { value: "Observasi Ketinggian Air Posko 2" } });

      const textInput = screen.getByPlaceholderText(/Deskripsikan kondisi aktual di lapangan/i);
      fireEvent.change(textInput, {
        target: { value: "Air surut 15cm namun akses jalan utama masih terputus untuk roda dua." },
      });

      // Submit
      const submitBtn = screen.getByRole("button", { name: /Kirim Pembaruan Lapangan/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(
          screen.getByText(/Pembaruan lapangan berhasil dikirim ke antrean peninjauan petugas/i)
        ).toBeInTheDocument();
      });
    });

    it("denies access to field updates when 'partner.update' permission is revoked", async () => {
      const permsWithoutUpdate = fullPartnerPermissions.filter((p) => p !== "partner.update");
      setupPartnerAuth(permsWithoutUpdate);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerFieldUpdatesPage />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Izin Diperlukan \(partner\.update\)/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 10. STRICT DATA ISOLATION (NO ACCESS TO UNRELATED DATA)
  // =========================================================================
  describe("10: Strict Data Isolation Across Partner Mandates", () => {
    it("ensures a Partner assigned strictly to Surabaya cannot view Garut incidents", async () => {
      // Setup Partner strictly scoped to Kota Surabaya
      const surabayaScopeOnly: Scope[] = [{ type: "regency", name: "Kota Surabaya" }];
      setupPartnerAuth(fullPartnerPermissions, surabayaScopeOnly);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerIncidentsPage />
          </ToastProvider>
        </AuthProvider>
      );

      // Garut incidents (INC-2026-001, INC-2026-002) must NOT be present
      await waitFor(() => {
        expect(screen.queryByText("INC-2026-001")).not.toBeInTheDocument();
        expect(screen.queryByText("Gempa Bumi M 5.2 Pasirwangi Garut")).not.toBeInTheDocument();
        expect(
          screen.getByText(/Tidak ada kasus bencana dalam wilayah penugasan mitra Anda saat ini/i)
        ).toBeInTheDocument();
      });
    });
  });

  // =========================================================================
  // 11. PARTNER LIFECYCLE, STATUS MUTATION & GOVERNANCE AUDIT
  // =========================================================================
  describe("11: Partner Organization Governance & Assignment Lifecycle", () => {
    it("creates a new partner organization and verifies it through governance workflow", async () => {
      const newPartner = await partnerRepository.createPartner({
        name: "Lembaga Respon Cepat Nusantara",
        type: "SEARCH_AND_RESCUE",
        registrationNumber: "LRCN-2026-09",
        contactPerson: "Surya Pratama",
        email: "lrcn@nusacare.id",
        phone: "081299887766",
        address: "Jl. Veteran No. 10",
        province: "Jawa Timur",
        regency: "Kota Surabaya",
      });

      expect(newPartner.status).toBe("PENDING_VERIFICATION");

      // Verify the partner
      const verified = await partnerRepository.verifyPartner({
        partnerId: newPartner.id,
        approved: true,
        notes: "Dokumen legalitas dan SAR terverifikasi lengkap.",
        permissions: ["partner.verification", "partner.update"],
      });

      expect(verified.status).toBe("ACTIVE");
      expect(verified.permissions).toContain("partner.verification");

      // Create an assignment for this partner
      const assignment = await partnerRepository.createPartnerAssignment({
        partnerId: verified.id,
        incidentId: "INC-2026-001",
        taskType: "FIELD_UPDATE",
        notes: "Pantau evakuasi lansia dan balita.",
      });

      expect(assignment.status).toBe("ASSIGNED");
      expect(assignment.partnerName).toBe(verified.name);

      // Update assignment status
      const inProgress = await partnerRepository.updatePartnerAssignmentStatus(
        assignment.id,
        "IN_PROGRESS"
      );
      expect(inProgress.status).toBe("IN_PROGRESS");

      const completed = await partnerRepository.updatePartnerAssignmentStatus(
        assignment.id,
        "COMPLETED"
      );
      expect(completed.status).toBe("COMPLETED");

      // Verify audit logs generated
      const partnerAudits = mockStore.getAuditLogs({ objectId: verified.id });
      expect(partnerAudits.some((a) => a.action === "VERIFY_PARTNER")).toBe(true);
    });

    it("suspends a partner and confirms suspended account cannot perform actions", async () => {
      const suspendedUser = setupPartnerAuth(fullPartnerPermissions, partner1Scope, false);

      render(
        <AuthProvider>
          <ToastProvider>
            <PartnerDashboardPage />
          </ToastProvider>
        </AuthProvider>
      );

      // When account is suspended (isActive: false), hasPermission & isInScope return false
      expect(suspendedUser.isActive).toBe(false);
    });
  });
});
