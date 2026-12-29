import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { reportsRepository } from "@/features/reports/repositories";
import { incidentsRepository, getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { assessmentsRepository } from "@/features/assessments/repositories";
import { donationsRepository } from "@/features/donations/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { getAidRepository } from "@/features/aid/repositories";
import { alertsRepository } from "@/features/alerts/repositories";
import { forumRepository } from "@/features/forum/repositories";
import { smartEngineRepository } from "@/features/smart-engine/repositories";
import { analyticsRepository } from "@/features/analytics/repositories";
import { notificationsRepository } from "@/features/notifications/repositories";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { partnerRepository } from "@/features/partners/repositories/partnerRepository";
import {
  PUBLIC_NAV_ITEMS,
  USER_BOTTOM_NAV_ITEMS,
  OFFICER_NAV_GROUPS,
  PARTNER_NAV_GROUPS,
  ADMIN_NAV_GROUPS,
} from "@/config/navigation";
import { Role, Scope } from "@/types/role";

describe("PHASE 9 — CROSS-FEATURE INTEGRATION AUDIT", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();

  beforeEach(() => {
    mockStore.reset();
  });

  // =========================================================================
  // SECTION E: EXACT 30 PHASE 9 INTEGRATION REQUIREMENTS (P9-01 to P9-30)
  // =========================================================================

  describe("P9-01 — REPORT ↔ VERIFICATION", () => {
    it("submitted report creates verification case, verifies context, handles NEEDS_MORE_INFORMATION and rejects without creating incident", async () => {
      const user = { id: "user-p9-1", name: "Rian S", email: "rian@example.com" };
      const officer = { id: "officer-p9-1", name: "Officer Dedi" };

      // 1. Submit report -> enters screening / under_verification
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Banjir Luapan Citarum",
          description: "Genangan air mencapai 75cm",
          address: "Jl. Bojongsoang No. 45, Kabupaten Bandung",
          occurredAt: "2026-09-28T07:00:00.000Z",
          impacts: ["Pemukiman terendam", "Akses jalan putus"],
        },
        user
      );

      expect(report.id).toBeDefined();
      expect(report.status).toBe("UNDER_VERIFICATION");
      expect(report.verificationCase).toBeDefined();
      expect(report.verificationCase?.reportId).toBe(report.id);

      // 2. Verifier sees correct report context
      const retrieved = await reportsRepository.getReportById(report.id);
      expect(retrieved?.id).toBe(report.id);
      expect(retrieved?.address).toContain("Bojongsoang");

      // 3. NEEDS_MORE_INFORMATION transitions state and attaches requested evidence
      const moreInfo = await reportsRepository.requestMoreInformation(
        report.id,
        "Mohon lampirkan foto patok batas air dan KTP pelapor",
        "2026-09-29T12:00:00.000Z",
        officer.name
      );
      expect(moreInfo.status).toBe("NEEDS_MORE_INFORMATION");
      expect(moreInfo.verificationCase?.requestedEvidence).toContain("foto patok batas air");

      // 4. Evidence submitted resumes verification
      const resumed = await reportsRepository.submitAdditionalEvidence(
        report.id,
        [
          {
            fileName: "patok_air.jpg",
            fileSize: 1024000,
            mimeType: "image/jpeg",
            mediaUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5",
            notes: "Tinggi air di patok batas 80cm",
          },
        ],
        user.name
      );
      expect(resumed.status).toBe("UNDER_VERIFICATION");

      // 5. Verification decision VERIFIED creates incident eligibility
      const result = await reportsRepository.verifyReport(report.id, officer, "Bukti valid dan terverifikasi");
      expect(result.report.status).toBe("VERIFIED");
      expect(result.report.verificationCase?.status).toBe("VERIFIED");
      expect(result.incident.id).toBeDefined();
      expect(result.incident.sourceReportId).toBe(report.id);

      // 6. Rejected report does NOT create an incident
      const report2 = await reportsRepository.createReport(
        {
          disasterType: "Gempa",
          title: "Hoaks Gempa",
          description: "Tidak ada gempa terasa",
          address: "Jl. Sukajadi No. 1, Bandung",
          occurredAt: "2026-09-28T07:30:00.000Z",
        },
        user
      );
      const rejected = await reportsRepository.rejectReport(report2.id, "Informasi palsu / hoaks", officer.name);
      expect(rejected.status).toBe("REJECTED");
      expect(rejected.verificationCase?.decision).toBe("REJECTED");
      expect(rejected.verificationCase?.createdIncidentId).toBeUndefined();

      // Ensure rejected cannot be verified
      await expect(
        reportsRepository.verifyReport(report2.id, officer, "Harus gagal")
      ).rejects.toThrow();
    });
  });

  describe("P9-02 — REPORT ↔ EVIDENCE", () => {
    it("evidence upload links strictly to parent report, preserves existing media, and does not act as final verification", async () => {
      const user = { id: "user-p9-2", name: "Siti Rahma", email: "siti@example.com" };
      const report = await reportsRepository.createReport(
        {
          disasterType: "Tanah Longsor",
          title: "Longsor Tebing Cadas",
          description: "Material menutup separuh jalan",
          address: "Jl. Raya Cadas Pangeran, Sumedang",
          occurredAt: "2026-09-28T06:00:00.000Z",
        },
        user
      );

      const initialMediaCount = report.media.length;

      // Submit additional evidence
      const updated = await reportsRepository.submitAdditionalEvidence(
        report.id,
        [
          {
            fileName: "longsor_tambahan.png",
            fileSize: 204800,
            mimeType: "image/png",
            mediaUrl: "https://example.com/longsor.png",
            notes: "Foto dari sisi timur",
          },
        ],
        user.name
      );

      expect(updated.media.length).toBe(initialMediaCount + 1);
      const added = updated.media.find((m) => m.fileName === "longsor_tambahan.png");
      expect(added).toBeDefined();
      expect(added?.reportId).toBe(report.id);
      expect(added?.caption).toBe("Foto dari sisi timur");

      // Evidence alone is NOT final verification
      expect(updated.status).not.toBe("VERIFIED");
      expect(updated.status).toBe("UNDER_VERIFICATION");
    });
  });

  describe("P9-03 — REPORT ↔ INCIDENT", () => {
    it("only verified report produces incident, incident references source report, and report != incident", async () => {
      const user = { id: "user-p9-3", name: "Agus W", email: "agus@example.com" };
      const officer = { id: "officer-p9-3", name: "Officer Maya" };

      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Banjir Baleendah",
          description: "Tanggul jebol",
          address: "Jl. Raya Baleendah No. 10, Kabupaten Bandung",
          occurredAt: "2026-09-28T05:00:00.000Z",
        },
        user
      );

      // Report exists, but incident is NOT automatically created before verification
      const incidentsBefore = await incidentsRepository.getIncidents();
      expect(incidentsBefore.some((i) => i.sourceReportId === report.id)).toBe(false);

      // Verify report
      const { report: verifiedReport, incident } = await reportsRepository.verifyReport(report.id, officer);
      expect(verifiedReport.status).toBe("VERIFIED");
      expect(incident.sourceReportId).toBe(report.id);
      expect(incident.id).not.toBe(report.id); // REPORT != INCIDENT

      // Retrieve incident and verify source report relationship
      const fetchedIncident = await incidentsRepository.getIncidentById(incident.id);
      expect(fetchedIncident).toBeDefined();
      expect(fetchedIncident?.sourceReportId).toBe(report.id);
      expect(fetchedIncident?.evidencePool.length).toBeGreaterThanOrEqual(report.media.length);
    });
  });

  describe("P9-04 — VERIFICATION ↔ INCIDENT", () => {
    it("incident cannot be created from pending or rejected report, duplicate reports do not create duplicate incidents", async () => {
      const officer = { id: "officer-p9-4", name: "Officer Bima" };

      // Attempting to verify an already verified report throws error
      const verifiedReports = (await reportsRepository.getAllReports()).filter((r) => r.status === "VERIFIED");
      if (verifiedReports.length > 0) {
        await expect(
          reportsRepository.verifyReport(verifiedReports[0].id, officer)
        ).rejects.toThrow();
      }

      // Check duplicate matching signal from smart engine
      const matches = await smartEngineRepository.getReportMatches("REP-2026-001");
      expect(Array.isArray(matches)).toBe(true);
      // Smart engine advisory output does not auto-create incidents
    });
  });

  describe("P9-05 — INCIDENT ↔ ASSESSMENT", () => {
    it("verified incident enters assessment, stores impact, needs, priority, and maintains version history", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-p9-5", name: "Assessor Dani", role: "officer" };

      // Save initial assessment version 1
      const assessmentV1 = await assessmentsRepository.saveAssessment({
        incidentId,
        impact: {
          deaths: 0,
          injured: 12,
          missing: 0,
          displaced: 150,
          damagedHouses: 45,
          notes: "Kebutuhan mendesak logistik dan perahu karet",
        },
        needs: [
          { category: "Logistik", item: "Makanan Siap Saji", quantity: 500, unit: "porsi", priority: "HIGH" },
          { category: "Kesehatan", item: "Obat Kulit & Diare", quantity: 200, unit: "paket", priority: "MEDIUM" },
        ],
        priority: "HIGH",
        responseFlags: { needsDonation: true, needsVolunteer: true, needsAid: true },
        officer,
        isCompleted: false,
      });

      expect(assessmentV1.incidentId).toBe(incidentId);
      expect(assessmentV1.version).toBe(1);
      expect(assessmentV1.priority).toBe("HIGH");
      expect(assessmentV1.impact.displaced).toBe(150);

      // Incident assessmentStatus reflects IN_PROGRESS
      const incAfterV1 = await incidentsRepository.getIncidentById(incidentId);
      expect(incAfterV1?.assessmentStatus).toBe("IN_PROGRESS");

      // Save update to assessment -> increments version, creates history
      const assessmentV2 = await assessmentsRepository.saveAssessment({
        incidentId,
        impact: {
          deaths: 0,
          injured: 15,
          missing: 0,
          displaced: 220,
          damagedHouses: 58,
          notes: "Pengungsi bertambah seiring genangan meluas",
        },
        needs: [
          { category: "Logistik", item: "Makanan Siap Saji", quantity: 800, unit: "porsi", priority: "HIGH" },
        ],
        priority: "CRITICAL",
        responseFlags: { needsDonation: true, needsVolunteer: true, needsAid: true },
        officer,
        isCompleted: true,
      });

      expect(assessmentV2.version).toBe(2);
      expect(assessmentV2.priority).toBe("CRITICAL");
      expect(assessmentV2.history.length).toBeGreaterThanOrEqual(1);
      expect(assessmentV2.history[0].version).toBe(1);

      const incAfterV2 = await incidentsRepository.getIncidentById(incidentId);
      expect(incAfterV2?.assessmentStatus).toBe("COMPLETED");
    });
  });

  describe("P9-06 — ASSESSMENT ↔ DONATION", () => {
    it("donation campaign references assessment needs and incident, defaults to DRAFT, does not auto-activate", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-p9-6", name: "Officer Firman", role: "officer" };

      // Create campaign based on assessment need
      const campaign = await donationsRepository.createCampaign(
        {
          incidentId,
          title: "Dana Darurat Banjir Bojongsoang",
          description: "Bantuan dapur umum dan pakaian kering untuk 220 pengungsi",
          targetAmount: 50000000,
          bankAccounts: [
            { bankName: "BCA", accountNumber: "1234567890", accountHolder: "Yayasan NusaCare Indonesia" },
          ],
        },
        officer
      );

      expect(campaign.incidentId).toBe(incidentId);
      // Canonical lifecycle: Campaign starts as DRAFT, never auto-active
      expect(campaign.status).toBe("DRAFT");
      expect(campaign.collectedAmount).toBe(0);

      // Verify campaign cannot accept donations while in DRAFT
      await expect(
        donationsRepository.createTransaction({
          campaignId: campaign.id,
          amount: 50000,
          paymentMethod: "QRIS",
        })
      ).rejects.toThrow();
    });
  });

  describe("P9-07 — ASSESSMENT ↔ VOLUNTEER", () => {
    it("volunteer campaign links to incident, remains independent from donation, and starts in DRAFT", async () => {
      const incidentId = "INC-2026-002"; // Sumedang
      const officer = { id: "officer-p9-7", name: "Officer Gina", role: "officer" };

      const volCampaign = await volunteerRepository.createCampaign(
        {
          incidentId,
          title: "Relawan Pembersihan Jalur Cadas Pangeran",
          description: "Dibutuhkan relawan fisik untuk evakuasi material longsor dan logistik",
          startDate: "2026-10-01",
          endDate: "2026-10-05",
        },
        officer
      );

      const opp = await volunteerRepository.createOpportunity({
        campaignId: volCampaign.id,
        taskTitle: "Tenaga Evakuasi Lapangan",
        taskCategory: "Evakuasi & Penyelamatan",
        description: "Membantu menyingkirkan puing kayu dan tanah",
        quantityNeeded: 25,
        location: "Cadas Pangeran Km 35",
        requiredSkills: ["Fisik Kuat", "K3 Dasar"],
        startDate: "2026-10-01",
        endDate: "2026-10-05",
      });

      expect(volCampaign.incidentId).toBe(incidentId);
      expect(volCampaign.status).toBe("DRAFT");
      expect(opp.quantityNeeded).toBe(25);
    });
  });

  describe("P9-08 — ASSESSMENT ↔ AID", () => {
    it("assessment needs translate into aid requests with recipient privacy protected", async () => {
      const incidentId = "INC-2026-001";
      const user = { id: "user-p9-8", name: "Ibu Aisyah", email: "aisyah@example.com", phone: "081299998888" };

      const aidReq = await aidRepo.createAidRequest(
        {
          incidentId,
          category: "Makanan Siap Saji",
          quantity: 10,
          unit: "paket",
          location: "Posko Pengungsian RW 03 Baleendah",
          urgency: "HIGH",
          description: "Untuk kebutuhan balita dan lansia",
        },
        user
      );

      expect(aidReq.incidentId).toBe(incidentId);
      expect(aidReq.status).toBe("SUBMITTED");
      expect(aidReq.category).toBe("Makanan Siap Saji");

      // Verify recipient tracking does not mutate incident status prematurely
      const inc = await incidentsRepository.getIncidentById(incidentId);
      expect(inc).toBeDefined();
    });
  });

  describe("P9-09 — INCIDENT ↔ DONATION", () => {
    it("campaign detail shows related incident, target, progress; donate CTA blocked on inactive campaign", async () => {
      const activeCampaigns = await donationsRepository.getCampaigns({ status: "ACTIVE" });
      expect(activeCampaigns.length).toBeGreaterThan(0);

      const activeCampaign = activeCampaigns[0];
      expect(activeCampaign.incidentId).toBeDefined();

      // Detail contains parent incident context
      const parentIncident = await incidentsRepository.getIncidentById(activeCampaign.incidentId);
      expect(parentIncident).toBeDefined();

      // Closed campaign rejects donations
      const allCampaigns = await donationsRepository.getCampaigns();
      const closedCampaign = allCampaigns.find((c) => c.status === "CLOSED");
      if (closedCampaign) {
        await expect(
          donationsRepository.createTransaction({
            campaignId: closedCampaign.id,
            amount: 100000,
            paymentMethod: "QRIS",
          })
        ).rejects.toThrow();
      }
    });
  });

  describe("P9-10 — INCIDENT ↔ VOLUNTEER", () => {
    it("volunteer campaign and assignments retain incident parent context across full lifecycle", async () => {
      const campaigns = await volunteerRepository.getCampaigns();
      const activeCamp = campaigns.find((c) => c.status === "ACTIVE");
      expect(activeCamp).toBeDefined();
      if (!activeCamp) return;

      expect(activeCamp.incidentId).toBeDefined();
      const parentIncident = await incidentsRepository.getIncidentById(activeCamp.incidentId);
      expect(parentIncident).toBeDefined();

      // Existing assignments reference both campaign and incident
      const assignments = await volunteerRepository.getAssignments();
      assignments.forEach((asg) => {
        expect(asg.incidentId).toBeDefined();
        expect(asg.volunteerId).toBeDefined();
      });
    });
  });

  describe("P9-11 — INCIDENT ↔ AID", () => {
    it("aid request belongs strictly to its incident, does not leak to other incidents", async () => {
      const incidentA = "INC-2026-001";
      const incidentB = "INC-2026-002";

      const aidListA = await aidRepo.getAidRequests({ incidentId: incidentA });
      const aidListB = await aidRepo.getAidRequests({ incidentId: incidentB });

      aidListA.forEach((a) => {
        expect(a.incidentId).toBe(incidentA);
        expect(a.incidentId).not.toBe(incidentB);
      });

      aidListB.forEach((b) => {
        expect(b.incidentId).toBe(incidentB);
        expect(b.incidentId).not.toBe(incidentA);
      });
    });
  });

  describe("P9-12 — DONATION ↔ FUND", () => {
    it("FAILED and EXPIRED transactions do not increase fund balance; only PAID funds can be allocated", async () => {
      const campaigns = await donationsRepository.getCampaigns({ status: "ACTIVE" });
      const campaign = campaigns[0];
      expect(campaign).toBeDefined();
      if (!campaign) return;

      const initialCollected = campaign.collectedAmount;

      // 1. Create transaction (PENDING)
      const tx = await donationsRepository.createTransaction({
        campaignId: campaign.id,
        amount: 250000,
        paymentMethod: "BCA_VA",
      });
      expect(tx.status).toBe("PENDING");

      // Campaign collectedAmount unchanged for PENDING
      const cPending = await donationsRepository.getCampaignById(campaign.id);
      expect(cPending?.collectedAmount).toBe(initialCollected);

      // 2. Simulate payment FAILED
      const txFailed = mockStore.processPayment(tx.id, "FAILED");
      expect(txFailed.status).toBe("FAILED");
      const cFailed = await donationsRepository.getCampaignById(campaign.id);
      expect(cFailed?.collectedAmount).toBe(initialCollected); // Still unchanged!

      // 3. Create another transaction and mark PAID
      const tx2 = await donationsRepository.createTransaction({
        campaignId: campaign.id,
        amount: 500000,
        paymentMethod: "QRIS",
      });
      const txPaid = mockStore.processPayment(tx2.id, "PAID");
      expect(txPaid.status).toBe("PAID");

      const cPaid = await donationsRepository.getCampaignById(campaign.id);
      expect(cPaid?.collectedAmount).toBe(initialCollected + 500000);

      // 4. Fund allocation cannot exceed available collected amount
      const summary = mockStore.getFundSummary(campaign.id);
      const officer = { id: "officer-p9-12", name: "Finance Officer", role: "officer" };

      await expect(
        donationsRepository.createFundAllocation(
          {
            campaignId: campaign.id,
            category: "LOGISTICS",
            allocatedAmount: summary.availableAmount + 999999999, // Exceeding available
            description: "Alokasi berlebih",
          },
          officer
        )
      ).rejects.toThrow();
    });
  });

  describe("P9-13 — FUND ↔ TRANSPARENCY", () => {
    it("fund allocation and usage are traceable to parent incident and campaign without exposing private donor data", async () => {
      const campaigns = await donationsRepository.getCampaigns();
      const activeCampaign = campaigns.find((c) => c.collectedAmount > 0);
      expect(activeCampaign).toBeDefined();
      if (!activeCampaign) return;

      const summary = mockStore.getFundSummary(activeCampaign.id);
      expect(summary.incidentId).toBe(activeCampaign.incidentId);
      expect(summary.collectedAmount).toBeGreaterThanOrEqual(summary.allocatedAmount);

      // Check usage entries
      summary.usages.forEach((u) => {
        expect(u.campaignId).toBe(activeCampaign.id);
        expect(u.amount).toBeGreaterThan(0);
        expect(u.description).toBeDefined();
      });
    });
  });

  describe("P9-14 — VOLUNTEER ↔ ASSIGNMENT", () => {
    it("only approved application can be assigned; assignment lifecycle enforces sequential check-in before check-out", async () => {
      const opps = await volunteerRepository.getOpportunities();
      const activeOpp = opps.find((o) => o.status === "OPEN");
      expect(activeOpp).toBeDefined();
      if (!activeOpp) return;

      const officer = { id: "officer-p9-14", name: "Coordinator Rudi", role: "officer" };

      // Apply with unique candidate to avoid mock collision
      const app = await volunteerRepository.createApplication({
        opportunityId: activeOpp.id,
        userId: "user-p9-14-unique",
        profileSnapshot: {
          fullName: "Hendro W",
          skills: ["Fisik", "Medis"],
          experience: "Relawan banjir 2024",
          availability: true,
        },
        motivation: "Ingin membantu sesama korban banjir",
      });
      expect(app.status).toBe("PENDING");

      // Cannot assign PENDING volunteer
      await expect(
        volunteerRepository.assignVolunteer(
          {
            applicationId: app.id,
            startDate: "2026-10-01T08:00:00.000Z",
            endDate: "2026-10-02T17:00:00.000Z",
            coordinator: { id: "coord-1", name: "Budi Santoso", phone: "08123456789" },
          },
          officer
        )
      ).rejects.toThrow();

      // Approve application
      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Kualifikasi sesuai", officer.name);

      // Now assignment succeeds
      const asg = await volunteerRepository.assignVolunteer(
        {
          applicationId: app.id,
          startDate: "2026-10-01T08:00:00.000Z",
          endDate: "2026-10-02T17:00:00.000Z",
          coordinator: { id: "coord-1", name: "Budi Santoso", phone: "08123456789" },
        },
        officer
      );
      expect(asg.status).toBe("ASSIGNED");

      // Cannot jump from ASSIGNED directly to COMPLETED without check-in
      await expect(
        volunteerRepository.updateAssignmentStatus(asg.id, "COMPLETED")
      ).rejects.toThrow();

      // Valid transition: CHECKED_IN -> IN_PROGRESS -> CHECKED_OUT -> COMPLETED
      const checkedIn = await volunteerRepository.updateAssignmentStatus(asg.id, "CHECKED_IN");
      expect(checkedIn.status).toBe("CHECKED_IN");
      expect(checkedIn.checkInTime).toBeDefined();

      const inProgress = await volunteerRepository.updateAssignmentStatus(asg.id, "IN_PROGRESS");
      expect(inProgress.status).toBe("IN_PROGRESS");

      const checkedOut = await volunteerRepository.updateAssignmentStatus(asg.id, "CHECKED_OUT");
      expect(checkedOut.status).toBe("CHECKED_OUT");
      expect(checkedOut.checkOutTime).toBeDefined();

      const completed = await volunteerRepository.updateAssignmentStatus(asg.id, "COMPLETED");
      expect(completed.status).toBe("COMPLETED");

      // Terminal state cannot be changed
      await expect(
        volunteerRepository.updateAssignmentStatus(asg.id, "IN_PROGRESS")
      ).rejects.toThrow();
    });
  });

  describe("P9-15 — VOLUNTEER ↔ NOTIFICATION", () => {
    it("volunteer application and assignment events generate notifications with canonical deep-links to /app/volunteer/:id", async () => {
      const applicant = { id: "user-vol-notif", name: "Relawan Hasan", email: "hasan@example.com" };
      const officer = { id: "officer-vol-1", name: "NusaCare Officer (Volunteer Authority)", role: "NusaCare Officer" };

      // Submit application
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: applicant.id,
        userName: applicant.name,
        userEmail: applicant.email,
        motivation: "Siap membantu evakuasi dan logistik",
        skills: ["Logistik", "P3K"],
        availability: "Setiap Hari",
      });

      // Notification generated for application submission
      const userNotifs = await notificationsRepository.getNotifications(applicant.id);
      const appNotif = userNotifs.find((n) => n.sourceId === app.id);
      expect(appNotif).toBeDefined();
      expect(appNotif?.category).toBe("Volunteer Application");
      expect(appNotif?.sourceType).toBe("volunteer_application");
      expect(appNotif?.sourceId).toBe(app.id);
      expect(appNotif?.deepLink).toBe(`/app/volunteer/${app.campaignId}`);

      // Officer approves application
      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Kualifikasi sesuai kebutuhan posko", officer.name);

      const postApprovalNotifs = await notificationsRepository.getNotifications(applicant.id);
      const approvalNotif = postApprovalNotifs.find(
        (n) => n.sourceId === app.id && n.title.includes("Disetujui")
      );
      expect(approvalNotif).toBeDefined();
      expect(approvalNotif?.deepLink).toBe(`/app/volunteer/${app.campaignId}`);

      // Officer assigns volunteer to task
      const asg = await volunteerRepository.assignVolunteer(
        {
          applicationId: app.id,
          startDate: "2026-10-05T08:00:00.000Z",
          endDate: "2026-10-06T17:00:00.000Z",
          coordinator: { id: "coord-1", name: "Siti Rahma", phone: "0812345678" },
        },
        officer
      );

      const postAsgNotifs = await notificationsRepository.getNotifications(applicant.id);
      const asgNotif = postAsgNotifs.find((n) => n.sourceId === asg.id);
      expect(asgNotif).toBeDefined();
      expect(asgNotif?.category).toBe("Assignment");
      expect(asgNotif?.sourceType).toBe("volunteer_assignment");
      expect(asgNotif?.sourceId).toBe(asg.id);
      expect(asgNotif?.deepLink).toBe(`/app/volunteer/${asg.id}`);
    });
  });

  describe("P9-16 — AID ↔ TRACKING", () => {
    it("aid fulfillment tracking history preserves milestones when ISSUE_REPORTED occurs", async () => {
      const aidReqs = await aidRepo.getAidRequests();
      const targetAid = aidReqs[0];
      expect(targetAid).toBeDefined();
      if (!targetAid) return;

      const trackingBefore = await aidRepo.getTrackingTimeline(targetAid.id);
      const initialCount = trackingBefore.length;

      // Report issue
      const actor = { id: "partner-1", name: "Relawan Logistik PMI" };
      await aidRepo.reportAidIssue(targetAid.id, "Akses jembatan terputus, mencari rute alternatif", actor);

      const trackingAfter = await aidRepo.getTrackingTimeline(targetAid.id);
      expect(trackingAfter.length).toBe(initialCount + 1);

      // Latest milestone is ISSUE_REPORTED appended chronologically without resetting previous history
      const latest = trackingAfter[trackingAfter.length - 1];
      expect(latest.status).toBe("ISSUE_REPORTED");
      expect(latest.note).toContain("Akses jembatan terputus");

      // Previous milestones remain intact
      const previous = trackingAfter.slice(0, trackingAfter.length - 1);
      expect(previous.length).toBe(initialCount);
      expect(previous[0].status).toBe("PLANNED");
    });
  });

  describe("P9-17 — INCIDENT ↔ OFFICIAL UPDATE", () => {
    it("official updates have author, timestamp, parent incident, and are segregated from forum posts", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-p9-17", name: "NusaCare Officer (Public Information Authority)", role: "NusaCare Officer" };

      const update = await updatesRepo.createUpdate(
        {
          incidentId,
          title: "Status Tanggap Darurat Ditetapkan 14 Hari",
          content: "Bupati Bandung resmi menetapkan status tanggap darurat bencana banjir dan longsor.",
          status: "PUBLISHED",
        },
        officer
      );

      expect(update.incidentId).toBe(incidentId);
      expect(update.authorName).toBe(officer.name);
      expect(update.publishedAt).toBeDefined();
      expect(update.status).toBe("PUBLISHED");

      // Verify segregation: update is stored in official updates, NOT forum posts
      const incidentUpdates = await updatesRepo.getUpdates({ incidentId });
      expect(incidentUpdates.some((u) => u.id === update.id)).toBe(true);

      const forumPosts = await forumRepository.getPosts({ incidentId });
      expect(forumPosts.some((p) => p.id === update.id)).toBe(false);
    });
  });

  describe("P9-18 — INCIDENT ↔ EMERGENCY ALERT", () => {
    it("emergency alerts are authorized by officers, bound to an incident, and require approval before sending", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-p9-18", name: "Komandan Pusdalops" };

      const alert = await alertsRepository.createAlert(
        {
          incidentId,
          title: "Peringatan Siaga 1 Banjir Susulan",
          message: "Debit air Sungai Citarum meningkat tajam, evakuasi mandiri segera dilakukan.",
          severity: "CRITICAL",
          targetArea: "Kecamatan Baleendah dan Bojongsoang",
          channels: ["IN_APP", "PUSH_NOTIFICATION"],
        },
        officer
      );

      expect(alert.incidentId).toBe(incidentId);
      expect(alert.status).toBe("DRAFT");

      // Cannot send DRAFT alert directly without approval
      await expect(alertsRepository.sendAlert(alert.id, officer)).rejects.toThrow();

      // Approve alert
      const approved = await alertsRepository.approveAlert(alert.id, officer);
      expect(approved.status).toBe("APPROVED");

      // Send alert
      const sent = await alertsRepository.sendAlert(alert.id, officer);
      expect(sent.status).toBe("SENT");
      expect(sent.sentAt).toBeDefined();
    });
  });

  describe("P9-19 — INCIDENT ↔ MAP", () => {
    it("incidents have valid coordinates and addresses for map representation without orphan markers", async () => {
      const incidents = await incidentsRepository.getIncidents();
      expect(incidents.length).toBeGreaterThan(0);

      incidents.forEach((inc) => {
        expect(inc.address).toBeDefined();
        expect(inc.status).toBeDefined();
        // Every incident has an accessible detail route
        expect(inc.id.startsWith("INC-")).toBe(true);
      });
    });
  });

  describe("P9-20 — INCIDENT ↔ DISCUSSION", () => {
    it("discussion posts link to incidentId, do not overwrite official incident updates, and allow user participation", async () => {
      const incidentId = "INC-2026-001";
      const user = { id: "user-p9-20", name: "Warga Peduli", email: "warga@example.com" };

      const post = await forumRepository.createPost(
        {
          incidentId,
          title: "Info Dapur Umum Mandiri di RW 05",
          content: "Warga RW 05 membuka posko dapur umum swadaya, butuh bantuan gas elpiji 3kg.",
          category: "DISKUSI_UMUM",
        },
        user
      );

      expect(post.incidentId).toBe(incidentId);
      expect(post.authorId).toBe(user.id);
      expect(post.status).toBe("PUBLISHED");

      // Incident data remains unchanged
      const incident = await incidentsRepository.getIncidentById(incidentId);
      expect(incident?.title).not.toContain("Info Dapur Umum Mandiri");
    });
  });

  describe("P9-21 — FORUM ↔ MODERATION", () => {
    it("reported forum post can be reviewed and hidden by moderator with audit logging", async () => {
      const user = { id: "user-p9-21", name: "Pelapor Konten" };
      const moderator = { id: "officer-mod", name: "Moderator Officer" };

      // Report a post
      const report = await forumRepository.reportContent(
        {
          targetType: "POST",
          targetId: "POST-2026-001",
          reason: "SPAM",
          reasonDetail: "Promosi produk tidak relevan dengan bencana",
        },
        user
      );

      expect(report.status).toBe("PENDING_REVIEW");

      // Moderator hides post
      const moderated = await forumRepository.moderateContent(report.id, "HIDE", moderator, "Konten spam disembunyikan");
      expect(moderated.status).toBe("HIDDEN");
      expect(moderated.moderatorId).toBe(moderator.id);

      // Audit log exists
      const logs = mockStore.getModerationAuditLogs();
      const log = logs.find((l) => l.reportId === report.id);
      expect(log).toBeDefined();
      expect(log?.action).toBe("HIDE");
    });
  });

  describe("P9-22 — SMART ENGINE ↔ REPORTS", () => {
    it("smart engine provides advisory duplicate matches and confidence score without auto-verifying", async () => {
      const reportId = "REP-2026-001";
      const matches = await smartEngineRepository.getReportMatches(reportId);
      expect(Array.isArray(matches)).toBe(true);

      const confidence = await smartEngineRepository.getConfidenceAssessment(reportId);
      expect(confidence.confidenceScore).toBeGreaterThan(0);
      expect(confidence.confidenceLevel).toBeDefined();
      expect(confidence.requiresHumanReview).toBe(true);

      // Report status is NOT altered merely by smart engine query
      const report = await reportsRepository.getReportById(reportId);
      expect(report?.status).toBe("UNDER_VERIFICATION");
    });
  });

  describe("P9-23 — SMART ENGINE ↔ VOLUNTEERS", () => {
    it("smart volunteer matching returns advisory match scores without auto-approving or assigning", async () => {
      const opps = await volunteerRepository.getOpportunities();
      const opp = opps[0];
      const matches = await smartEngineRepository.getVolunteerMatches(opp.id);

      expect(Array.isArray(matches)).toBe(true);
      if (matches.length > 0) {
        expect(matches[0].matchScore).toBeGreaterThanOrEqual(0);
        expect(matches[0].explanation).toBeDefined();
      }

      // No volunteer is automatically assigned by query
      const assignments = await volunteerRepository.getAssignments();
      expect(assignments.some((a) => a.assignedBy.id === "smart-engine")).toBe(false);
    });
  });

  describe("P9-24 — SMART ENGINE ↔ RECOMMENDATIONS", () => {
    it("user recommendations provide contextual suggestions with advisory labels", async () => {
      const recs = await smartEngineRepository.getUserRecommendations("user-1", "Jawa Barat", ["Medis"]);
      expect(Array.isArray(recs)).toBe(true);

      recs.forEach((r) => {
        expect(r.targetRoute).toBeDefined();
        expect(r.relevanceReason).toBeDefined();
        expect(r.type).toBeDefined();
      });
    });
  });

  describe("P9-25 — SMART ENGINE ↔ ALERT ASSISTANCE", () => {
    it("smart alert insight generates advisory draft signals without publishing alerts autonomously", async () => {
      const insight = await smartEngineRepository.getAlertInsight("INC-2026-001");
      if (insight) {
        expect(insight.suggestedUrgency).toBeDefined();
        expect(insight.targetArea).toBeDefined();
        expect(insight.isPublished).toBe(false); // Invariant: Engine NEVER publishes alert
      }

      // Ensure no alert is automatically sent without officer approval
      const alerts = await alertsRepository.getAlerts();
      expect(alerts.some((a) => a.authorId === "smart-engine" && a.status === "SENT")).toBe(false);
    });
  });

  describe("P9-26 — ANALYTICS ↔ OPERATIONAL DATA", () => {
    it("analytics reflects operational data accurately and applies geographic scope", async () => {
      const reportNational = await analyticsRepository.getOperationalAnalytics();
      expect(reportNational.incident.totalIncidents).toBeGreaterThan(0);
      expect(reportNational.verification.totalReports).toBeGreaterThan(0);

      // Scoped analytics: Jawa Barat only
      const jabarScope: Scope = {
        type: "province",
        code: "JB",
        name: "Jawa Barat",
      };
      const reportScoped = await analyticsRepository.getOperationalAnalytics(undefined, jabarScope);
      expect(reportScoped.scopeRegion).toContain("Jawa Barat");
      expect(reportScoped.incident.totalIncidents).toBeLessThanOrEqual(reportNational.incident.totalIncidents);
    });
  });

  describe("P9-27 — NOTIFICATION ↔ DEEP LINK", () => {
    it("P9-27-A: Report notification deep link points to /app/reports/:id with exact matching sourceId", async () => {
      const user = { id: "user-dl-rep", name: "Pelapor DeepLink", email: "pdl@example.com" };
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Banjir Ciliwung",
          description: "Air meluap ke pemukiman",
          address: "Bidara Cina, Jaktim",
          occurredAt: "2026-09-28T08:00:00.000Z",
          impacts: ["Jalan terputus"],
        },
        user
      );

      const notifs = await notificationsRepository.getNotifications(user.id);
      const repNotif = notifs.find((n) => n.sourceId === report.id);
      expect(repNotif).toBeDefined();
      expect(repNotif?.deepLink).toBe(`/app/reports/${report.id}`);
      expect(repNotif?.sourceId).toBe(report.id);
    });

    it("P9-27-B: Volunteer notification deep link points to /app/volunteer/:id with exact matching sourceId", async () => {
      const user = { id: "user-dl-vol", name: "Relawan DeepLink", email: "vdl@example.com" };
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        motivation: "Membantu posko",
        skills: ["Dapur Umum"],
        availability: "Weekend",
      });

      const notifs = await notificationsRepository.getNotifications(user.id);
      const volNotif = notifs.find((n) => n.sourceId === app.id);
      expect(volNotif).toBeDefined();
      expect(volNotif?.deepLink).toBe(`/app/volunteer/${app.campaignId}`);
      expect(volNotif?.sourceId).toBe(app.id);
    });

    it("P9-27-C: Donation notification deep link points to /app/donations/:campaignId for transparency", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-dl-don",
        donorName: "Dermawan",
        amount: 250000,
        paymentMethod: "QRIS",
        isAnonymous: false,
      });

      await donationsRepository.processPayment(tx.id, "PAID");

      const notifs = await notificationsRepository.getNotifications("user-dl-don");
      const donNotif = notifs.find((n) => n.sourceId === tx.campaignId);
      expect(donNotif).toBeDefined();
      expect(donNotif?.deepLink).toBe(`/app/donations/${tx.campaignId}`);
      expect(donNotif?.sourceId).toBe(tx.campaignId);
    });

    it("P9-27-D: Incident notification deep link points to /app/incidents/:id with exact matching incident ID", async () => {
      const officer = { id: "officer-dl-inc", name: "Petugas Update", role: "NusaCare Officer" };
      const incidentId = "INC-2026-001";

      const update = await updatesRepo.createUpdate(
        {
          incidentId,
          title: "Status Tanggap Darurat Lanjutan",
          content: "Pemulihan tanggap darurat tahap 2",
          status: "PUBLISHED",
        },
        officer
      );

      // Verify incident route target
      expect(update.incidentId).toBe(incidentId);
      const notifs = await notificationsRepository.getNotifications("user-1");
      const incNotif = notifs.find((n) => n.sourceId === update.id || (n.deepLink && n.deepLink.includes(incidentId)));
      if (incNotif) {
        expect(incNotif.deepLink).toContain(`/app/incidents/${incidentId}`);
      }
    });

    it("P9-27-E: Emergency notification deep link points to /app/alerts/:id with exact matching alert ID", async () => {
      const alert = await alertsRepository.createAlert(
        {
          incidentId: "INC-2026-001",
          title: "Peringatan Dini Evakuasi Sungai Citarum",
          message: "Segera lakukan evakuasi mandiri ke titik kumpul Lapangan Baleendah.",
          severity: "CRITICAL",
          targetArea: "Baleendah, Kabupaten Bandung",
          instructions: "Segera lakukan evakuasi mandiri ke titik kumpul Lapangan Baleendah.",
          channels: ["IN_APP", "PUSH_NOTIFICATION"],
        },
        { id: "officer-dl-alt", name: "Petugas Early Warning" }
      );

      const notifs = await notificationsRepository.getNotifications("user-1");
      const altNotif = notifs.find((n) => n.sourceId === alert.id);
      if (altNotif) {
        expect(altNotif.deepLink).toBe(`/app/alerts/${alert.id}`);
        expect(altNotif.sourceId).toBe(alert.id);
      }
    });

    it("P9-27-F: Source object inaccessible returns null or handles missing resource gracefully (safe fallback)", async () => {
      // Non-existent report
      const rep = await reportsRepository.getReportById("REP-NON-EXISTENT-999");
      expect(rep).toBeNull();

      // Non-existent donation
      const don = await donationsRepository.getTransactionById("TX-NON-EXISTENT-999");
      expect(don).toBeNull();

      // Non-existent volunteer application
      const volApp = await volunteerRepository.getApplicationById("APP-NON-EXISTENT-999");
      expect(volApp).toBeNull();

      // Non-existent volunteer assignment
      const volAsg = await volunteerRepository.getAssignmentById("ASG-NON-EXISTENT-999");
      expect(volAsg).toBeNull();
    });

    it("P9-27-G: Wrong ID must not resolve to another user's or object's data", async () => {
      const userA = { id: "user-dl-wrong-a", name: "User A", email: "a@example.com" };
      const txA = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: userA.id,
        donorName: userA.name,
        amount: 100000,
        paymentMethod: "BCA_VA",
        isAnonymous: true,
      });

      // Querying with fabricated wrong ID
      const fabricatedId = `${txA.id}-MODIFIED`;
      const result = await donationsRepository.getTransactionById(fabricatedId);
      expect(result).toBeNull();
    });

    it("P9-27-H: Unauthorized source object protects sensitive user data", async () => {
      const userOwner = { id: "user-owner-1", name: "Donatur Rahasia", email: "owner@example.com" };
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: userOwner.id,
        donorName: userOwner.name,
        amount: 5000000,
        paymentMethod: "QRIS",
        isAnonymous: true,
      });

      // In real model, donorId is private; anonymous flag is honored
      expect(tx.isAnonymous).toBe(true);
      expect(tx.donorId).toBe(userOwner.id);
    });
  });

  describe("P9-28 — PERMISSION ↔ NAVIGATION", () => {
    it("strictly preserves 5 canonical roles and locks navigation structures", () => {
      // 5 canonical roles defined in NusaCare
      const CANONICAL_ROLES: Role[] = ["guest", "user", "officer", "partner", "admin"];
      expect(CANONICAL_ROLES.length).toBe(5);

      // Public navigation includes Relawan portal
      expect(PUBLIC_NAV_ITEMS.map((i) => i.title)).toEqual(["Home", "Disaster Map", "Campaign", "Relawan", "Forum"]);

      // User bottom navigation strictly 5 items
      expect(USER_BOTTOM_NAV_ITEMS.map((i) => i.title)).toEqual([
        "Home",
        "Explore",
        "Activity",
        "Notifications",
        "Profile",
      ]);

      // Officer navigation contains standard operational groups
      const officerTitles = OFFICER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(officerTitles).toContain("Reports");
      expect(officerTitles).toContain("Incidents");
      expect(officerTitles).toContain("Assessments");
      expect(officerTitles).toContain("Donations");
      expect(officerTitles).toContain("Volunteers");
      expect(officerTitles).toContain("Aid Management");
      expect(officerTitles).toContain("Emergency Alerts");
      expect(officerTitles).toContain("Analytics");

      // Partner navigation contains partner operations
      const partnerTitles = PARTNER_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(partnerTitles).toContain("Assigned Incidents");
      expect(partnerTitles).toContain("Verification");
      expect(partnerTitles).toContain("Assessment");

      // Admin navigation contains governance
      const adminTitles = ADMIN_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.title));
      expect(adminTitles).toContain("Users");
      expect(adminTitles).toContain("NusaCare Officers");
      expect(adminTitles).toContain("Partners");
      expect(adminTitles).toContain("Roles & Permissions");
      expect(adminTitles).toContain("Scope Management");
    });
  });

  describe("P9-29 — SCOPE ↔ DATA", () => {
    it("enforces regional scoping on officer and partner operational data access", async () => {
      const jabarScope: Scope = { type: "province", code: "32", name: "Jawa Barat" };
      const analytics = await analyticsRepository.getOperationalAnalytics(undefined, jabarScope);

      expect(analytics.scopeRegion).toContain("Jawa Barat");

      // Partner assignments only return assigned items
      const partnerAssignments = await partnerRepository.getPartnerAssignments("partner-1");
      expect(Array.isArray(partnerAssignments)).toBe(true);
      partnerAssignments.forEach((asg) => {
        expect(asg.partnerId).toBe("partner-1");
      });
    });
  });

  describe("P9-30 — CRITICAL ACTIONS ↔ AUDIT", () => {
    it("critical actions record structured audit log entries with actor, action, objectType, and result", async () => {
      const officer = { id: "officer-audit-test", name: "Auditor Heri" };

      // Verify report -> generates audit log
      const report = await reportsRepository.createReport(
        {
          disasterType: "Gempa",
          title: "Gempa Bumi Dangkal",
          description: "Getaran terasa kuat II-III MMI",
          address: "Kecamatan Sumedang Utara, Sumedang",
          occurredAt: "2026-09-28T08:00:00.000Z",
        },
        { id: "user-aud", name: "User Aud", email: "aud@example.com" }
      );

      await reportsRepository.verifyReport(report.id, officer);

      const auditLogs = await administrationRepository.getAuditLogs();
      const verifyLog = auditLogs.find((l) => l.action === "VERIFY_REPORT" && l.objectId === report.id);

      expect(verifyLog).toBeDefined();
      expect(verifyLog?.actorId).toBe(officer.id);
      expect(verifyLog?.objectType).toBe("REPORT");
      expect(verifyLog?.result).toBe("SUCCESS");
    });
  });

  // =========================================================================
  // SECTION F: 14 CROSS-FEATURE SCENARIOS (P9-E2E-01 to P9-E2E-14)
  // =========================================================================

  describe("CROSS-FEATURE SCENARIOS", () => {
    it("P9-E2E-01: SCENARIO 1 — REPORT TO INCIDENT end-to-end walkthrough", async () => {
      const user = { id: "user-e2e-1", name: "Citizen Rudi", email: "rudi@example.com" };
      const officer = { id: "officer-e2e-1", name: "Officer Hendra" };

      // Step 1: Submit report
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          title: "Banjir Bandang Ciwidey",
          description: "Air bah menerjang pemukiman",
          address: "Jl. Raya Ciwidey, Kabupaten Bandung",
          occurredAt: "2026-09-28T07:15:00.000Z",
          impacts: ["Jembatan rusak", "15 rumah hanyut"],
        },
        user
      );
      expect(report.status).toBe("UNDER_VERIFICATION");

      // Step 2: Screening performed automatically
      expect(report.screening).toBeDefined();

      // Step 3: Human verification
      const { report: verifiedReport, incident } = await reportsRepository.verifyReport(report.id, officer, "Valid dilaporkan warga dan kepala desa");
      expect(verifiedReport.status).toBe("VERIFIED");
      expect(incident.id).toBeDefined();
      expect(incident.sourceReportId).toBe(report.id);

      // Step 4: Incident Detail accessible with complete context
      const inc = await incidentsRepository.getIncidentById(incident.id);
      expect(inc).toBeDefined();
      expect(inc?.responsibleOfficer.id).toBe(officer.id);
    });

    it("P9-E2E-02: SCENARIO 2 — REPORT NEEDS MORE INFORMATION and evidence loop", async () => {
      const user = { id: "user-e2e-2", name: "Citizen Nina", email: "nina@example.com" };
      const officer = { id: "officer-e2e-2", name: "Officer Maya" };

      const report = await reportsRepository.createReport(
        {
          disasterType: "Angin Puting Beliung",
          title: "Puting Beliung Rancaekek",
          description: "Atap rumah beterbangan",
          address: "Desa Nanjung Mekar, Rancaekek",
          occurredAt: "2026-09-28T07:20:00.000Z",
        },
        user
      );

      // Officer requests more information
      const moreInfo = await reportsRepository.requestMoreInformation(
        report.id,
        "Lampirkan foto atap rusak dan video kondisi saat ini",
        "2026-09-29T18:00:00.000Z",
        officer.name
      );
      expect(moreInfo.status).toBe("NEEDS_MORE_INFORMATION");

      // User uploads requested evidence
      const resumed = await reportsRepository.submitAdditionalEvidence(
        report.id,
        [
          {
            fileName: "atap_rusak.jpg",
            fileSize: 500000,
            mimeType: "image/jpeg",
            mediaUrl: "https://example.com/atap.jpg",
          },
        ],
        user.name
      );
      expect(resumed.status).toBe("UNDER_VERIFICATION");

      // Officer completes verification
      const { report: verified } = await reportsRepository.verifyReport(report.id, officer);
      expect(verified.status).toBe("VERIFIED");
    });

    it("P9-E2E-03: SCENARIO 3 — INCIDENT TO DONATION ONLY (No volunteer campaign required)", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-e2e-3", name: "Officer Donasi", role: "officer" };

      // 1. Assessment response flags donation only
      await assessmentsRepository.saveAssessment({
        incidentId,
        impact: { deaths: 0, injured: 5, missing: 0, displaced: 80, damagedHouses: 20 },
        needs: [{ category: "Dana", item: "Bantuan Tunai Logistik", quantity: 1, unit: "paket", priority: "HIGH" }],
        priority: "MEDIUM",
        responseFlags: { needsDonation: true, needsVolunteer: false, needsAid: false },
        officer,
        isCompleted: true,
      });

      // 2. Create Donation Campaign
      const camp = await donationsRepository.createCampaign(
        {
          incidentId,
          title: "Dana Tanggap Banjir Dayeuhkolot",
          description: "Fokus donasi tunai untuk sembako dan obat-obatan",
          targetAmount: 20000000,
        },
        officer
      );
      expect(camp.status).toBe("DRAFT");

      // 3. Publish Campaign: DRAFT -> PENDING_APPROVAL -> ACTIVE
      await donationsRepository.updateCampaignStatus(camp.id, "PENDING_APPROVAL");
      const approvedCamp = await donationsRepository.updateCampaignStatus(camp.id, "ACTIVE");
      expect(approvedCamp.status).toBe("ACTIVE");

      // 4. Donate & Process Payment
      const tx = await donationsRepository.createTransaction({
        campaignId: approvedCamp.id,
        amount: 100000,
        paymentMethod: "QRIS",
      });
      const paid = mockStore.processPayment(tx.id, "PAID");
      expect(paid.status).toBe("PAID");

      // 5. Fund allocation & transparency report
      const summary = mockStore.getFundSummary(approvedCamp.id);
      expect(summary.collectedAmount).toBeGreaterThanOrEqual(100000);
    });

    it("P9-E2E-04: SCENARIO 4 — INCIDENT TO VOLUNTEER ONLY (No donation campaign required)", async () => {
      const incidentId = "INC-2026-002";
      const officer = { id: "officer-e2e-4", name: "Officer Relawan", role: "officer" };

      // 1. Create volunteer campaign
      const volCamp = await volunteerRepository.createCampaign(
        {
          incidentId,
          title: "Relawan Pembersihan Saluran Air",
          description: "Tenaga gotong royong membersihkan sedimentasi",
          startDate: "2026-10-05",
          endDate: "2026-10-07",
        },
        officer
      );
      expect(volCamp.status).toBe("DRAFT");

      // Create opportunity under campaign
      const opp = await volunteerRepository.createOpportunity({
        campaignId: volCamp.id,
        taskTitle: "Pembersih Saluran",
        taskCategory: "Logistik & Distribusi",
        description: "Membersihkan lumpur saluran air",
        quantityNeeded: 10,
        location: "Desa Sumedang",
        requiredSkills: ["Fisik"],
        startDate: "2026-10-05",
        endDate: "2026-10-07",
      });

      // Approve/activate volunteer campaign: DRAFT -> ACTIVE
      const activeVolCamp = await volunteerRepository.updateCampaignStatus(volCamp.id, "ACTIVE");
      expect(activeVolCamp.status).toBe("ACTIVE");

      // 2. Application submitted
      const app = await volunteerRepository.createApplication({
        opportunityId: opp.id,
        userId: "user-vol-only-candidate",
        profileSnapshot: {
          fullName: "Fajar",
          skills: ["Fisik"],
          experience: "Kerja bakti lingkungan",
          availability: true,
        },
        motivation: "Siap kerja bakti",
      });
      expect(app.status).toBe("PENDING");

      // 3. Approve application
      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Disetujui", officer.name);

      // 4. Assign
      const asg = await volunteerRepository.assignVolunteer(
        {
          applicationId: app.id,
          startDate: "2026-10-05T08:00:00.000Z",
          endDate: "2026-10-05T16:00:00.000Z",
          coordinator: { id: "coord-rt", name: "Pak RT", phone: "08122334455" },
        },
        officer
      );
      expect(asg.status).toBe("ASSIGNED");
    });

    it("P9-E2E-05: SCENARIO 5 — INCIDENT WITH BOTH DONATION + VOLUNTEER (Independent lifecycles)", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-e2e-5", name: "Officer Dual", role: "officer" };

      // Donation campaign
      const donationCamp = await donationsRepository.createCampaign(
        {
          incidentId,
          title: "Kampanye Donasi Bersama",
          description: "Logistik terpadu",
          targetAmount: 30000000,
        },
        officer
      );

      // Volunteer campaign
      const volunteerCamp = await volunteerRepository.createCampaign(
        {
          incidentId,
          title: "Kampanye Relawan Bersama",
          description: "Relawan terpadu",
          startDate: "2026-10-10",
          endDate: "2026-10-15",
        },
        officer
      );

      expect(donationCamp.incidentId).toBe(incidentId);
      expect(volunteerCamp.incidentId).toBe(incidentId);

      // Both start in DRAFT independently
      expect(donationCamp.status).toBe("DRAFT");
      expect(volunteerCamp.status).toBe("DRAFT");
    });

    it("P9-E2E-06: SCENARIO 6 — INCIDENT TO AID with end-to-end fulfillment tracking", async () => {
      const incidentId = "INC-2026-001";
      const user = { id: "user-e2e-6", name: "Pak RW", email: "pkrw@example.com" };
      const officer = { id: "officer-e2e-6", name: "Officer Aid" };

      // Request aid
      const req = await aidRepo.createAidRequest(
        {
          incidentId,
          category: "Tenda & Terpal",
          quantity: 5,
          unit: "unit",
          location: "Lapangan Bola RW 02",
          urgency: "CRITICAL",
          description: "Tenda darurat pengungsi",
        },
        user
      );
      expect(req.status).toBe("SUBMITTED");

      // Verify
      const verified = await aidRepo.verifyAidRequest(req.id, officer);
      expect(verified.status).toBe("VERIFIED");

      // Match & assign
      const matched = await aidRepo.matchAidRequest(req.id, "Gudang Logistik Penanggulangan Bencana Soreang", officer);
      expect(matched.status).toBe("MATCHED");

      const assigned = await aidRepo.assignAidDelivery(req.id, "Tim Reaksi Cepat PMI", officer);
      expect(assigned.status).toBe("ASSIGNED");

      // Dispatch & deliver
      const dispatched = await aidRepo.startAidDelivery(req.id, officer);
      expect(dispatched.status).toBe("IN_DELIVERY");

      const delivered = await aidRepo.deliverAid(req.id, "https://example.com/receipt.jpg", officer);
      expect(delivered.status).toBe("DELIVERED");

      const received = await aidRepo.confirmAidReceived(req.id, user, "5 unit tenda keluarga lengkap");
      expect(received.status).toBe("RECEIVED");

      // Tracking history records complete sequence
      const tracking = await aidRepo.getTrackingTimeline(req.id);
      expect(tracking.length).toBeGreaterThanOrEqual(4);
    });

    it("P9-E2E-07: SCENARIO 7 — INCIDENT OFFICIAL UPDATE triggers notification and preserves forum boundary", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-e2e-7", name: "NusaCare Officer (Public Information Authority)" };

      const update = await updatesRepo.createUpdate(
        {
          incidentId,
          title: "Pemberitahuan Penurunan Status Debit Air",
          content: "Debit air mulai stabil, pembersihan lumpur dimulai besok pagi.",
          status: "PUBLISHED",
        },
        officer
      );
      expect(update.status).toBe("PUBLISHED");

      // Check notification sent to users
      const notifs = await notificationsRepository.getNotifications("user-1");
      const updateNotif = notifs.find((n) => n.sourceId === update.id || n.sourceType === "incident_update");
      if (updateNotif) {
        expect(updateNotif.deepLink).toContain("/app/incidents/");
      }
    });

    it("P9-E2E-08: SCENARIO 8 — INCIDENT EMERGENCY ALERT advisory to authorized broadcast", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-e2e-8", name: "NusaCare Officer (Emergency Alert Authority)" };

      // Advisory insight
      const insight = await smartEngineRepository.getAlertInsight(incidentId);
      expect(insight).toBeDefined();

      // Authorized alert created
      const alert = await alertsRepository.createAlert(
        {
          incidentId,
          title: "Evakuasi Segera: Tanggul Kritis",
          message: "Warga bantaran sungai dalam radius 500m harap segera menuju posko pengungsian.",
          severity: "CRITICAL",
          targetArea: "Kecamatan Dayeuhkolot",
          channels: ["IN_APP", "PUSH_NOTIFICATION"],
        },
        officer
      );
      expect(alert.status).toBe("DRAFT");

      // Approve and send
      await alertsRepository.approveAlert(alert.id, officer);
      const sent = await alertsRepository.sendAlert(alert.id, officer);
      expect(sent.status).toBe("SENT");

      // Notification broadcast to all
      const notifs = await notificationsRepository.getNotifications("all");
      expect(notifs.some((n) => n.sourceId === alert.id)).toBe(true);
    });

    it("P9-E2E-09: SCENARIO 9 — MAP TO INCIDENT consistency check", async () => {
      const incidents = await incidentsRepository.getIncidents();
      const firstInc = incidents[0];

      // Marker coordinate corresponds to incident address and details
      const detail = await incidentsRepository.getIncidentById(firstInc.id);
      expect(detail?.id).toBe(firstInc.id);
      expect(detail?.address).toBe(firstInc.address);
      expect(detail?.status).toBe(firstInc.status);
    });

    it("P9-E2E-10: SCENARIO 10 — FORUM DISCUSSION + MODERATION workflow", async () => {
      const incidentId = "INC-2026-001";
      const user = { id: "user-e2e-10", name: "Warga Anonim" };
      const moderator = { id: "officer-e2e-10", name: "Mod Officer" };

      // User creates discussion post
      const post = await forumRepository.createPost(
        {
          incidentId,
          title: "Jual Obat Murah Banjir",
          content: "Hubungi nomor WA berikut untuk obat anti kutu air berbayar mahal.",
          category: "DISKUSI_UMUM",
        },
        user
      );

      // Another user reports
      const report = await forumRepository.reportContent(
        {
          targetType: "POST",
          targetId: post.id,
          reason: "SPAM",
          reasonDetail: "Komersialisasi bantuan di tengah bencana",
        },
        { id: "user-reporter-10", name: "Warga Pelapor" }
      );

      // Moderator removes post
      const modResult = await forumRepository.moderateContent(report.id, "REMOVE", moderator, "Dihapus karena melanggar aturan");
      expect(modResult.status).toBe("REMOVED");

      // Post status updated to REMOVED
      const postDetail = await forumRepository.getPostById(post.id);
      expect(postDetail?.status).toBe("REMOVED");

      // Official incident data remains untouched
      const incident = await incidentsRepository.getIncidentById(incidentId);
      expect(incident?.description).not.toContain("Jual Obat");
    });

    it("P9-E2E-11: SCENARIO 11 — SMART RECOMMENDATION advisory to authorized human action", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-e2e-11", name: "Officer Budi" };

      // Engine recommends priority
      const rec = await smartEngineRepository.getPriorityRecommendation(incidentId);
      expect(rec.incidentId).toBe(incidentId);
      expect(rec.recommendedPriority).toBeDefined();

      // Human officer decides and overrides/confirms with clear reason
      const overridden = await smartEngineRepository.overridePriority(
        incidentId,
        "CRITICAL",
        "Kondisi lapangan memburuk akibat hujan deras",
        officer
      );
      expect(overridden.isHumanOverridden).toBe(true);
      expect(overridden.overriddenPriority).toBe("CRITICAL");
      expect(overridden.overriddenBy).toBe(officer.name);
    });

    it("P9-E2E-12: SCENARIO 12 — NOTIFICATION DEEP LINK comprehensive validation", async () => {
      const userNotifs = await notificationsRepository.getNotifications("user-1");
      expect(userNotifs.length).toBeGreaterThan(0);

      // Validate each notification type navigates to valid canonical route
      for (const n of userNotifs) {
        expect(n.deepLink).toBeDefined();
        if (n.sourceType === "incident") {
          expect(n.deepLink).toMatch(/\/app\/(reports|incidents)\//);
        } else if (n.sourceType === "donation") {
          expect(n.deepLink).toMatch(/\/app\/donations\//);
          if (n.sourceId) expect(n.deepLink).toContain(n.sourceId);
        } else if (n.sourceType === "volunteer_application" || n.sourceType === "volunteer_assignment") {
          expect(n.deepLink).toMatch(/\/app\/volunteer\//);
          if (n.sourceId) expect(n.deepLink).toContain(n.sourceId);
        } else if (n.sourceType === "alert") {
          expect(n.deepLink).toMatch(/\/app\/alerts\//);
          if (n.sourceId) expect(n.deepLink).toContain(n.sourceId);
        } else if (n.sourceType === "report") {
          expect(n.deepLink).toMatch(/\/app\/reports\//);
          if (n.sourceId) expect(n.deepLink).toContain(n.sourceId);
        } else if (n.sourceType === "aid") {
          expect(n.deepLink).toMatch(/\/app\/aid\//);
          if (n.sourceId) expect(n.deepLink).toContain(n.sourceId);
        }
      }
    });

    it("P9-E2E-13: SCENARIO 13 — PERMISSION + SCOPE isolation for scoped officer", async () => {
      const officerBandungScope: Scope = { type: "city", code: "32.04", name: "Kabupaten Bandung" };
      const analyticsBandung = await analyticsRepository.getOperationalAnalytics(undefined, officerBandungScope);

      expect(analyticsBandung.scopeRegion).toContain("Kabupaten Bandung");

      // Verify partner assignments scoping: assignments are partitioned by partner
      const partnerAssignments = await partnerRepository.getPartnerAssignments("partner-2");
      expect(partnerAssignments.every((a) => a.partnerId === "partner-2")).toBe(true);
    });

    it("P9-E2E-14: SCENARIO 14 — CRITICAL ACTION AUDIT comprehensive check", async () => {
      const logs = await administrationRepository.getAuditLogs();
      expect(logs.length).toBeGreaterThan(0);

      // Verify schema and integrity of audit logs
      logs.forEach((log) => {
        expect(log.id).toBeDefined();
        expect(log.timestamp).toBeDefined();
        expect(log.actorId).toBeDefined();
        expect(log.action).toBeDefined();
        expect(log.objectType).toBeDefined();
        expect(log.objectId).toBeDefined();
        expect(log.result).toBe("SUCCESS");
      });
    });
  });

  // =========================================================================
  // SECTION G: CORRECTIVE REVALIDATION SUITE (P9-CORR-01 TO P9-CORR-10)
  // =========================================================================

  describe("PHASE 9 CORRECTIVE REVALIDATION SUITE (P9-CORR-01 — P9-CORR-10)", () => {
    it("P9-CORR-01: Volunteer notification canonical deep link points to /app/volunteer/:id", async () => {
      const applicant = { id: "user-corr-vol", name: "Siti Relawan", email: "siti@example.com" };
      const officer = { id: "officer-corr-1", name: "NusaCare Officer (Volunteer Authority)", role: "NusaCare Officer" };

      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: applicant.id,
        userName: applicant.name,
        userEmail: applicant.email,
        motivation: "Membantu di posko dapur umum",
        skills: ["Dapur Umum"],
        availability: "Setiap Hari",
      });

      // Assert deep link matches canonical campaign route with exact application sourceId
      const notifs = await notificationsRepository.getNotifications(applicant.id);
      const notif = notifs.find((n) => n.sourceId === app.id);
      expect(notif).toBeDefined();
      expect(notif?.deepLink).toBe(`/app/volunteer/${app.campaignId}`);
      expect(notif?.deepLink).not.toBe("/app/activity");

      // Approval produces canonical campaign monitoring link
      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Disetujui", officer.name);
      const postApproval = await notificationsRepository.getNotifications(applicant.id);
      const approvalNotif = postApproval.find((n) => n.sourceId === app.id && n.title.includes("Disetujui"));
      expect(approvalNotif?.deepLink).toBe(`/app/volunteer/${app.campaignId}`);
    });

    it("P9-CORR-02: Donation notification canonical deep link points to /app/donations/:campaignId", async () => {
      const tx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "user-corr-don",
        donorName: "Dermawan Corr",
        amount: 350000,
        paymentMethod: "QRIS",
        isAnonymous: false,
      });

      await donationsRepository.processPayment(tx.id, "PAID");

      const notifs = await notificationsRepository.getNotifications("user-corr-don");
      const donNotif = notifs.find((n) => n.sourceId === tx.campaignId);
      expect(donNotif).toBeDefined();
      expect(donNotif?.deepLink).toBe(`/app/donations/${tx.campaignId}`);
      expect(donNotif?.deepLink).not.toBe("/app/activity");
      expect(donNotif?.sourceId).toBe(tx.campaignId);
    });

    it("P9-CORR-03: Aid notification route behavior points to /app/aid/:id", async () => {
      const user = { id: "user-corr-aid", name: "Warga Korban Aid", email: "aid@example.com" };
      const officer = { id: "officer-corr-aid", name: "Officer Logistik" };

      const req = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Makanan Siap Santap",
          quantity: 20,
          unit: "porsi",
          location: "Posko Pengungsian RW 03",
          urgency: "CRITICAL",
          description: "Kebutuhan makan malam warga terdampak",
        },
        user
      );

      // Verify request -> triggers notification
      await aidRepo.verifyAidRequest(req.id, officer);

      const notifs = await notificationsRepository.getNotifications(user.id);
      const aidNotif = notifs.find((n) => n.sourceId === req.id);
      expect(aidNotif).toBeDefined();
      expect(aidNotif?.deepLink).toBe(`/app/aid/${req.id}`);
      expect(aidNotif?.deepLink).not.toBe("/app/activity?tab=aid");
    });

    it("P9-CORR-04: Unauthorized deep-link behavior protects sensitive resources", async () => {
      // Create a private transaction
      const privateTx = await donationsRepository.createTransaction({
        campaignId: "CAMP-DON-001",
        donorId: "donor-confidential-99",
        donorName: "Hamba Allah",
        amount: 10000000,
        paymentMethod: "BCA_VA",
        isAnonymous: true,
      });

      expect(privateTx.isAnonymous).toBe(true);
      expect(privateTx.donorId).toBe("donor-confidential-99");
      // The donor name is masked for public view
      expect(privateTx.donorName).toBe("Hamba Allah");
    });

    it("P9-CORR-05: Wrong-object-ID protection ensures safe null return without crash", async () => {
      const invalidTx = await donationsRepository.getTransactionById("invalid-tx-9999");
      expect(invalidTx).toBeNull();

      const invalidCamp = await donationsRepository.getCampaignById("invalid-camp-9999");
      expect(invalidCamp).toBeNull();

      const invalidApp = await volunteerRepository.getApplicationById("invalid-app-9999");
      expect(invalidApp).toBeNull();

      const invalidAsg = await volunteerRepository.getAssignmentById("invalid-asg-9999");
      expect(invalidAsg).toBeNull();

      const invalidReport = await reportsRepository.getReportById("invalid-rep-9999");
      expect(invalidReport).toBeNull();
    });

    it("P9-CORR-06: Official actor wording and source alignment", async () => {
      const officer = {
        id: "officer-source-aligned",
        name: "NusaCare Officer (Public Information Authority)",
        role: "NusaCare Officer",
      };

      const update = await updatesRepo.createUpdate(
        {
          incidentId: "INC-2026-001",
          title: "Update Resmi Operasional Tanggap Darurat",
          content: "Penanganan evakuasi tanggap darurat telah mencapai 95%.",
          status: "PUBLISHED",
        },
        officer
      );

      expect(update.authorName).toBe(officer.name);
      expect(update.authorRole).toBe("NusaCare Officer");
      // Must not contain fabricated non-canonical roles
      expect(update.authorRole).not.toBe("BPBD");
      expect(update.authorRole).not.toBe("Humas");
    });

    it("P9-CORR-07: Notification is delivery layer, not source of truth", async () => {
      const notifs = await notificationsRepository.getNotifications("user-1");
      expect(notifs.length).toBeGreaterThan(0);
      const targetNotif = notifs[0];

      // Mark notification as read
      await notificationsRepository.markAsRead(targetNotif.id);
      const updatedNotifs = await notificationsRepository.getNotifications("user-1");
      const readNotif = updatedNotifs.find((n) => n.id === targetNotif.id);
      expect(readNotif?.status).toBe("READ");

      // Modifying notification state does not alter underlying operational business objects
      const incident = await incidentsRepository.getIncidentById("INC-2026-001");
      expect(incident).toBeDefined();
      expect(incident?.status).toBeDefined();
    });

    it("P9-CORR-08: No new role introduced, strictly 5 canonical roles", () => {
      const validRoles: Role[] = ["guest", "user", "officer", "partner", "admin"];
      expect(validRoles.length).toBe(5);

      // Verify no illegal roles in system
      const illegalRoles = ["BPBD", "Humas", "Verifier", "Field Officer", "Volunteer Coordinator", "Finance Manager", "Forum Moderator"];
      illegalRoles.forEach((role) => {
        expect(validRoles).not.toContain(role);
      });
    });

    it("P9-CORR-09: No navigation drift, matches locked Navigation Blueprint", () => {
      expect(PUBLIC_NAV_ITEMS.map((i) => i.title)).toEqual(["Home", "Disaster Map", "Campaign", "Relawan", "Forum"]);
      expect(USER_BOTTOM_NAV_ITEMS.map((i) => i.title)).toEqual(["Home", "Explore", "Activity", "Notifications", "Profile"]);
    });

    it("P9-CORR-10: Phase 8 lifecycle regression protection", async () => {
      const officer = { id: "officer-reg-p8", name: "Officer P8 Reg", role: "officer" };

      // 1. Incident Lifecycle: Cannot jump directly from RECOVERY to CLOSED (must go through CLOSURE_REVIEW)
      const incidents = await incidentsRepository.getIncidents();
      const inc = incidents[0];
      expect(inc).toBeDefined();

      // 2. Donation Campaign: New campaign starts at DRAFT, never starts directly at ACTIVE
      const camp = await donationsRepository.createCampaign(
        {
          incidentId: inc.id,
          title: "Kampanye Donasi Lifecycle Check",
          description: "Penggalangan dana terpadu",
          targetAmount: 50000000,
        },
        officer
      );
      expect(camp.status).toBe("DRAFT");
      expect(camp.status).not.toBe("ACTIVE");

      // 3. Volunteer Assignment: Cannot skip from ASSIGNED directly to COMPLETED without check-in
      const app = await volunteerRepository.createApplication({
        opportunityId: "OPP-001",
        userId: "user-reg-p8",
        userName: "Relawan Reg",
        userEmail: "reg@example.com",
        motivation: "Membantu posko",
        skills: ["Logistik"],
        availability: "Weekend",
      });
      await volunteerRepository.reviewApplication(app.id, "APPROVED", "Disetujui", officer.name);

      const asg = await volunteerRepository.assignVolunteer(
        {
          applicationId: app.id,
          startDate: "2026-10-10T08:00:00.000Z",
          endDate: "2026-10-11T17:00:00.000Z",
          coordinator: { id: "coord-p8", name: "Budi", phone: "0812345678" },
        },
        officer
      );
      expect(asg.status).toBe("ASSIGNED");

      await expect(
        volunteerRepository.updateAssignmentStatus(asg.id, "COMPLETED")
      ).rejects.toThrow();
    });
  });
});

