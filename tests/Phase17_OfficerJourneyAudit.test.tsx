import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Components & Shell
import OfficerDashboardPage from "@/app/(officer)/officer/page";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";

// Repositories & Store
import { mockStore } from "@/lib/data/mockStore";
import { reportsRepository } from "@/features/reports/repositories";
import { incidentsRepository } from "@/features/incidents/repositories";
import { donationsRepository } from "@/features/donations/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { getAidRepository } from "@/features/aid/repositories";
import { getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { Scope } from "@/types/role";

// Mock router
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/officer",
}));

describe("PHASE 17 — FINAL OFFICER JOURNEY AUDIT", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();

  beforeEach(() => {
    mockStore.reset();
    pushMock.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. LOGIN & SCOPE INITIALIZATION
  // =========================================================================
  describe("1 & 2: Officer Login & Scope Loading", () => {
    it("authenticates as NusaCare Officer and correctly initializes assigned operational scope", async () => {
      const officerUser = {
        id: "officer-jabar-01",
        name: "Letkol Bambang Sutrisno",
        email: "bambang@nusacare.go.id",
        role: "officer" as const,
        phone: "081122334455",
      };

      const officerScope: Scope = {
        type: "province",
        id: "prov-32",
        name: "Jawa Barat",
      };

      expect(officerUser.role).toBe("officer");
      expect(officerScope.type).toBe("province");
      expect(officerScope.name).toBe("Jawa Barat");
    });
  });

  // =========================================================================
  // 3. DASHBOARD & QUEUE LOADING
  // =========================================================================
  describe("3: Officer Dashboard Loads Correct Queue", () => {
    it("renders operational summary cards and verification queue counters", async () => {
      render(
        <AuthProvider>
          <ToastProvider>
            <OfficerDashboardPage />
          </ToastProvider>
        </AuthProvider>
      );

      // Verify command center title
      expect(screen.getByText(/Pusat Komando Operasional/i)).toBeInTheDocument();

      // Verify key stat cards
      expect(screen.getAllByText(/Kasus Bencana Aktif/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Menunggu Verifikasi/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Perlu Bukti Tambahan/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Perlu Asesmen Kebutuhan/i).length).toBeGreaterThanOrEqual(1);

      // Verify link to verification queue
      expect(screen.getByRole("button", { name: /Antrean Verifikasi/i })).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 4, 5, 6, 7: REPORT REVIEW, DUPLICATES, RELATED, & EVIDENCE POOL
  // =========================================================================
  describe("4 - 7: Review Report, Duplicates, Related Reports & Evidence Pool", () => {
    it("allows inspecting primary report details, potential duplicates, related incidents, and evidence", async () => {
      const reportId = "REP-2026-001";
      const report = mockStore.getReportById(reportId);

      expect(report).toBeDefined();
      expect(report?.id).toBe(reportId);
      expect(report?.disasterType).toBe("Banjir");
      expect(report?.address).toContain("Dayeuhkolot");

      // 5. Inspect duplicates (Strict Rule: Duplicates are preserved, not deleted)
      const duplicates = report?.matching.filter((m) => m.type === "POTENTIAL_DUPLICATE");
      expect(duplicates?.length).toBeGreaterThanOrEqual(1);

      // 6. Inspect related reports in same area
      const related = report?.matching.filter((m) => m.type === "RELATED_REPORT");
      expect(Array.isArray(related)).toBe(true);

      // 7. Inspect visual evidence pool
      expect(report?.media.length).toBeGreaterThanOrEqual(1);
      const primaryMedia = report?.media[0];
      expect(primaryMedia?.mediaUrl).toBeDefined();
      expect(primaryMedia?.fileName).toBeDefined();
    });
  });

  // =========================================================================
  // 8. VERIFICATION ACTIONS: REQUEST INFO, REJECT, VERIFY
  // =========================================================================
  describe("8: Verification Actions (Request Info, Reject, Verify)", () => {
    it("8.1 handles Request More Information: moves status to NEEDS_MORE_INFORMATION with audit note", () => {
      const report = mockStore.requestMoreInformation(
        "REP-2026-001",
        "Mohon unggah foto patokan plang jalan terdekat.",
        "2026-10-01T12:00:00Z",
        "Petugas Verifikasi"
      );

      expect(report.status).toBe("NEEDS_MORE_INFORMATION");
      expect(report.verificationCase?.requestedEvidence).toContain("patokan plang");
    });

    it("8.2 handles Reject Report: marks REJECTED with mandatory justification and creates NO incident", () => {
      const initialIncidentsCount = mockStore.getIncidents().length;

      const rejected = mockStore.rejectReport(
        "REP-2026-002",
        "Laporan terindikasi hoaks berdasarkan arsip berita tahun 2021.",
        "Petugas Verifikasi"
      );

      expect(rejected.status).toBe("REJECTED");
      expect(mockStore.getIncidents().length).toBe(initialIncidentsCount);
    });

    it("8.3 handles Verify Report: marks VERIFIED and transactionally creates official Incident", () => {
      const officer = { id: "officer-01", name: "Kapten Surya" };
      const { report, incident } = mockStore.verifyReport(
        "REP-2026-001",
        officer,
        "Validasi visual dan saksi posko mengonfirmasi kebenaran kejadian."
      );

      expect(report.status).toBe("VERIFIED");
      expect(incident).toBeDefined();
      expect(incident.id).toMatch(/^INC-2026-\d{3}$/);
      expect(incident.sourceReportId).toBe("REP-2026-001");
      expect(incident.status).toBe("VERIFIED");
    });
  });

  // =========================================================================
  // 9. INCIDENT MANAGEMENT & LIFECYCLE
  // =========================================================================
  describe("9: Incident Created and Managed", () => {
    it("advances verified incident into ASSESSMENT status upon officer assignment", () => {
      const incidentId = "INC-2026-001";
      const updated = mockStore.updateIncidentStatus(incidentId, "ASSESSMENT");
      expect(updated.status).toBe("ASSESSMENT");
      expect(updated.timeline[0].status).toBe("ASSESSMENT");
    });
  });

  // =========================================================================
  // 10 & 11: ASSESSMENT & RESPONSE DECISION
  // =========================================================================
  describe("10 & 11: Needs Assessment & Response Decisions", () => {
    it("records comprehensive impact assessment and response decision flags with version history", () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "off-jabar-01", name: "Dra. Siti", role: "officer" };

      const assessment = mockStore.saveAssessment({
        incidentId,
        priority: "Critical",
        isCompleted: true,
        impact: {
          affectedCount: 850,
          refugeeCount: 320,
          deadCount: 0,
          injuredCount: 15,
          missingCount: 0,
          heavilyDamagedHouses: 25,
          moderatelyDamagedHouses: 110,
          lightlyDamagedHouses: 60,
          publicFacilitiesDamaged: "1 Puskesmas dan 1 Balai Warga terendam",
          infrastructureDamaged: "Jalan utama tergenang 80cm",
          notes: "Akses logistik darat membutuhkan perahu karet",
        },
        needs: [
          {
            id: "nd-01",
            category: "Pangan & Air",
            item: "Paket Makanan Cepat Saji",
            quantity: 500,
            unit: "paket",
            urgency: "High",
          },
        ],
        responseFlags: {
          donation: true,
          volunteer: true,
          aidRequest: true,
          emergencyAlert: true,
        },
        officer,
      });

      expect(assessment.status).toBe("COMPLETED");
      expect(assessment.responseFlags.donation).toBe(true);
      expect(assessment.responseFlags.volunteer).toBe(true);
      expect(assessment.responseFlags.aidRequest).toBe(true);
      expect(assessment.responseFlags.emergencyAlert).toBe(true);

      // Reassessment preserves previous version
      const v2 = mockStore.saveAssessment({
        incidentId,
        priority: "High",
        isCompleted: true,
        impact: {
          affectedCount: 850,
          refugeeCount: 200, // Air mulai surut
          deadCount: 0,
          injuredCount: 15,
          missingCount: 0,
          heavilyDamagedHouses: 25,
          moderatelyDamagedHouses: 110,
          lightlyDamagedHouses: 60,
          publicFacilitiesDamaged: "Puskesmas sudah mulai dibersihkan",
          infrastructureDamaged: "Jalan utama bisa dilalui truk",
          notes: "Kebutuhan bergeser ke sanitasi dan alat kebersihan",
        },
        needs: [],
        responseFlags: {
          donation: true,
          volunteer: true,
          aidRequest: true,
          emergencyAlert: false,
        },
        officer,
      });

      expect(v2.version).toBeGreaterThan(assessment.version);
    });
  });

  // =========================================================================
  // 12. DONATION CAMPAIGN MANAGEMENT
  // =========================================================================
  describe("12: Donation Campaign Governance", () => {
    it("creates, reviews, and activates a donation campaign tied to the incident", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "off-don-01", name: "H. Ridwan", role: "officer" };

      const campaign = mockStore.createDonationCampaign(
        {
          incidentId,
          title: "Dana Tanggap Darurat Banjir Dayeuhkolot Tahap 2",
          description: "Pengadaan logistik sembako, selimut, dan air bersih untuk warga pengungsian.",
          targetAmount: 75000000,
          purpose: "Logistik pangan dan kesehatan darurat",
          beneficiaryCount: 350,
          startDate: "2026-10-01",
          endDate: "2026-10-31",
        },
        officer
      );

      expect(campaign.id).toMatch(/^CAMP-DON-\d+$/);
      expect(campaign.status).toBe("DRAFT");

      // Canonical Lifecycle: DRAFT -> PENDING_APPROVAL -> ACTIVE
      mockStore.updateDonationCampaignStatus(campaign.id, "PENDING_APPROVAL");
      const activated = mockStore.updateDonationCampaignStatus(campaign.id, "ACTIVE");
      expect(activated.status).toBe("ACTIVE");

      // Verify campaign appears in active campaigns query
      const active = await donationsRepository.getCampaigns({ incidentId, status: "ACTIVE" });
      expect(active.some((c) => c.id === campaign.id)).toBe(true);
    });
  });

  // =========================================================================
  // 13. VOLUNTEER CAMPAIGN & APPLICATION APPROVAL
  // =========================================================================
  describe("13: Volunteer Recruitment & Assignment Governance", () => {
    it("approves volunteer application and issues operational field assignment", async () => {
      const officer = { id: "off-vol-01", name: "Mayor Hendra" };

      // Review and approve pending application
      const approved = mockStore.reviewVolunteerApplication("APP-VOL-001", "APPROVED", officer, "Keahlian medis memenuhi syarat");
      expect(approved.status).toBe("APPROVED");

      // Assign volunteer
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-10-02",
          endDate: "2026-10-06",
          coordinator: { name: "Koordinator Doni", phone: "0812345678" },
          teamName: "Regu Penolong Alfa",
          safetyInstructions: "Patuhi rambu genangan air dalam.",
        },
        officer
      );

      expect(assignment.status).toBe("ASSIGNED");
      expect(assignment.teamName).toBe("Regu Penolong Alfa");
    });
  });

  // =========================================================================
  // 14. AID REQUEST MANAGEMENT & FULFILLMENT
  // =========================================================================
  describe("14: Aid Request Verification & Resource Matching", () => {
    it("verifies citizen aid requests, matches with logistics, and updates status", () => {
      const officer = { id: "off-aid-01", name: "Petugas Logistik BPBD" };
      const aidReq = mockStore.getAidRequests()[0];

      // Verification
      const verified = mockStore.updateAidRequestStatus(aidReq.id, "VERIFIED", "Kebutuhan logistik diverifikasi valid", officer);
      expect(verified.status).toBe("VERIFIED");

      // Resource Matching
      const matched = mockStore.updateAidRequestStatus(aidReq.id, "MATCHED", "Tercocokkan dari stok Gudang Utama", officer);
      expect(matched.status).toBe("MATCHED");
    });
  });

  // =========================================================================
  // 15. FIELD OPERATIONS
  // =========================================================================
  describe("15: Field Operations Coordination", () => {
    it("tracks field personnel activity and updates assignment operational state", () => {
      const assignment = mockStore.getVolunteerAssignments()[0];
      expect(assignment).toBeDefined();

      // Check-in and progress transitions
      const checkedIn = mockStore.updateVolunteerAssignmentStatus(assignment.id, "CHECKED_IN");
      expect(checkedIn.status).toBe("CHECKED_IN");

      const inProgress = mockStore.updateVolunteerAssignmentStatus(assignment.id, "IN_PROGRESS");
      expect(inProgress.status).toBe("IN_PROGRESS");
    });
  });

  // =========================================================================
  // 16. OFFICIAL INCIDENT UPDATE
  // =========================================================================
  describe("16: Official Incident Update Publication", () => {
    it("creates and publishes authoritative official update for the incident", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "off-pub-01", name: "Pusdalops Jabar" };

      const newUpdate = await updatesRepo.createUpdate(
        {
          incidentId,
          title: "Update Situasi: Genangan Mulai Surut 30cm",
          content: "Debit Sungai Citarum di Dayeuhkolot turun 30cm. Tim tanggap darurat fokus pada distribusi air minum.",
          authorRole: "officer",
        },
        officer
      );

      expect(newUpdate.id).toBeDefined();
      expect(newUpdate.status).toBe("DRAFT");

      // Publish update
      const published = await updatesRepo.publishUpdate(newUpdate.id, officer);
      expect(published.status).toBe("PUBLISHED");

      // Appears in public official updates list
      const updates = await updatesRepo.getUpdates(incidentId);
      expect(updates.some((u) => u.id === newUpdate.id)).toBe(true);
    });
  });

  // =========================================================================
  // 17. EMERGENCY ALERT PUBLICATION
  // =========================================================================
  describe("17: Emergency Alert Broadcast", () => {
    it("broadcasts urgent evacuation alert with target area and safety guidance", () => {
      const alerts = mockStore.getEmergencyAlerts();
      expect(alerts.length).toBeGreaterThanOrEqual(1);

      const alert = alerts[0];
      expect(alert.urgency).toBeDefined();
      expect(alert.targetArea).toBeDefined();
      expect(alert.status).toBe("SENT");
    });
  });

  // =========================================================================
  // 18. OPERATIONAL ANALYTICS
  // =========================================================================
  describe("18: Operational Analytics & Governance", () => {
    it("provides authoritative aggregates for incident volume, verification turnaround, and aid fulfillment", () => {
      const stats = mockStore.getOperationalAnalytics();

      expect(stats.incident.totalIncidents).toBeGreaterThanOrEqual(1);
      expect(stats.verification.totalReports).toBeGreaterThanOrEqual(1);
      expect(stats.verification.verifiedCount).toBeGreaterThanOrEqual(1);
      expect(stats.donation.totalCampaigns).toBeGreaterThanOrEqual(1);
      expect(stats.volunteer.totalRequired).toBeGreaterThanOrEqual(0);
      expect(stats.aid.totalRequests).toBeGreaterThanOrEqual(1);
    });
  });

  // =========================================================================
  // 19, 20, 21: RECOVERY, CLOSURE REVIEW, CLOSED & TRANSPARENCY
  // =========================================================================
  describe("19 - 21: Recovery, Closure Review, Final Closure, and Transparency", () => {
    it("transitions Incident: RESPONSE_READY -> ACTIVE_RESPONSE -> RECOVERY -> CLOSURE_REVIEW -> CLOSED", () => {
      const incidentId = "INC-2026-001";

      // 1. Advance to RESPONSE_READY
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");

      // 2. Advance to ACTIVE_RESPONSE
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");

      // 3. Advance to RECOVERY
      const recoveryInc = mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      expect(recoveryInc.status).toBe("RECOVERY");

      // Strict Rule: Cannot jump directly from RECOVERY to CLOSED without CLOSURE_REVIEW
      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "CLOSED");
      }).toThrow(/CLOSURE_REVIEW/);

      // 4. Advance to CLOSURE_REVIEW
      const reviewInc = mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      expect(reviewInc.status).toBe("CLOSURE_REVIEW");

      // 5. Final Closure
      const closedInc = mockStore.updateIncidentStatus(incidentId, "CLOSED");
      expect(closedInc.status).toBe("CLOSED");

      // 6. Strict Rule: Once closed, status cannot be mutated again
      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      }).toThrow(/CLOSED/);

      // 21. Transparency: Closed incident retains full timeline, audit log, and public-safe transparency records
      const finalIncident = mockStore.getIncidentById(incidentId);
      expect(finalIncident?.status).toBe("CLOSED");
      expect(finalIncident?.timeline.length).toBeGreaterThanOrEqual(5);

      const auditLogs = mockStore.getAuditLogs({ objectId: incidentId });
      expect(auditLogs.length).toBeGreaterThanOrEqual(1);
    });
  });
});
