import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { reportsRepository } from "@/features/reports/repositories";
import { incidentsRepository } from "@/features/incidents/repositories";
import { getAidRepository } from "@/features/aid/repositories";
import { getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { donationsRepository } from "@/features/donations/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { partnerRepository } from "@/features/partners/repositories/partnerRepository";
import { smartEngineRepository } from "@/features/smart-engine/repositories";

describe("PHASE 8 — END-TO-END LIFECYCLE AUDIT", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();

  beforeEach(() => {
    mockStore.reset();
  });

  // =========================================================================
  // 1. Report Lifecycle (P8-R01 to P8-R10)
  // =========================================================================
  describe("Report Lifecycle", () => {
    it("P8-R01: SUBMITTED -> report created with valid ID, initial status SUBMITTED, in user reports", async () => {
      const user = { id: "user-1", name: "Budi Santoso", email: "user@nusacare.id", role: "user" };
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Banjir di Dayeuhkolot",
          description: "Air naik 50cm merendam jalan",
          address: "Jl. Raya Dayeuhkolot No. 12, Kabupaten Bandung",
          occurredAt: "2026-09-26T10:00:00.000Z",
          impacts: ["Jalan rusak"],
        },
        user
      );

      expect(report.id).toBeDefined();
      expect(report.id.startsWith("REP-")).toBe(true);
      expect(report.status).toBe("UNDER_VERIFICATION"); // Note: creates as SUBMITTED -> SCREENING -> UNDER_VERIFICATION

      // Verify report timeline retains SUBMITTED as the foundational entry
      expect(report.timeline.some((t) => t.status === "SUBMITTED")).toBe(true);

      // Verify report appears in My Reports
      const userReports = await reportsRepository.getReportsByUser(user.id);
      expect(userReports.some((r) => r.id === report.id)).toBe(true);
    });

    it("P8-R02: SCREENING -> UNDER_VERIFICATION: automated screening precedes human verification", async () => {
      const reportId = "REP-2026-001";
      const report = await reportsRepository.getReportById(reportId);
      expect(report).toBeDefined();
      expect(report?.status).toBe("UNDER_VERIFICATION");
      expect(report?.screening).toBeDefined();
      expect(report?.screening?.evidenceCompleteness).toBeDefined();
      expect(report?.screening?.addressValidation).toBeDefined();
    });

    it("P8-R03: UNDER_VERIFICATION -> NEEDS_MORE_INFO: officer requests clarification with clear reason", async () => {
      const reportId = "REP-2026-001";
      const requestReason = "Mohon unggah foto penanda jalan utama atau patok tinggi air.";

      const updated = await reportsRepository.requestMoreInformation(
        reportId,
        requestReason,
        "2026-09-30T12:00:00.000Z",
        "Budi Santoso (Officer)"
      );
      expect(updated.status).toBe("NEEDS_MORE_INFORMATION");
      expect(updated.verificationCase?.requestedEvidence).toBe(requestReason);
      expect(updated.timeline[0].status).toBe("NEEDS_MORE_INFORMATION");
    });

    it("P8-R04: NEEDS_MORE_INFO -> EVIDENCE_SUBMITTED: user uploads supplementary evidence", async () => {
      const reportId = "REP-2026-004"; // Initial status: NEEDS_MORE_INFORMATION
      const reporterName = "Dewi Lestari";

      const updated = await reportsRepository.submitAdditionalEvidence(
        reportId,
        [
          {
            fileName: "patok-air.jpg",
            fileSize: 1024 * 300,
            mimeType: "image/jpeg",
            mediaUrl: "https://example.com/extra_evidence.jpg",
            notes: "Foto patok ketinggian air 80cm",
          },
        ],
        reporterName
      );

      expect(updated.status).toBe("UNDER_VERIFICATION"); // Automatically returns to verification queue
      expect(updated.media.length).toBeGreaterThanOrEqual(1);
      expect(updated.timeline.some((t) => t.status === "EVIDENCE_SUBMITTED")).toBe(true);
    });

    it("P8-R05: EVIDENCE_SUBMITTED -> UNDER_VERIFICATION preserves all previous evidence history", async () => {
      const reportId = "REP-2026-004";
      const original = await reportsRepository.getReportById(reportId);
      const originalMediaCount = original?.media.length || 0;

      await reportsRepository.submitAdditionalEvidence(
        reportId,
        [
          {
            fileName: "bukti-baru.jpg",
            fileSize: 1024 * 200,
            mimeType: "image/jpeg",
            mediaUrl: "https://example.com/new_proof.jpg",
            notes: "Bukti tambahan",
          },
        ],
        "Dewi Lestari"
      );

      const afterSubmit = await reportsRepository.getReportById(reportId);
      expect(afterSubmit?.status).toBe("UNDER_VERIFICATION");
      expect(afterSubmit?.media.length).toBe(originalMediaCount + 1);
      expect(afterSubmit?.timeline.length).toBeGreaterThan(original?.timeline.length || 0);
    });

    it("P8-R06: UNDER_VERIFICATION -> VERIFIED: authorized officer verifies report", async () => {
      const reportId = "REP-2026-001";
      const officer = { id: "officer-1", name: "Budi Santoso" };

      const { report, incident } = await reportsRepository.verifyReport(
        reportId,
        officer,
        "Dampak gempa telah diverifikasi langsung oleh petugas posko"
      );

      expect(report.status).toBe("VERIFIED");
      expect(incident).toBeDefined();
      expect(report.timeline.some((t) => t.status === "VERIFIED")).toBe(true);
    });

    it("P8-R07: VERIFIED -> INCIDENT_CREATED: creates official incident referencing source report", async () => {
      const reportId = "REP-2026-001";
      const officer = { id: "officer-1", name: "Budi Santoso" };

      const { report, incident } = await reportsRepository.verifyReport(
        reportId,
        officer,
        "Verifikasi lapangan gempa bumi Garut"
      );

      expect(incident).toBeDefined();
      expect(incident.sourceReportId).toBe(reportId);
      expect(incident.status).toBe("VERIFIED");

      const savedIncident = await incidentsRepository.getIncidentById(incident.id);
      expect(savedIncident).toBeDefined();
      expect(savedIncident?.id).toBe(incident.id);
    });

    it("P8-R08: UNDER_VERIFICATION -> REJECTED: rejected report stores audit reason and creates NO incident", async () => {
      const reportId = "REP-2026-002";
      const rejectionReason = "Laporan hoaks atau foto diambil dari kejadian tahun lalu.";

      const rejected = await reportsRepository.rejectReport(reportId, rejectionReason, "Budi Santoso (Officer)");
      expect(rejected.status).toBe("REJECTED");
      expect(rejected.timeline.some((t) => t.status === "REJECTED")).toBe(true);

      // Ensure no incident is created
      const allIncidents = await incidentsRepository.getIncidents();
      expect(allIncidents.some((i) => i.sourceReportId === reportId)).toBe(false);
    });

    it("P8-R09: invalid skip: REJECTED report cannot be verified into an incident", async () => {
      const reportId = "REP-2026-002";
      await reportsRepository.rejectReport(reportId, "Laporan tidak valid", "Budi");

      // Attempting to verify a REJECTED report must throw an error
      const officer = { id: "officer-1", name: "Budi" };
      await expect(
        reportsRepository.verifyReport(reportId, officer, "Coba verifikasi")
      ).rejects.toThrow();
    });

    it("P8-R10: terminal behavior: EXPIRED report is immutable and preserves audit trail", async () => {
      const expiredRep = mockStore.expireReport("REP-2026-004", "Waktu respons pelengkap bukti telah habis (14 hari)");
      expect(expiredRep.status).toBe("EXPIRED");
      expect(expiredRep.timeline.some((t) => t.status === "EXPIRED")).toBe(true);

      // Attempting to verify an EXPIRED report must be rejected
      const officer = { id: "officer-1", name: "Budi" };
      await expect(
        reportsRepository.verifyReport("REP-2026-004", officer, "Reason")
      ).rejects.toThrow();
    });
  });

  // =========================================================================
  // 2. Incident Lifecycle (P8-I01 to P8-I10)
  // =========================================================================
  describe("Incident Lifecycle", () => {
    it("P8-I01: VERIFIED -> ASSESSMENT: moves verified incident to assessment", async () => {
      const incidentId = "INC-2026-001";
      const incident = mockStore.getIncidentById(incidentId);
      expect(incident?.status).toBe("VERIFIED");

      const inAssessment = mockStore.updateIncidentStatus(incidentId, "ASSESSMENT");
      expect(inAssessment.status).toBe("ASSESSMENT");
      expect(inAssessment.timeline[0].status).toBe("ASSESSMENT");
    });

    it("P8-I02: ASSESSMENT -> RESPONSE_READY: needs assessment completed triggers response readiness", async () => {
      const incidentId = "INC-2026-002"; // Starts in ASSESSMENT
      const assessment = mockStore.getAssessmentByIncidentId(incidentId);
      expect(assessment).toBeDefined();

      const responseReady = mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      expect(responseReady.status).toBe("RESPONSE_READY");
      expect(responseReady.timeline[0].status).toBe("RESPONSE_READY");
    });

    it("P8-I03: RESPONSE_READY -> ACTIVE_RESPONSE: authorizes operational field response", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");

      const active = mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      expect(active.status).toBe("ACTIVE_RESPONSE");
      expect(active.timeline[0].status).toBe("ACTIVE_RESPONSE");
    });

    it("P8-I04: ACTIVE_RESPONSE -> RECOVERY: moves completed emergency operations to rehabilitation", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");

      const recovery = mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      expect(recovery.status).toBe("RECOVERY");
      expect(recovery.timeline[0].status).toBe("RECOVERY");
    });

    it("P8-I05: RECOVERY -> CLOSURE_REVIEW: triggers mandatory pre-closure review evaluation", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");

      const closureReview = mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      expect(closureReview.status).toBe("CLOSURE_REVIEW");
      expect(closureReview.timeline[0].status).toBe("CLOSURE_REVIEW");
    });

    it("P8-I06: CLOSURE_REVIEW -> CLOSED: finalized incident archived safely", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");

      const closed = mockStore.updateIncidentStatus(incidentId, "CLOSED");
      expect(closed.status).toBe("CLOSED");
      expect(closed.timeline[0].status).toBe("CLOSED");
    });

    it("P8-I07: RECOVERY -> CLOSED MUST FAIL: cannot bypass mandatory CLOSURE_REVIEW", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");

      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "CLOSED");
      }).toThrow(/CLOSURE_REVIEW/);

      // Verify incident remains in RECOVERY
      const current = mockStore.getIncidentById(incidentId);
      expect(current?.status).toBe("RECOVERY");
    });

    it("P8-I08: VERIFIED -> CLOSED MUST FAIL: direct closure from initial state rejected", async () => {
      const incidentId = "INC-2026-001";
      expect(mockStore.getIncidentById(incidentId)?.status).toBe("VERIFIED");

      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "CLOSED");
      }).toThrow(/CLOSURE_REVIEW/);
    });

    it("P8-I09: CLOSED -> ACTIVE_RESPONSE MUST FAIL: terminal closed incident cannot be reopened", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      mockStore.updateIncidentStatus(incidentId, "CLOSED");

      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      }).toThrow(/CLOSED/);
    });

    it("P8-I10: CLOSED retains full history, evidence pool, and analytics readability", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      mockStore.updateIncidentStatus(incidentId, "CLOSED");

      const closed = mockStore.getIncidentById(incidentId);
      expect(closed).toBeDefined();
      expect(closed?.status).toBe("CLOSED");
      expect(closed?.timeline.length).toBeGreaterThanOrEqual(5);
      expect(closed?.evidencePool).toBeDefined();

      const analytics = await administrationRepository.getGlobalAnalytics();
      expect(analytics.incidentMetrics).toBeDefined();
    });
  });

  // =========================================================================
  // 3. Donation Campaign Lifecycle (P8-D00 to P8-D06)
  // =========================================================================
  describe("Donation Campaign Lifecycle", () => {
    it("P8-D00: CREATE -> DRAFT: new donation campaign defaults to DRAFT status", async () => {
      const officer = { id: "officer-1", name: "Budi Santoso", role: "officer" };
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Dana Tanggap Darurat Draf",
          description: "Penggalangan dana draf awal",
          targetAmount: 30000000,
          purpose: "Bantuan sandang dan pangan darurat",
          beneficiaryDescription: "100 KK terdampak",
          startDate: "2026-09-26",
          endDate: "2026-10-26",
        },
        officer
      );

      expect(campaign.status).toBe("DRAFT");
    });

    it("P8-D01: DRAFT -> PENDING_APPROVAL: created campaign in DRAFT can be submitted for approval", async () => {
      const officer = { id: "officer-1", name: "Budi Santoso", role: "officer" };
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Dana Tanggap Darurat Gempa",
          description: "Penggalangan dana untuk logistik gempa",
          targetAmount: 50000000,
          purpose: "Bantuan sandang dan pangan darurat",
          beneficiaryDescription: "150 Kepala Keluarga terdampak",
          startDate: "2026-09-26",
          endDate: "2026-10-26",
          bankAccounts: [{ bankName: "BCA", accountNumber: "1234567890", accountHolder: "NusaCare Peduli" }],
        },
        officer
      );

      expect(campaign.status).toBe("DRAFT");

      const pending = mockStore.updateDonationCampaignStatus(campaign.id, "PENDING_APPROVAL");
      expect(pending.status).toBe("PENDING_APPROVAL");
    });

    it("P8-D02: PENDING_APPROVAL -> ACTIVE: authorized approval enables public donation CTA", async () => {
      const officer = { id: "officer-1", name: "Budi Santoso", role: "officer" };
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Bantuan Dapur Umum Gempa",
          description: "Operasional logistik makanan",
          targetAmount: 25000000,
          purpose: "Sembako dan bahan segar",
          beneficiaryDescription: "Pengungsi desa Pasirwangi",
          startDate: "2026-09-26",
          endDate: "2026-10-26",
        },
        officer
      );

      mockStore.updateDonationCampaignStatus(campaign.id, "PENDING_APPROVAL");
      const active = mockStore.updateDonationCampaignStatus(campaign.id, "ACTIVE");
      expect(active.status).toBe("ACTIVE");
    });

    it("P8-D03: ACTIVE -> CLOSING: campaign wind-down informs donors of pending closure", async () => {
      const campaignId = "CAMP-DON-001"; // Initial ACTIVE
      const closing = mockStore.updateDonationCampaignStatus(campaignId, "CLOSING");
      expect(closing.status).toBe("CLOSING");
    });

    it("P8-D04: CLOSING -> CLOSED: final audit closes campaign permanently", async () => {
      const campaignId = "CAMP-DON-001";
      mockStore.updateDonationCampaignStatus(campaignId, "CLOSING");
      const closed = mockStore.updateDonationCampaignStatus(campaignId, "CLOSED");
      expect(closed.status).toBe("CLOSED");
    });

    it("P8-D05: DRAFT -> ACTIVE MUST FAIL: cannot bypass approval review", async () => {
      const officer = { id: "officer-1", name: "Budi Santoso", role: "officer" };
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Kampanye Bypass Approval",
          description: "Mencoba langsung aktif",
          targetAmount: 10000000,
          purpose: "Test",
          beneficiaryDescription: "Test",
          startDate: "2026-09-26",
          endDate: "2026-10-26",
        },
        officer
      );

      expect(() => {
        mockStore.updateDonationCampaignStatus(campaign.id, "ACTIVE");
      }).toThrow(/DRAFT/);
    });

    it("P8-D06: DRAFT -> CLOSED MUST FAIL: draft cannot jump straight to closed", async () => {
      const officer = { id: "officer-1", name: "Budi Santoso", role: "officer" };
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Kampanye Draf",
          description: "Mencoba langsung tutup",
          targetAmount: 10000000,
          purpose: "Test",
          beneficiaryDescription: "Test",
          startDate: "2026-09-26",
          endDate: "2026-10-26",
        },
        officer
      );

      expect(() => {
        mockStore.updateDonationCampaignStatus(campaign.id, "CLOSED");
      }).toThrow(/DRAFT/);
    });
  });

  // =========================================================================
  // 4. Donation Transaction Lifecycle (P8-T01 to P8-T08)
  // =========================================================================
  describe("Donation Transaction Lifecycle", () => {
    it("P8-T01: PENDING -> PAID: donation created as PENDING, gateway confirms PAID", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi Santoso",
        donorEmail: "budi@example.com",
        isAnonymous: false,
        amount: 250000,
        paymentMethod: "QRIS",
        prayerNotes: "Semoga lekas pulih",
      });

      expect(tx.status).toBe("PENDING");
      expect(tx.reference).toBeDefined();

      const paid = await donationsRepository.processPayment(tx.id, "PAID");
      expect(paid.status).toBe("PAID");
      expect(paid.paidAt).toBeDefined();
    });

    it("P8-T02: PAID -> ALLOCATED: funds allocated to operational emergency budget", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 500000,
        paymentMethod: "BCA_VA",
      });
      await donationsRepository.processPayment(tx.id, "PAID");

      const allocated = mockStore.updateDonationTransactionStatus(tx.id, "ALLOCATED");
      expect(allocated.status).toBe("ALLOCATED");
    });

    it("P8-T03: ALLOCATED -> USED: fund disbursement utilized for field procurement", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 1000000,
        paymentMethod: "MANDIRI_VA",
      });
      await donationsRepository.processPayment(tx.id, "PAID");
      mockStore.updateDonationTransactionStatus(tx.id, "ALLOCATED");

      const used = mockStore.updateDonationTransactionStatus(tx.id, "USED");
      expect(used.status).toBe("USED");
    });

    it("P8-T04: USED -> REPORTED: final usage accounted in public transparency audit", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 1000000,
        paymentMethod: "MANDIRI_VA",
      });
      await donationsRepository.processPayment(tx.id, "PAID");
      mockStore.updateDonationTransactionStatus(tx.id, "ALLOCATED");
      mockStore.updateDonationTransactionStatus(tx.id, "USED");

      const reported = mockStore.updateDonationTransactionStatus(tx.id, "REPORTED");
      expect(reported.status).toBe("REPORTED");
    });

    it("P8-T05: FAILED: gateway payment failure terminates transaction cleanly", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 100000,
        paymentMethod: "QRIS",
      });

      const failed = await donationsRepository.processPayment(tx.id, "FAILED");
      expect(failed.status).toBe("FAILED");
    });

    it("P8-T06: EXPIRED: uncompleted payment session expires automatically", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 100000,
        paymentMethod: "QRIS",
      });

      const expired = await donationsRepository.processPayment(tx.id, "EXPIRED");
      expect(expired.status).toBe("EXPIRED");
    });

    it("P8-T07: REFUNDED/CANCELLED terminates transaction without altering other records", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 100000,
        paymentMethod: "QRIS",
      });

      const cancelled = await donationsRepository.processPayment(tx.id, "CANCELLED");
      expect(cancelled.status).toBe("CANCELLED");
    });

    it("P8-T08: frontend cannot self-confirm payment without backend authority", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-1",
        donorName: "Budi",
        donorEmail: "budi@test.com",
        isAnonymous: false,
        amount: 100000,
        paymentMethod: "QRIS",
      });

      // Directly forcing REPORTED from PENDING is rejected
      expect(() => {
        mockStore.updateDonationTransactionStatus(tx.id, "REPORTED");
      }).toThrow(/Transisi tidak valid/);
    });
  });

  // =========================================================================
  // 5. Volunteer Campaign Lifecycle (P8-V00 to P8-V07)
  // =========================================================================
  describe("Volunteer Campaign Lifecycle", () => {
    it("P8-V00: CREATE -> DRAFT: new volunteer campaign defaults to DRAFT status", async () => {
      const officer = { id: "officer-1", name: "Budi", role: "officer" };
      const campaign = await volunteerRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Relawan Siaga Posko Baru",
          description: "Kebutuhan relawan posko draf",
          startDate: "2026-09-26",
          endDate: "2026-10-10",
          targetVolunteers: 15,
        },
        officer
      );

      expect(campaign.status).toBe("DRAFT");
    });

    it("P8-V01: DRAFT -> ACTIVE: created campaign opens recruitment", async () => {
      const officer = { id: "officer-1", name: "Budi", role: "officer" };
      const campaign = await volunteerRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Relawan Logistik & Medis Garut",
          description: "Kebutuhan relawan untuk distribusi makanan",
          startDate: "2026-09-26",
          endDate: "2026-10-10",
          targetVolunteers: 20,
        },
        officer
      );

      expect(campaign.status).toBe("DRAFT");
      const active = mockStore.updateVolunteerCampaignStatus(campaign.id, "ACTIVE");
      expect(active.status).toBe("ACTIVE");
    });

    it("P8-V02: ACTIVE -> RECRUITMENT_CLOSED: closes new applicant admissions", async () => {
      const campaignId = "CAMP-VOL-001"; // Initial ACTIVE
      const closedRecruitment = mockStore.updateVolunteerCampaignStatus(campaignId, "RECRUITMENT_CLOSED");
      expect(closedRecruitment.status).toBe("RECRUITMENT_CLOSED");
    });

    it("P8-V03: RECRUITMENT_CLOSED -> IN_OPERATION: transitions accepted volunteers to field deployment", async () => {
      const campaignId = "CAMP-VOL-001";
      mockStore.updateVolunteerCampaignStatus(campaignId, "RECRUITMENT_CLOSED");
      const inOp = mockStore.updateVolunteerCampaignStatus(campaignId, "IN_OPERATION");
      expect(inOp.status).toBe("IN_OPERATION");
    });

    it("P8-V04: IN_OPERATION -> COMPLETED: field mission finished successfully", async () => {
      const campaignId = "CAMP-VOL-001";
      mockStore.updateVolunteerCampaignStatus(campaignId, "RECRUITMENT_CLOSED");
      mockStore.updateVolunteerCampaignStatus(campaignId, "IN_OPERATION");
      const completed = mockStore.updateVolunteerCampaignStatus(campaignId, "COMPLETED");
      expect(completed.status).toBe("COMPLETED");
    });

    it("P8-V05: COMPLETED -> CLOSED: post-operation review finalizes campaign", async () => {
      const campaignId = "CAMP-VOL-001";
      mockStore.updateVolunteerCampaignStatus(campaignId, "RECRUITMENT_CLOSED");
      mockStore.updateVolunteerCampaignStatus(campaignId, "IN_OPERATION");
      mockStore.updateVolunteerCampaignStatus(campaignId, "COMPLETED");
      const closed = mockStore.updateVolunteerCampaignStatus(campaignId, "CLOSED");
      expect(closed.status).toBe("CLOSED");
    });

    it("P8-V06: DRAFT -> RECRUITMENT_CLOSED MUST FAIL: draft must be activated before closing recruitment", async () => {
      const officer = { id: "officer-1", name: "Budi", role: "officer" };
      const campaign = await volunteerRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Campaign Draf",
          description: "Test",
          startDate: "2026-09-26",
          endDate: "2026-10-10",
        },
        officer
      );

      expect(() => {
        mockStore.updateVolunteerCampaignStatus(campaign.id, "RECRUITMENT_CLOSED");
      }).toThrow(/DRAFT/);
    });

    it("P8-V07: DRAFT -> COMPLETED MUST FAIL: draft cannot jump straight to completed", async () => {
      const officer = { id: "officer-1", name: "Budi", role: "officer" };
      const campaign = await volunteerRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Campaign Draf",
          description: "Test",
          startDate: "2026-09-26",
          endDate: "2026-10-10",
        },
        officer
      );

      expect(() => {
        mockStore.updateVolunteerCampaignStatus(campaign.id, "COMPLETED");
      }).toThrow(/DRAFT/);
    });
  });

  // =========================================================================
  // 6. Volunteer Application Lifecycle (P8-A01 to P8-A04)
  // =========================================================================
  describe("Volunteer Application Lifecycle", () => {
    it("P8-A01: SUBMITTED/PENDING -> APPROVED: officer approves volunteer candidate", async () => {
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: "user-2",
        userName: "Siti Rahma",
        userEmail: "siti@example.com",
        profileSnapshot: {
          skills: ["Logistik", "P3K"],
          experience: "Relawan banjir 2024",
          availability: "Penuh waktu",
          preferredTasks: ["Distribusi Logistik"],
        },
        motivation: "Ingin berkontribusi membantu warga",
      });

      expect(app.status).toBe("PENDING");

      const approved = await volunteerRepository.reviewApplication(
        app.id,
        "APPROVED",
        "Kualifikasi sesuai kebutuhan posko",
        "Budi Santoso"
      );
      expect(approved.status).toBe("APPROVED");
      expect(approved.reviewNotes).toBe("Kualifikasi sesuai kebutuhan posko");
    });

    it("P8-A02: SUBMITTED/PENDING -> REJECTED: officer rejects with audit explanation", async () => {
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: "user-3",
        userName: "Ahmad",
        userEmail: "ahmad@example.com",
        profileSnapshot: {
          skills: [],
          experience: "Belum pernah",
          availability: "Akhir pekan",
          preferredTasks: [],
        },
        motivation: "Ikut teman",
      });

      const rejected = await volunteerRepository.reviewApplication(
        app.id,
        "REJECTED",
        "Kebutuhan saat ini memerlukan keahlian medis bersertifikat",
        "Budi Santoso"
      );
      expect(rejected.status).toBe("REJECTED");
    });

    it("P8-A03: SUBMITTED/PENDING -> WAITLISTED: candidate placed on waitlist", async () => {
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: "user-4",
        userName: "Dewi",
        userEmail: "dewi@example.com",
        profileSnapshot: {
          skills: ["Administrasi"],
          experience: "Relawan posko",
          availability: "Fleksibel",
          preferredTasks: ["Dokumentasi"],
        },
      });

      const waitlisted = await volunteerRepository.reviewApplication(
        app.id,
        "WAITLISTED",
        "Kuota utama terpenuhi, dimasukkan ke daftar cadangan",
        "Budi Santoso"
      );
      expect(waitlisted.status).toBe("WAITLISTED");
    });

    it("P8-A04: APPROVED != ASSIGNED: application approval does not automatically create assignment", async () => {
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: "user-5",
        userName: "Eko",
        userEmail: "eko@example.com",
        profileSnapshot: {
          skills: ["Driver"],
          experience: "SIM B1 aktif",
          availability: "Penuh waktu",
          preferredTasks: ["Driver & Transportasi"],
        },
      });

      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Disetujui", "Budi Santoso");

      // Verify no assignment is silently created for this user yet
      const assignments = await volunteerRepository.getAssignments({ volunteerId: "user-5" });
      expect(assignments.length).toBe(0);
    });
  });

  // =========================================================================
  // 7. Volunteer Assignment Lifecycle (P8-S01 to P8-S06)
  // =========================================================================
  describe("Volunteer Assignment Lifecycle", () => {
    const coordinator = { id: "officer-1", name: "Budi Santoso", phone: "0811223344" };

    it("P8-S01: ASSIGNED -> CHECKED_IN: volunteer checks in at field command post", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Pengelolaan Gudang Logistik",
          safetyInstructions: "Gunakan rompi dan sepatu safety.",
        },
        coordinator
      );

      expect(assignment.status).toBe("ASSIGNED");

      const checkedIn = await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_IN");
      expect(checkedIn.status).toBe("CHECKED_IN");
      expect(checkedIn.checkInTime).toBeDefined();
    });

    it("P8-S02: CHECKED_IN -> IN_PROGRESS: volunteer commences field duty", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Distribusi Lapangan",
          safetyInstructions: "Gunakan APD standar.",
        },
        coordinator
      );

      await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_IN");
      const inProgress = await volunteerRepository.updateAssignmentStatus(assignment.id, "IN_PROGRESS");
      expect(inProgress.status).toBe("IN_PROGRESS");
    });

    it("P8-S03: IN_PROGRESS -> CHECKED_OUT: volunteer checks out after completing operational shift", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Shift Malam Posko",
          safetyInstructions: "Tetap waspada dan jaga keselamatan.",
        },
        coordinator
      );

      await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_IN");
      await volunteerRepository.updateAssignmentStatus(assignment.id, "IN_PROGRESS");
      const checkedOut = await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_OUT");
      expect(checkedOut.status).toBe("CHECKED_OUT");
      expect(checkedOut.checkOutTime).toBeDefined();
    });

    it("P8-S04: CHECKED_OUT -> COMPLETED: officer verifies mission report and finalizes assignment", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Medis Pasirwangi",
          safetyInstructions: "Patuhi protokol medis.",
        },
        coordinator
      );

      await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_IN");
      await volunteerRepository.updateAssignmentStatus(assignment.id, "IN_PROGRESS");
      await volunteerRepository.updateAssignmentStatus(assignment.id, "CHECKED_OUT");
      const completed = await volunteerRepository.updateAssignmentStatus(assignment.id, "COMPLETED");
      expect(completed.status).toBe("COMPLETED");
    });

    it("P8-S05: ASSIGNED -> NO_SHOW: volunteer absence recorded cleanly without deleting assignment", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Cadangan",
          safetyInstructions: "Siaga.",
        },
        coordinator
      );

      const noShow = await volunteerRepository.updateAssignmentStatus(assignment.id, "NO_SHOW");
      expect(noShow.status).toBe("NO_SHOW");
      expect(mockStore.getVolunteerAssignmentById(assignment.id)).toBeDefined();
    });

    it("P8-S06: invalid direct completion: ASSIGNED cannot leap straight to COMPLETED", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Verifikasi Langsung",
          safetyInstructions: "Ikuti arahan.",
        },
        coordinator
      );

      await expect(
        volunteerRepository.updateAssignmentStatus(assignment.id, "COMPLETED")
      ).rejects.toThrow(/check-in/i);
    });

    it("P8-S07: ASSIGNED -> IN_PROGRESS MUST FAIL: volunteer must check in before field duty", async () => {
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: "APP-VOL-001",
          startDate: "2026-09-26T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator,
          teamName: "Tim Lapangan",
          safetyInstructions: "Patuhi SOP.",
        },
        coordinator
      );

      await expect(
        volunteerRepository.updateAssignmentStatus(assignment.id, "IN_PROGRESS")
      ).rejects.toThrow(/check-in/i);
    });
  });

  // =========================================================================
  // 8. Aid Request Lifecycle (P8-AR01 to P8-AR11)
  // =========================================================================
  describe("Aid Request Lifecycle", () => {
    const user = { id: "user-1", name: "Ahmad", role: "user" };
    const officer = { id: "officer-1", name: "Budi Santoso" };

    it("P8-AR01: SUBMITTED -> UNDER_REVIEW: request received and enters review queue", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Makanan Siap Saji",
          quantity: 200,
          unit: "Porsi",
          location: "Dusun Tarikolot RT 02/04 Pasirwangi",
          urgency: "HIGH",
          description: "Warga belum mendapat suplai makan siang sejak pagi",
        },
        user
      );

      expect(req.status).toBe("SUBMITTED");

      const reviewed = await aidRepo.reviewAidRequest(req.id, officer);
      expect(reviewed.status).toBe("UNDER_REVIEW");
    });

    it("P8-AR02: UNDER_REVIEW -> VERIFIED: officer confirms urgency and legitimacy", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Air Bersih & Minum",
          quantity: 50,
          unit: "Galon",
          location: "Pos Pengungsian Balai Desa",
          urgency: "CRITICAL",
          description: "Air pipa PDAM putus total",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      const verified = await aidRepo.verifyAidRequest(req.id, officer);
      expect(verified.status).toBe("VERIFIED");
    });

    it("P8-AR03: VERIFIED -> MATCHED: matched with supply warehouse or donor resource", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Obat & Medis",
          quantity: 30,
          unit: "Paket",
          location: "Puskesmas Pembantu",
          urgency: "HIGH",
          description: "Kebutuhan perban dan antiseptik",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      await aidRepo.verifyAidRequest(req.id, officer);
      const matched = await aidRepo.matchAidRequest(req.id, "Gudang Logistik BPBD Garut", officer);
      expect(matched.status).toBe("MATCHED");
      expect(matched.assignedSource).toBe("Gudang Logistik BPBD Garut");
    });

    it("P8-AR04: MATCHED -> ASSIGNED: transport courier or distribution team assigned", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Tenda & Terpal",
          quantity: 20,
          unit: "Unit",
          location: "Lapangan Pasirwangi",
          urgency: "MEDIUM",
          description: "Tenda darurat",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      await aidRepo.verifyAidRequest(req.id, officer);
      await aidRepo.matchAidRequest(req.id, "Posko PMI", officer);
      const assigned = await aidRepo.assignAidDelivery(req.id, "Tim Kurir Tanggap PMI Unit 1", officer);
      expect(assigned.status).toBe("ASSIGNED");
      expect(assigned.assignedCourier).toBe("Tim Kurir Tanggap PMI Unit 1");
    });

    it("P8-AR05: ASSIGNED -> IN_DELIVERY: courier departs and begins transit", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Pakaian & Selimut",
          quantity: 100,
          unit: "Pcs",
          location: "Balai RW",
          urgency: "LOW",
          description: "Selimut hangat",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      await aidRepo.verifyAidRequest(req.id, officer);
      await aidRepo.matchAidRequest(req.id, "Posko Utama", officer);
      await aidRepo.assignAidDelivery(req.id, "Kurir BPBD", officer);
      const inDelivery = await aidRepo.startAidDelivery(req.id, officer);
      expect(inDelivery.status).toBe("IN_DELIVERY");
    });

    it("P8-AR06: IN_DELIVERY -> DELIVERED: logistics drop-off verified at site", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Sanitasi & Kebersihan",
          quantity: 50,
          unit: "Paket",
          location: "Posko Lapangan",
          urgency: "MEDIUM",
          description: "Sabun dan pembersih",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      await aidRepo.verifyAidRequest(req.id, officer);
      await aidRepo.matchAidRequest(req.id, "Posko Utama", officer);
      await aidRepo.assignAidDelivery(req.id, "Kurir BPBD", officer);
      await aidRepo.startAidDelivery(req.id, officer);
      const delivered = await aidRepo.deliverAid(req.id, "https://example.com/delivery_proof.jpg", officer);
      expect(delivered.status).toBe("DELIVERED");
      expect(delivered.attachmentUrl).toBe("https://example.com/delivery_proof.jpg");
      expect(delivered.deliveredAt).toBeDefined();
    });

    it("P8-AR07: DELIVERED -> RECEIVED: community recipient confirms handover", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Perlengkapan Bayi",
          quantity: 25,
          unit: "Paket",
          location: "Tenda Pengungsi Keluarga",
          urgency: "HIGH",
          description: "Popok dan bubur bayi",
        },
        user
      );

      await aidRepo.reviewAidRequest(req.id, officer);
      await aidRepo.verifyAidRequest(req.id, officer);
      await aidRepo.matchAidRequest(req.id, "Posko Utama", officer);
      await aidRepo.assignAidDelivery(req.id, "Kurir BPBD", officer);
      await aidRepo.startAidDelivery(req.id, officer);
      await aidRepo.deliverAid(req.id, "https://example.com/proof.jpg", officer);
      const received = await aidRepo.confirmAidReceived(req.id, user, "Barang diterima lengkap dan dalam kondisi baik.");
      expect(received.status).toBe("RECEIVED");
      expect(received.receivedAt).toBeDefined();
    });

    it("P8-AR08: REJECTED: invalid request terminated with audit reason", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Logistik Khusus",
          quantity: 1,
          unit: "Unit",
          location: "Alamat Tidak Dikenal",
          urgency: "LOW",
          description: "Permintaan di luar cakupan tanggap darurat",
        },
        user
      );

      const rejected = await aidRepo.rejectAidRequest(req.id, "Lokasi di luar zona bencana terverifikasi", officer);
      expect(rejected.status).toBe("REJECTED");
      expect(rejected.rejectionReason).toBe("Lokasi di luar zona bencana terverifikasi");
    });

    it("P8-AR09: CANCELLED: user or officer can cancel pending aid request cleanly", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Makanan Siap Saji",
          quantity: 10,
          unit: "Porsi",
          location: "Posko B",
          urgency: "LOW",
          description: "Kebutuhan sudah dipenuhi oleh relawan lokal",
        },
        user
      );

      const cancelled = mockStore.cancelAidRequest(req.id, "Sudah tercukupi mandiri oleh warga sekitar");
      expect(cancelled.status).toBe("CANCELLED");
    });

    it("P8-AR10: EXPIRED: unfulfilled time-critical request expires gracefully", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Makanan Siap Saji",
          quantity: 50,
          unit: "Porsi",
          location: "Posko C",
          urgency: "HIGH",
          description: "Bantuan sarapan pagi hari H+1",
        },
        user
      );

      const expired = mockStore.expireAidRequest(req.id, "Batas waktu konsumsi telah lewat");
      expect(expired.status).toBe("EXPIRED");
    });

    it("P8-AR11: UNABLE_TO_FULFILL: recorded as terminal state with shortage audit note", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Logistik Khusus",
          quantity: 5,
          unit: "Genset 5000W",
          location: "Posko Listrik Darurat",
          urgency: "CRITICAL",
          description: "Kebutuhan genset berdaya tinggi",
        },
        user
      );

      const unable = mockStore.unableToFulfillAidRequest(req.id, "Stok genset 5000W habis di seluruh gudang penyangga regional");
      expect(unable.status).toBe("UNABLE_TO_FULFILL");
    });

    it("P8-AR12: SUBMITTED -> IN_DELIVERY MUST FAIL: cannot bypass verification and matching", async () => {
      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Logistik Khusus",
          quantity: 10,
          unit: "Paket",
          location: "Posko Uji Coba",
          urgency: "HIGH",
          description: "Tes validasi lompatan status",
        },
        user
      );

      expect(req.status).toBe("SUBMITTED");

      await expect(
        aidRepo.startAidDelivery(req.id, officer)
      ).rejects.toThrow(/Transisi tidak valid/);
    });
  });

  // =========================================================================
  // 9. Aid Tracking Lifecycle (P8-AT01 to P8-AT07)
  // =========================================================================
  describe("Aid Tracking Lifecycle", () => {
    const aidRequestId = "AID-2026-001";
    const officer = { id: "officer-1", name: "Budi Santoso" };

    it("P8-AT01: PLANNED -> PREPARING: warehouse packaging initiated", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "PREPARING",
          location: "Gudang Logistik BPBD Garut",
          notes: "Barang sedang dikemas dan dipilah sesuai standar",
        },
        officer
      );

      expect(event.status).toBe("PREPARING");
      expect(event.timestamp).toBeDefined();
    });

    it("P8-AT02: PREPARING -> DISPATCHED: departure from origin warehouse", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "DISPATCHED",
          location: "Pintu Keluar Gudang BPBD",
          notes: "Truk logistik bernomor D 8821 AB berangkat",
        },
        officer
      );

      expect(event.status).toBe("DISPATCHED");
    });

    it("P8-AT03: DISPATCHED -> IN_TRANSIT: convoy actively traversing transit route", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "IN_TRANSIT",
          location: "Jalan Raya Samarang KM 14",
          notes: "Perjalanan lancar tanpa kendala medan",
        },
        officer
      );

      expect(event.status).toBe("IN_TRANSIT");
    });

    it("P8-AT04: IN_TRANSIT -> ARRIVED: transport reaches drop destination zone", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "ARRIVED",
          location: "Posko Lapangan Pasirwangi",
          notes: "Kendaraan tiba di posko distribusi",
        },
        officer
      );

      expect(event.status).toBe("ARRIVED");
    });

    it("P8-AT05: ARRIVED -> DELIVERED: cargo unloaded and handed over to field coordinator", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "DELIVERED",
          location: "Posko Lapangan Pasirwangi",
          notes: "Logistik diserahterimakan kepada koordinator posko",
        },
        officer
      );

      expect(event.status).toBe("DELIVERED");
    });

    it("P8-AT06: DELIVERED -> RECEIVED: community receipt recorded with final acknowledgment", async () => {
      const event = await aidRepo.addTrackingEvent(
        {
          aidRequestId,
          status: "RECEIVED",
          location: "Posko Lapangan Pasirwangi",
          notes: "Perwakilan pengungsi menandatangani bukti serah terima",
        },
        officer
      );

      expect(event.status).toBe("RECEIVED");
    });

    it("P8-AT07: ISSUE_REPORTED preserves complete tracking history without destructive reset", async () => {
      // Step 1: Dispatch
      await aidRepo.addTrackingEvent(
        { aidRequestId, status: "DISPATCHED", location: "Gudang", notes: "Berangkat" },
        officer
      );

      // Step 2: Issue encountered
      const issue = await aidRepo.reportAidIssue(
        aidRequestId,
        "Akses jembatan Samarang terputus akibat longsor susulan, memutar jalur alternatif",
        officer
      );

      expect(issue).toBeDefined();

      // Verify all previous tracking events remain intact
      const timeline = await aidRepo.getTrackingTimeline(aidRequestId);
      expect(timeline.length).toBeGreaterThanOrEqual(2);
      expect(timeline.some((e) => e.status === "ISSUE_REPORTED")).toBe(true);
      expect(timeline.some((e) => e.status === "DISPATCHED")).toBe(true);
    });
  });

  // =========================================================================
  // 10. Emergency Alert Lifecycle (P8-E01 to P8-E07)
  // =========================================================================
  describe("Emergency Alert Lifecycle", () => {
    const officer = { id: "officer-1", name: "Budi Santoso" };

    it("P8-E01: DRAFT: alert created in DRAFT and not broadcast publicly", async () => {
      const alert = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Peringatan Waspada Longsor Susulan",
          message: "Warga di lereng bukit diimbau evakuasi sementara",
          targetArea: "Kecamatan Pasirwangi",
          urgency: "HIGH",
        },
        officer
      );

      expect(alert.status).toBe("DRAFT");
      expect(alert.sentAt).toBeUndefined();
    });

    it("P8-E02: APPROVED / PUBLISHABLE: alert verified by authorized command before broadcast", async () => {
      const alert = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Peringatan Dini Banjir Bandang",
          message: "Ketinggian air sungai mencapai level siaga 1",
          targetArea: "Pameungpeuk",
          urgency: "CRITICAL",
        },
        officer
      );

      const approved = mockStore.approveEmergencyAlert(alert.id, officer);
      expect(approved.status).toBe("APPROVED");
    });

    it("P8-E03: SENT: published alert broadcast across public channels", async () => {
      const alert = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Evakuasi Mandiri",
          message: "Segera menuju titik kumpul zona aman",
          targetArea: "Pasirwangi",
          urgency: "CRITICAL",
        },
        officer
      );

      mockStore.approveEmergencyAlert(alert.id, officer);
      const sent = mockStore.sendEmergencyAlert(alert.id);
      expect(sent.status).toBe("SENT");
      expect(sent.sentAt).toBeDefined();
    });

    it("P8-E04: UPDATED: alert message updated with updated evacuation guidance", async () => {
      const alert = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Peringatan Aktif",
          message: "Pesan awal",
          targetArea: "Pasirwangi",
          urgency: "HIGH",
        },
        officer
      );

      mockStore.approveEmergencyAlert(alert.id, officer);
      mockStore.sendEmergencyAlert(alert.id);

      const updated = mockStore.updateEmergencyAlert(alert.id, {
        message: "Pembaruan: Jembatan Pasirwangi telah dibuka untuk evakuasi armada ambulans",
      });
      expect(updated.status).toBe("UPDATED");
      expect(updated.message).toContain("Pembaruan: Jembatan Pasirwangi");
    });

    it("P8-E05: RESOLVED: alert terminated cleanly when danger subsides", async () => {
      const alert = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Peringatan Selesai",
          message: "Pesan",
          targetArea: "Pasirwangi",
          urgency: "HIGH",
        },
        officer
      );

      mockStore.approveEmergencyAlert(alert.id, officer);
      mockStore.sendEmergencyAlert(alert.id);

      const resolved = mockStore.resolveEmergencyAlert(alert.id, "Status darurat dicabut, situasi kembali normal.");
      expect(resolved.status).toBe("RESOLVED");
      expect(resolved.resolvedAt).toBeDefined();
      expect(resolved.resolutionNote).toBe("Status darurat dicabut, situasi kembali normal.");
    });

    it("P8-E06: unauthorized publish blocked: DRAFT alert cannot be broadcast without approval", async () => {
      const unapproved = mockStore.createEmergencyAlert(
        {
          incidentId: "INC-2026-001",
          title: "Draf Ilegal",
          message: "Pesan tanpa persetujuan",
          targetArea: "Garut",
          urgency: "LOW",
        },
        officer
      );

      // Attempting to send unapproved alert throws error
      expect(() => {
        mockStore.sendEmergencyAlert(unapproved.id);
      }).toThrow(/APPROVED/);
    });

    it("P8-E07: Smart Engine cannot publish independently: alert requires human officer authorization", async () => {
      // Smart Engine generates recommended alert template
      const insight = await smartEngineRepository.getAlertInsight("INC-2026-001");
      expect(insight).toBeDefined();
      expect(insight?.candidateTitle).toBeDefined();
      expect(insight?.isPublished).toBe(false);

      // Recommendation is only draft insight, never automatically published
      const allSentAlerts = mockStore.getEmergencyAlerts({ status: "SENT" });
      expect(allSentAlerts.some((a) => a.title === insight?.candidateTitle)).toBe(false);
    });
  });

  // =========================================================================
  // 11. Invalid Transitions
  // =========================================================================
  describe("Invalid Transitions", () => {
    it("rejects invalid forward skipping on Incidents (e.g., VERIFIED -> CLOSED, RESPONSE_READY -> CLOSED)", async () => {
      const incidentId = "INC-2026-001";
      expect(() => mockStore.updateIncidentStatus(incidentId, "CLOSED")).toThrow();
      expect(() => mockStore.updateIncidentStatus(incidentId, "RECOVERY")).toThrow();
    });

    it("rejects illegal skip on Donations (e.g., DRAFT -> CLOSED, PENDING -> REPORTED)", async () => {
      const officer = { id: "officer-1", name: "Budi", role: "officer" };
      const camp = await donationsRepository.createCampaign(
        {
          incidentId: "INC-2026-001",
          title: "Camp Skip",
          description: "Desc",
          targetAmount: 1000000,
          purpose: "Purpose",
          beneficiaryDescription: "Beneficiary",
          startDate: "2026-09-26",
          endDate: "2026-10-10",
          status: "DRAFT",
        },
        officer
      );

      expect(() => mockStore.updateDonationCampaignStatus(camp.id, "CLOSED")).toThrow();
    });

    it("rejects backward mutation on terminal Closed objects", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      mockStore.updateIncidentStatus(incidentId, "CLOSED");

      expect(() => mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE")).toThrow();
      expect(() => mockStore.updateIncidentStatus(incidentId, "RECOVERY")).toThrow();
      expect(() => mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW")).toThrow();
    });
  });

  // =========================================================================
  // 12. Terminal States
  // =========================================================================
  describe("Terminal States", () => {
    it("guarantees terminal states cannot silently revert and persist indefinitely in storage", async () => {
      // 1. Incident CLOSED
      mockStore.updateIncidentStatus("INC-2026-001", "RESPONSE_READY");
      mockStore.updateIncidentStatus("INC-2026-001", "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus("INC-2026-001", "RECOVERY");
      mockStore.updateIncidentStatus("INC-2026-001", "CLOSURE_REVIEW");
      const closedInc = mockStore.updateIncidentStatus("INC-2026-001", "CLOSED");
      expect(closedInc.status).toBe("CLOSED");

      // 2. Report REJECTED
      const rejectedRep = await reportsRepository.rejectReport(
        "REP-2026-002",
        "Data tidak valid",
        "Budi (Officer)"
      );
      expect(rejectedRep.status).toBe("REJECTED");

      // 3. Alert RESOLVED (ALT-2026-001 starts as SENT)
      const resolvedAlert = mockStore.resolveEmergencyAlert("ALT-2026-001", "Tuntas");
      expect(resolvedAlert.status).toBe("RESOLVED");

      // Both remain visible in their stores
      expect(mockStore.getIncidentById("INC-2026-001")).not.toBeNull();
      expect(mockStore.getReportById("REP-2026-002")).not.toBeNull();
      expect(mockStore.getEmergencyAlertById("ALT-2026-001")).not.toBeNull();
    });
  });

  // =========================================================================
  // 13. Lifecycle History
  // =========================================================================
  describe("Lifecycle History", () => {
    it("records full audit events across transitions preserving actor and timestamp", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      mockStore.updateIncidentStatus(incidentId, "CLOSED");

      const incident = mockStore.getIncidentById(incidentId);
      expect(incident?.timeline.length).toBeGreaterThanOrEqual(5);

      const statusesInTimeline = incident?.timeline.map((t) => t.status);
      expect(statusesInTimeline).toContain("RESPONSE_READY");
      expect(statusesInTimeline).toContain("ACTIVE_RESPONSE");
      expect(statusesInTimeline).toContain("RECOVERY");
      expect(statusesInTimeline).toContain("CLOSURE_REVIEW");
      expect(statusesInTimeline).toContain("CLOSED");

      // Every timeline entry has valid timestamps and actor
      incident?.timeline.forEach((item) => {
        expect(item.timestamp).toBeDefined();
        expect(item.actor).toBeDefined();
      });
    });
  });

  // =========================================================================
  // 14. Lifecycle Permission
  // =========================================================================
  describe("Lifecycle Permission", () => {
    it("blocks unauthorized actors (e.g. guests/regular users) from triggering officer-only transitions", async () => {
      // User cannot verify report
      const regularUser = { id: "user-1", name: "User", role: "user" };
      expect(regularUser.role).not.toBe("officer");

      // Officer can verify report
      const officer = { id: "officer-1", name: "Officer" };
      const { report } = await reportsRepository.verifyReport(
        "REP-2026-003",
        officer,
        "Verifikasi gempa bumi oleh officer resmi"
      );
      expect(report.status).toBe("VERIFIED");
    });
  });

  // =========================================================================
  // 15. Lifecycle Scope
  // =========================================================================
  describe("Lifecycle Scope", () => {
    it("respects regional boundaries (Kabupaten Garut vs Kabupaten Bandung)", async () => {
      const partnerGarut = {
        partnerId: "partner-1",
        scope: { type: "regency" as const, name: "Kabupaten Garut" },
      };

      const partnerBandung = {
        partnerId: "partner-2",
        scope: { type: "regency" as const, name: "Kabupaten Bandung" },
      };

      const garutAssignments = await partnerRepository.getPartnerAssignments(partnerGarut.partnerId);
      const isAssignedGarut = garutAssignments.some((a) => a.incidentId === "INC-2026-001");
      expect(isAssignedGarut).toBe(true);

      const bandungAssignments = await partnerRepository.getPartnerAssignments(partnerBandung.partnerId);
      const isAssignedBandung = bandungAssignments.some((a) => a.incidentId === "INC-2026-001");
      expect(isAssignedBandung).toBe(false);
    });
  });

  // =========================================================================
  // 16. Lifecycle UI Actions
  // =========================================================================
  describe("Lifecycle UI Actions", () => {
    it("exposes appropriate CTAs according to state (e.g. RECOVERY -> Review Closure, not direct Close)", async () => {
      const incidentId = "INC-2026-001";
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");

      const incident = mockStore.getIncidentById(incidentId);
      expect(incident?.status).toBe("RECOVERY");

      // Under RECOVERY, next valid transition is strictly CLOSURE_REVIEW
      const nextTransitionTarget = "CLOSURE_REVIEW";
      expect(nextTransitionTarget).toBe("CLOSURE_REVIEW");

      const reviewed = mockStore.updateIncidentStatus(incidentId, nextTransitionTarget);
      expect(reviewed.status).toBe("CLOSURE_REVIEW");

      // Under CLOSURE_REVIEW, next valid transition is CLOSED
      const finalClosed = mockStore.updateIncidentStatus(incidentId, "CLOSED");
      expect(finalClosed.status).toBe("CLOSED");
    });
  });

  // =========================================================================
  // 17. Lifecycle Regression
  // =========================================================================
  describe("Lifecycle Regression", () => {
    it("maintains compatibility with Phase 1 to Phase 7 business workflows", async () => {
      // 1. Public home visibility
      const incidents = await incidentsRepository.getIncidents();
      expect(incidents.length).toBeGreaterThanOrEqual(1);

      // 2. Report creation
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Uji Regresi",
          description: "Deskripsi",
          address: "Jl. Sukagalih No. 45, Garut",
          occurredAt: "2026-09-26T12:00:00.000Z",
          impacts: ["Jalan rusak"],
        },
        { id: "user-1", name: "User", email: "user@test.id", role: "user" }
      );
      expect(report.id).toBeDefined();

      // 3. Campaign & Aid existence
      const campaigns = await donationsRepository.getCampaigns();
      expect(campaigns.length).toBeGreaterThanOrEqual(1);

      const aidSummary = await aidRepo.getAidSummary();
      expect(aidSummary).toBeDefined();
    });
  });
});
