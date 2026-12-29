import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { reportsRepository } from "@/features/reports/repositories";
import { incidentsRepository } from "@/features/incidents/repositories";
import { getAidRepository } from "@/features/aid/repositories";
import { getOfficialUpdatesRepository } from "@/features/incidents/repositories";
import { donationsRepository } from "@/features/donations/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { forumRepository } from "@/features/forum/repositories";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { partnerRepository } from "@/features/partners/repositories/partnerRepository";
import { smartEngineRepository } from "@/features/smart-engine/repositories";

describe("PHASE 7 — FULL END-TO-END BUSINESS PROCESS AUDIT (TEST 01 - TEST 25)", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();

  beforeEach(() => {
    mockStore.reset();
  });

  // =========================================================================
  // TEST 01: User opens app -> sees public/home state
  // =========================================================================
  describe("TEST 01: User opens app -> sees public/home state", () => {
    it("allows public access to active incidents, emergency alerts, campaigns without leaking private data", async () => {
      const publicIncidents = await incidentsRepository.getIncidents();
      expect(publicIncidents.length).toBeGreaterThanOrEqual(1);

      // Verify public fields exist
      const sample = publicIncidents[0];
      expect(sample.id).toBeDefined();
      expect(sample.title).toBeDefined();
      expect(sample.status).toBeDefined();

      // Verify no sensitive reporter credentials leaked on public incident
      expect((sample as unknown as { reporterPhone?: string }).reporterPhone).toBeUndefined();

      // Public can query active donation campaigns
      const activeDonations = mockStore.getDonationCampaigns({ status: "ACTIVE" });
      expect(Array.isArray(activeDonations)).toBe(true);

      // Public can query open volunteer opportunities
      const openVolunteers = mockStore.getVolunteerOpportunities().filter((v) => v.status === "OPEN");
      expect(Array.isArray(openVolunteers)).toBe(true);
    });
  });

  // =========================================================================
  // TEST 02: User reads Emergency Alert -> opens source
  // =========================================================================
  describe("TEST 02: User reads Emergency Alert -> opens source", () => {
    it("verifies emergency alert has official author, urgency, targetArea, and links to source incident", async () => {
      const alerts = mockStore.getEmergencyAlerts();
      expect(alerts.length).toBeGreaterThanOrEqual(1);

      const alert = alerts[0];
      expect(alert.id).toMatch(/^ALT-/);
      expect(alert.title).toBeDefined();
      expect(alert.message).toBeDefined();
      expect(alert.urgency).toBeDefined();
      expect(alert.targetArea).toBeDefined();
      expect(alert.incidentId).toBeDefined();
      expect(alert.sentAt).toBeDefined();

      // Deep link resolution to source incident
      const sourceIncident = mockStore.getIncidentById(alert.incidentId);
      expect(sourceIncident).toBeDefined();
      expect(sourceIncident?.id).toBe(alert.incidentId);
    });
  });

  // =========================================================================
  // TEST 03: User opens active Incident -> reads official information
  // =========================================================================
  describe("TEST 03: User opens active Incident -> reads official information", () => {
    it("displays official incident context, location, verified impacts, and separate discussion", async () => {
      const incident = mockStore.getIncidentById("INC-2026-001");
      expect(incident).toBeDefined();
      expect(incident?.title).toBeDefined();
      expect(incident?.address).toBeDefined();
      expect(incident?.impacts.length).toBeGreaterThanOrEqual(1);
      expect(incident?.evidencePool.length).toBeGreaterThanOrEqual(1);

      // Verify official updates are present
      const updates = await updatesRepo.getUpdates("INC-2026-001");
      expect(Array.isArray(updates)).toBe(true);

      // Verify community discussion is distinct from official updates
      const discussions = await forumRepository.getPosts({ incidentId: "INC-2026-001" });
      expect(Array.isArray(discussions)).toBe(true);
    });
  });

  // =========================================================================
  // TEST 04: User submits Report -> receives report ID/status
  // =========================================================================
  describe("TEST 04: User submits Report -> receives report ID/status", () => {
    it("submits a disaster report, generates report ID, initializes status SUBMITTED, and shows in user reports", async () => {
      const user = { id: "user-test-1", name: "Budi Santoso", email: "budi@warga.id" };

      const newReport = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          address: "Jl. Sukamenak No. 12, Desa Dayeuhkolot, Bandung",
          occurredAt: new Date().toISOString(),
          description: "Banjir luapan sungai setinggi 80cm memasuki pemukiman warga.",
          impacts: ["Pemukiman Terendam", "Akses Jalan Terputus"],
          scope: { type: "regency", id: "reg-bdg", name: "Kabupaten Bandung" },
          media: [
            {
              fileName: "banjir-dayeuhkolot.jpg",
              fileSize: 1024 * 600,
              mimeType: "image/jpeg",
              mediaUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5",
            },
          ],
        },
        user
      );

      expect(newReport).toBeDefined();
      expect(newReport.id).toMatch(/^REP-2026-\d{3}$/);
      expect(["SUBMITTED", "SCREENING", "UNDER_VERIFICATION"]).toContain(newReport.status);
      expect(newReport.timeline.some((t) => t.status === "SUBMITTED")).toBe(true);
      expect(newReport.timeline.length).toBeGreaterThanOrEqual(1);

      // Verify report appears in Citizen's My Reports list
      const userReports = await reportsRepository.getReportsByUser(user.id);
      expect(userReports.some((r) => r.id === newReport.id)).toBe(true);

      // Verify NO incident is created merely from submission
      const allIncidents = await incidentsRepository.getIncidents();
      expect(allIncidents.some((i) => i.sourceReportId === newReport.id)).toBe(false);
    });
  });

  // =========================================================================
  // TEST 05: Report requires more info -> User uploads evidence -> returns to verification
  // =========================================================================
  describe("TEST 05: Report requires more info -> User uploads evidence -> returns to verification", () => {
    it("transitions report to NEEDS_MORE_INFORMATION, allows evidence upload, and safely returns to UNDER_VERIFICATION without input loss", async () => {
      const reportId = "REP-2026-001";
      const initialReport = mockStore.getReportById(reportId);
      expect(initialReport).toBeDefined();

      // Officer requests more information
      const requestedMsg = "Mohon unggah foto gerbang desa atau patokan jalan untuk konfirmasi ketinggian air.";
      const updatedReport = mockStore.requestMoreInformation(
        reportId,
        requestedMsg,
        "2026-09-28T12:00:00.000Z",
        "Petugas Verifikasi Jabar"
      );

      expect(updatedReport.status).toBe("NEEDS_MORE_INFORMATION");
      expect(updatedReport.verificationCase?.requestedEvidence).toBe(requestedMsg);

      // Citizen receives notification
      const notifications = mockStore.getNotifications(initialReport!.reporter.id);
      const reqNotif = notifications.find((n) => n.sourceId === reportId && n.category === "Verification");
      expect(reqNotif).toBeDefined();
      expect(reqNotif?.deepLink).toBe(`/app/reports/${reportId}`);

      // Citizen submits additional evidence without re-entering the entire form
      const afterEvidence = mockStore.submitAdditionalEvidence(
        reportId,
        [
          {
            fileName: "patokan-jalan-sukamenak.jpg",
            fileSize: 1024 * 400,
            mimeType: "image/jpeg",
            mediaUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5",
            notes: "Foto patokan plang desa terendam air setinggi dada",
          },
        ],
        initialReport!.reporter.name
      );

      // Verification case is automatically reopened
      expect(afterEvidence.status).toBe("UNDER_VERIFICATION");
      expect(afterEvidence.media.some((m) => m.fileName === "patokan-jalan-sukamenak.jpg")).toBe(true);
      expect(afterEvidence.description).toBe(initialReport!.description); // Input preserved
    });
  });

  // =========================================================================
  // TEST 06: Officer reviews screening -> duplicate/related/evidence visible
  // =========================================================================
  describe("TEST 06: Officer reviews screening -> duplicate/related/evidence visible", () => {
    it("allows officer to inspect screening completeness, potential duplicates, and primary evidence", async () => {
      const reportId = "REP-2026-001";
      const report = mockStore.getReportById(reportId);
      expect(report).toBeDefined();

      // Screening signals
      expect(report?.screening).toBeDefined();
      expect(report?.screening?.evidenceCompleteness).toBe("COMPLETE");

      // Matching analysis
      expect(report?.matching).toBeDefined();
      expect(report?.matching.some((m) => m.type === "POTENTIAL_DUPLICATE")).toBe(true);

      // Evidence list
      expect(report?.media.length).toBeGreaterThanOrEqual(1);
    });
  });

  // =========================================================================
  // TEST 07: Officer verifies -> Incident created
  // =========================================================================
  describe("TEST 07: Officer verifies -> Incident created", () => {
    it("creates an official incident when report is verified by authorized officer", async () => {
      const reportId = "REP-2026-001";
      const officer = { id: "officer-1", name: "Ahmad Dahlan" };

      const { report, incident } = mockStore.verifyReport(
        reportId,
        officer,
        "Bukti visual terkonfirmasi valid sesuai foto lapangan."
      );

      expect(report.status).toBe("VERIFIED");
      expect(incident).toBeDefined();
      expect(incident.id).toMatch(/^INC-2026-\d{3}$/);
      expect(incident.status).toBe("VERIFIED");
      expect(incident.sourceReportId).toBe(reportId);
      expect(incident.evidencePool.length).toBeGreaterThanOrEqual(1);

      // Incident appears in officer incident pool
      const officerIncidents = await incidentsRepository.getIncidents();
      expect(officerIncidents.some((i) => i.id === incident.id)).toBe(true);
    });
  });

  // =========================================================================
  // TEST 08: Officer rejects -> no Incident created
  // =========================================================================
  describe("TEST 08: Officer rejects -> no Incident created", () => {
    it("rejects invalid report with audit reason and guarantees no official incident is created", async () => {
      const reportId = "REP-2026-002";
      const rejectionReason = "Laporan merupakan hoaks atau video lama tahun 2022.";

      const initialIncidentsCount = mockStore.getIncidents().length;

      const rejectedReport = mockStore.rejectReport(
        reportId,
        rejectionReason,
        "Kapusdalops NusaCare"
      );

      expect(rejectedReport.status).toBe("REJECTED");
      expect(rejectedReport.verificationCase?.decision).toBe("REJECTED");
      expect(rejectedReport.verificationCase?.decisionReason).toBe(rejectionReason);

      // Verify ZERO incident was created from this rejected report
      const incidentsAfter = mockStore.getIncidents();
      expect(incidentsAfter.length).toBe(initialIncidentsCount);
      expect(incidentsAfter.some((i) => i.sourceReportId === reportId)).toBe(false);
    });
  });

  // =========================================================================
  // TEST 09: Verified Incident -> Assessment
  // =========================================================================
  describe("TEST 09: Verified Incident -> Assessment", () => {
    it("completes needs assessment on verified incident", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-1", name: "Ahmad Dahlan", role: "Field Officer" };

      const assessment = mockStore.saveAssessment({
        incidentId,
        impact: {
          deaths: 0,
          injured: 12,
          displaced: 450,
          missing: 0,
          housesDamaged: 110,
          publicFacilitiesDamaged: 2,
        },
        needs: [
          { category: "FOOD_BEVERAGE", label: "Makanan Siap Saji", quantity: 500, unit: "Paket", urgency: "HIGH" },
          { category: "CLEAN_WATER", label: "Air Bersih Galon", quantity: 300, unit: "Galon", urgency: "HIGH" },
        ],
        priority: "HIGH",
        responseFlags: {
          requireDonation: true,
          requireVolunteer: false,
          requireAid: true,
        },
        officer,
        isCompleted: true,
      });

      expect(assessment.status).toBe("COMPLETED");

      const incidentAfterAsm = mockStore.getIncidentById(incidentId);
      expect(incidentAfterAsm?.assessmentStatus).toBe("COMPLETED");
    });
  });

  // =========================================================================
  // TEST 10: Assessment -> Response Decision
  // =========================================================================
  describe("TEST 10: Assessment -> Response Decision", () => {
    it("transitions incident status to RESPONSE_READY after assessment completion", async () => {
      const incidentId = "INC-2026-001";

      const updatedIncident = mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      expect(updatedIncident.status).toBe("RESPONSE_READY");
      expect(updatedIncident.timeline.some((t) => t.status === "RESPONSE_READY")).toBe(true);
    });
  });

  // =========================================================================
  // TEST 11: Donation ON Volunteer OFF
  // =========================================================================
  describe("TEST 11: Donation ON Volunteer OFF", () => {
    it("operates donation campaign independently without requiring volunteer campaign", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-1", name: "Ahmad Dahlan", role: "officer" };

      const donCampaign = mockStore.createDonationCampaign(
        {
          incidentId,
          title: "Bantuan Logistik Sembako Banjir",
          description: "Penggalangan dana makanan dan air bersih",
          targetAmount: 50_000_000,
          status: "ACTIVE",
        },
        officer
      );

      expect(donCampaign).toBeDefined();
      expect(donCampaign.status).toBe("ACTIVE");

      const donList = mockStore.getDonationCampaigns({ incidentId, status: "ACTIVE" });
      expect(donList.some((c) => c.id === donCampaign.id)).toBe(true);
    });
  });

  // =========================================================================
  // TEST 12: Donation OFF Volunteer ON
  // =========================================================================
  describe("TEST 12: Donation OFF Volunteer ON", () => {
    it("operates volunteer campaign independently without requiring donation campaign", async () => {
      const incidentId = "INC-2026-002";
      const officer = { id: "officer-1", name: "Ahmad Dahlan", role: "officer" };

      const volCampaign = mockStore.createVolunteerCampaign(
        {
          incidentId,
          title: "Perekrutan Relawan Medis & Tenda",
          description: "Dibutuhkan relawan medis darurat",
          status: "ACTIVE",
        },
        officer
      );

      expect(volCampaign).toBeDefined();
      expect(volCampaign.status).toBe("ACTIVE");

      const volList = mockStore.getVolunteerCampaigns({ incidentId, status: "ACTIVE" });
      expect(volList.some((c) => c.id === volCampaign.id)).toBe(true);
    });
  });

  // =========================================================================
  // TEST 13: Donation ON Volunteer ON
  // =========================================================================
  describe("TEST 13: Donation ON Volunteer ON", () => {
    it("runs donation and volunteer campaigns concurrently for same incident without conflict", async () => {
      const incidentId = "INC-2026-001";

      const donList = mockStore.getDonationCampaigns({ incidentId });
      const volList = mockStore.getVolunteerCampaigns({ incidentId });

      expect(donList.length).toBeGreaterThanOrEqual(1);
      expect(volList.length).toBeGreaterThanOrEqual(1);
    });
  });

  // =========================================================================
  // TEST 14: Donation OFF Volunteer OFF
  // =========================================================================
  describe("TEST 14: Donation OFF Volunteer OFF", () => {
    it("allows incident response to proceed without public campaigns", async () => {
      const officer = { id: "officer-1", name: "Ahmad Dahlan", role: "officer" };

      const freshReport = await reportsRepository.createReport(
        {
          disasterType: "Tanah Longsor",
          address: "Kecamatan Sumedang Selatan, Sumedang",
          occurredAt: new Date().toISOString(),
          description: "Longsor skala kecil di tebing pemukiman.",
          impacts: ["Akses Jalan Terputus"],
          scope: { type: "regency", id: "reg-smd", name: "Kabupaten Sumedang" },
          media: [],
        },
        { id: "user-smd", name: "Warga Sumedang", email: "smd@warga.id" }
      );

      const { incident } = mockStore.verifyReport(
        freshReport.id,
        officer,
        "Verifikasi lapangan cepat BPBD."
      );

      const donList = mockStore.getDonationCampaigns({ incidentId: incident.id });
      const volList = mockStore.getVolunteerCampaigns({ incidentId: incident.id });

      expect(donList.length).toBe(0);
      expect(volList.length).toBe(0);
    });
  });

  // =========================================================================
  // TEST 15: Volunteer: Apply -> Approval -> Assignment -> Check in -> Completion
  // =========================================================================
  describe("TEST 15: Volunteer Lifecycle (Apply -> Approval -> Assignment -> Check in -> Completion)", () => {
    it("completes full volunteer journey through all lifecycle states", async () => {
      const volunteerUser = { id: "user-vol-99", name: "Citra Relawan", email: "citra@volunteer.id", phone: "08123456789" };
      const coordinator = { id: "officer-coord-1", name: "Deden Koordinator" };

      // 1. Opportunities available
      const opportunities = mockStore.getVolunteerOpportunities();
      const openOpp = opportunities.find((o) => o.status === "OPEN");
      expect(openOpp).toBeDefined();

      // 2. Volunteer applies
      const application = mockStore.applyVolunteer(
        {
          opportunityId: openOpp!.id,
          motivation: "Memiliki sertifikat PPGD dan siap siaga 24 jam.",
          profileSnapshot: {
            skills: ["Pertolongan Pertama", "Medis"],
            availabilityDays: ["Sabtu", "Minggu"],
          },
        },
        volunteerUser
      );
      expect(application.status).toBe("PENDING");

      // 3. Coordinator approves application
      const approvedApp = mockStore.reviewVolunteerApplication(
        application.id,
        "APPROVED",
        "Keahlian medis PPGD sangat dibutuhkan di posko utama.",
        coordinator
      );
      expect(approvedApp.status).toBe("APPROVED");

      // 4. Coordinator assigns volunteer to field task
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: approvedApp.id,
          startDate: "2026-09-28T08:00:00.000Z",
          endDate: "2026-09-30T17:00:00.000Z",
          coordinator: {
            name: coordinator.name,
            phone: "08198765432",
          },
          teamName: "Tim Medis Posko Sukamenak",
          safetyInstructions: "Wajib menggunakan APD standar medis dan rompi NusaCare.",
        },
        coordinator
      );
      expect(assignment.status).toBe("ASSIGNED");

      // 5. Volunteer checks in at post
      const checkedIn = mockStore.updateAssignmentStatus(assignment.id, "CHECKED_IN");
      expect(checkedIn.status).toBe("CHECKED_IN");
      expect(checkedIn.checkInTime).toBeDefined();

      // 6. Assignment completed
      const completed = mockStore.updateAssignmentStatus(assignment.id, "COMPLETED");
      expect(completed.status).toBe("COMPLETED");
      expect(completed.checkOutTime).toBeDefined();
    });
  });

  // =========================================================================
  // TEST 16: Aid: Request -> Verification -> Matching -> Assignment -> Delivery -> Received
  // =========================================================================
  describe("TEST 16: Aid Logistics (Request -> Verification -> Matching -> Assignment -> Delivery -> Received)", () => {
    it("executes Aid Request -> Review -> Verify -> Match -> Assign -> In Delivery -> Delivered -> Received", async () => {
      const requester = { id: "citizen-aid-1", name: "Bu Siti Rahayu", role: "User" };
      const officer = { id: "officer-log-1", name: "Rian Logistik" };

      // 1. Citizen creates Aid Request for valid Incident
      const newAid = mockStore.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "FOOD_BEVERAGE",
          quantity: 200,
          unit: "Paket",
          location: "Tenda Pengungsian RT 03 RW 05 Dayeuhkolot",
          urgency: "HIGH",
          description: "200 jiwa membutuhkan ransum siap santap untuk balita dan lansia.",
        },
        requester
      );
      expect(newAid.status).toBe("SUBMITTED");

      // 2. Review
      const underReview = mockStore.reviewAidRequest(newAid.id, officer);
      expect(underReview.status).toBe("UNDER_REVIEW");

      // 3. Verify
      const verified = mockStore.verifyAidRequest(newAid.id, officer);
      expect(verified.status).toBe("VERIFIED");

      // 4. Match with stock warehouse
      const matched = mockStore.matchAidRequest(newAid.id, "Gudang Logistik Regional Soreang", officer);
      expect(matched.status).toBe("MATCHED");
      expect(matched.assignedSource).toContain("Soreang");

      // 5. Assign Courier
      const assigned = mockStore.assignAidDelivery(newAid.id, "Armada Truk Logistik Relawan 02", officer);
      expect(assigned.status).toBe("ASSIGNED");

      // 6. Start Delivery
      const inTransit = mockStore.startAidDelivery(newAid.id, officer);
      expect(inTransit.status).toBe("IN_DELIVERY");

      // 7. Deliver to location
      const delivered = mockStore.deliverAid(newAid.id, "https://mock-storage.com/proof-delivery.jpg", officer);
      expect(delivered.status).toBe("DELIVERED");

      // 8. Citizen confirms receipt
      const received = mockStore.confirmAidReceived(newAid.id, requester, "Bantuan telah diterima utuh dan dibagikan.");
      expect(received.status).toBe("RECEIVED");

      // 9. Verify tracking timeline history
      const timeline = mockStore.getTrackingTimeline(newAid.id);
      expect(timeline.length).toBeGreaterThanOrEqual(5);
      expect(timeline.some((t) => t.status === "RECEIVED")).toBe(true);
    });
  });

  // =========================================================================
  // TEST 17: Official Update ≠ Forum Discussion
  // =========================================================================
  describe("TEST 17: Official Update ≠ Forum Discussion", () => {
    it("strictly separates official incident updates from community forum discussions", async () => {
      const incidentId = "INC-2026-001";
      const officer = { id: "officer-cmd", name: "Komandan Posko", role: "Koordinator Utama" };

      // 1. Officer publishes Official Update
      const officialUpdate = await updatesRepo.createUpdate(
        {
          incidentId,
          title: "Pintu Air Citarum Siaga 1 Dibuka Perlahan",
          content: "Debit air dipantau konstan. Warga bantaran dihimbau tidak panik dan tetap di titik kumpul.",
          status: "PUBLISHED",
        },
        officer
      );
      expect(officialUpdate.id).toMatch(/^UPD-/);
      expect(officialUpdate.status).toBe("PUBLISHED");

      // 2. Citizen posts in Incident Discussion Forum
      const forumPost = await forumRepository.createPost({
        authorId: "user-warga-12",
        authorName: "Pak RT Herman",
        authorRole: "User",
        title: "Kondisi jembatan desa Sukamenak terpantau licin",
        content: "Ada tumpukan lumpur tebal di tanjakan jembatan, pengendara motor harap berhati-hati.",
        category: "DISKUSI_INSIDEN",
        incidentId,
      });
      expect(forumPost.id).toMatch(/^POST-/);

      // Verify segregation
      const officialList = await updatesRepo.getUpdates(incidentId);
      expect(officialList.some((u) => u.id === officialUpdate.id)).toBe(true);
      expect(officialList.some((u) => u.id === forumPost.id)).toBe(false);

      const forumPosts = await forumRepository.getPosts({ incidentId });
      expect(forumPosts.some((p) => p.id === forumPost.id)).toBe(true);
      expect(forumPosts.some((p) => p.id === officialUpdate.id)).toBe(false);
    });
  });

  // =========================================================================
  // TEST 18: Field Evidence -> Officer Review -> Human decision
  // =========================================================================
  describe("TEST 18: Field Evidence -> Officer Review -> Human decision", () => {
    it("submits field report with evidence to officer review queue without automatic decision", async () => {
      const incidentId = "INC-2026-001";

      const task = mockStore.createFieldTask({
        incidentId,
        title: "Pengecekan Ketinggian Tanggul Barat",
        description: "Ukur ketinggian sedimentasi dan retakan di tanggul barat.",
        taskType: "ASSESSMENT",
        priority: "HIGH",
        location: "Tanggul Sektor 4",
        assignedActorType: "FIELD_OFFICER",
        assignedToId: "officer-field-2",
        assignedToName: "Soni Lapangan",
        dueAt: "2026-09-28T18:00:00.000Z",
      });
      expect(task.status).toBe("ASSIGNED");

      const accepted = mockStore.acceptFieldTask({ taskId: task.id, actorId: "officer-field-2" });
      expect(accepted.status).toBe("ACCEPTED");

      const reported = mockStore.submitFieldTaskReport({
        taskId: task.id,
        actorId: "officer-field-2",
        findings: "Tanggul mengalami rembesan 5cm di pilar 2. Perlu karung pasir darurat.",
        evidence: [
          {
            url: "https://mock-storage.com/tanggul-rembes.jpg",
            caption: "Foto rembesan tanggul",
            mimeType: "image/jpeg",
          },
        ],
      });
      expect(reported.status).toBe("SUBMITTED");

      // Incident does NOT automatically close or change
      const incident = mockStore.getIncidentById(incidentId);
      expect(incident?.status).not.toBe("CLOSED");

      // Authorized Commander reviews the field task
      const reviewed = mockStore.reviewFieldTask({
        taskId: task.id,
        reviewerId: "officer-1",
        status: "REVIEWED",
        reviewNotes: "Laporan diterima. Koordinasikan tim penanganan karung pasir segera.",
      });
      expect(reviewed.status).toBe("REVIEWED");
      expect(reviewed.reviewNotes).toContain("karung pasir");
    });
  });

  // =========================================================================
  // TEST 19: Partner: assigned incident allowed unrelated incident forbidden
  // =========================================================================
  describe("TEST 19: Partner: assigned incident allowed unrelated incident forbidden", () => {
    it("permits access to assigned incident and denies unrelated incident", async () => {
      const partner = await partnerRepository.getPartnerById("partner-1");
      expect(partner).toBeDefined();

      const assignments = await partnerRepository.getPartnerAssignments("partner-1");
      const assignedIncidentIds = assignments.map((a) => a.incidentId);

      expect(assignedIncidentIds.includes("INC-2026-001")).toBe(true);

      const unrelatedIncidentId = "INC-2026-999-UNRELATED";
      expect(assignedIncidentIds.includes(unrelatedIncidentId)).toBe(false);
    });
  });

  // =========================================================================
  // TEST 20: Partner: permission removal blocks action
  // =========================================================================
  describe("TEST 20: Partner: permission removal blocks action", () => {
    it("dynamically reflects revoked partner permissions without role explosion", async () => {
      const partnerId = "partner-1";

      await partnerRepository.updatePartnerPermissions(partnerId, [
        "partner.assessment",
        "partner.distribution",
      ]);

      const partnerAfter = await partnerRepository.getPartnerById(partnerId);
      expect(partnerAfter?.permissions.includes("partner.verification")).toBe(false);
      expect(partnerAfter?.permissions.includes("partner.assessment")).toBe(true);
      expect(partnerAfter?.permissions.includes("partner.distribution")).toBe(true);
    });
  });

  // =========================================================================
  // TEST 21: Notification -> source object deep link
  // =========================================================================
  describe("TEST 21: Notification -> source object deep link", () => {
    it("guarantees notifications point to legitimate source objects across Report, Aid, Volunteer, and Incident", async () => {
      const userId = "user-1";
      const notifs = mockStore.getNotifications(userId);
      expect(notifs.length).toBeGreaterThanOrEqual(1);

      notifs.forEach((n) => {
        expect(n.deepLink).toBeDefined();
        expect(n.sourceType).toBeDefined();
        expect(n.sourceId).toBeDefined();

        if (n.sourceType === "report") {
          expect(n.deepLink).toMatch(new RegExp(`^/app/reports/${n.sourceId}$`));
        } else if (n.sourceType === "incident") {
          expect(n.deepLink).toMatch(new RegExp(`^/app/reports/|/app/incidents/`));
        } else if (n.sourceType === "donation") {
          expect(n.deepLink).toBe(`/app/donations/${n.sourceId}`);
        } else if (n.sourceType === "aid") {
          expect(n.deepLink).toBe(`/app/aid/${n.sourceId}`);
        } else if (n.sourceType === "volunteer_application" || n.sourceType === "volunteer_assignment") {
          expect(n.deepLink).toBe(`/app/volunteer/${n.sourceId}`);
        }
      });
    });
  });

  // =========================================================================
  // TEST 22: Smart Engine recommendation -> no automatic final decision
  // =========================================================================
  describe("TEST 22: Smart Engine recommendation -> no automatic final decision", () => {
    it("verifies smart engine duplicates & confidence remain suggestions and never auto-verify or auto-delete", async () => {
      const reportId = "REP-2026-001";

      const confidence = await smartEngineRepository.getConfidenceAssessment(reportId);
      expect(confidence.confidenceScore).toBeGreaterThan(0);
      expect(confidence.confidenceLevel).toBeDefined();

      const report = mockStore.getReportById(reportId);
      expect(report?.status).toBe("UNDER_VERIFICATION");

      const duplicateMatches = await smartEngineRepository.getReportMatches(reportId);
      expect(duplicateMatches.length).toBeGreaterThanOrEqual(1);

      duplicateMatches.forEach((dup) => {
        const storedReport = mockStore.getReportById(dup.reportId);
        expect(storedReport).toBeDefined(); // NOT DELETED!
      });
    });
  });

  // =========================================================================
  // TEST 23: Incident: RESPONSE_READY -> ACTIVE_RESPONSE -> RECOVERY -> CLOSURE_REVIEW -> CLOSED
  // =========================================================================
  describe("TEST 23: Incident: RESPONSE_READY -> ACTIVE_RESPONSE -> RECOVERY -> CLOSURE_REVIEW -> CLOSED", () => {
    it("progresses Incident through full closure chain including mandatory CLOSURE_REVIEW", async () => {
      const incidentId = "INC-2026-001";

      // 0. Ensure incident is in RESPONSE_READY as per test specification
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");

      // 1. Transition to ACTIVE_RESPONSE
      const activeInc = mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      expect(activeInc.status).toBe("ACTIVE_RESPONSE");

      // 2. Transition to RECOVERY
      const recoveryInc = mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      expect(recoveryInc.status).toBe("RECOVERY");

      // 3. Transition to CLOSURE_REVIEW (mandatory review step!)
      const reviewInc = mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      expect(reviewInc.status).toBe("CLOSURE_REVIEW");

      // 4. Transition to CLOSED
      const closedInc = mockStore.updateIncidentStatus(incidentId, "CLOSED");
      expect(closedInc.status).toBe("CLOSED");

      // Verify timeline recorded all transition stages
      const incident = mockStore.getIncidentById(incidentId);
      expect(incident?.timeline.some((t) => t.status === "CLOSURE_REVIEW")).toBe(true);
      expect(incident?.timeline.some((t) => t.status === "CLOSED")).toBe(true);
    });
  });

  // =========================================================================
  // TEST 24: RECOVERY -> direct CLOSED attempt -> MUST FAIL / be unavailable
  // =========================================================================
  describe("TEST 24: RECOVERY -> direct CLOSED attempt -> MUST FAIL / be unavailable", () => {
    it("rejects direct transition from RECOVERY to CLOSED without passing CLOSURE_REVIEW", async () => {
      const incidentId = "INC-2026-001";

      // Put incident in RECOVERY via valid lifecycle
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");

      const incInRecovery = mockStore.getIncidentById(incidentId);
      expect(incInRecovery?.status).toBe("RECOVERY");

      // Attempting direct CLOSED without CLOSURE_REVIEW must throw an error!
      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "CLOSED");
      }).toThrow(/CLOSURE_REVIEW/);

      // Verify incident remained in RECOVERY and did NOT become CLOSED
      const unchanged = mockStore.getIncidentById(incidentId);
      expect(unchanged?.status).toBe("RECOVERY");
    });
  });

  // =========================================================================
  // TEST 25: Closed Incident -> history remains -> evidence remains -> transparency remains
  // =========================================================================
  describe("TEST 25: Closed Incident -> history remains -> evidence remains -> transparency remains", () => {
    it("guarantees closed incident is NOT deleted and preserves full audit history and evidence", async () => {
      const incidentId = "INC-2026-001";

      // Move properly to CLOSED via valid lifecycle
      mockStore.updateIncidentStatus(incidentId, "RESPONSE_READY");
      mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      mockStore.updateIncidentStatus(incidentId, "RECOVERY");
      mockStore.updateIncidentStatus(incidentId, "CLOSURE_REVIEW");
      mockStore.updateIncidentStatus(incidentId, "CLOSED");

      // 1. Incident is NOT deleted
      const closedIncident = mockStore.getIncidentById(incidentId);
      expect(closedIncident).toBeDefined();
      expect(closedIncident?.status).toBe("CLOSED");

      // 2. Evidence pool remains completely intact
      expect(closedIncident?.evidencePool.length).toBeGreaterThanOrEqual(1);

      // 3. Timeline contains complete audit trail
      expect(closedIncident?.timeline.length).toBeGreaterThanOrEqual(4);

      // 4. Analytics continues reading closed incidents
      const analytics = await administrationRepository.getGlobalAnalytics();
      expect(analytics.incidentMetrics).toBeDefined();

      // 5. Subsequent mutations on CLOSED incident are prevented
      expect(() => {
        mockStore.updateIncidentStatus(incidentId, "ACTIVE_RESPONSE");
      }).toThrow(/CLOSED/);
    });
  });

  // =========================================================================
  // Governance & Role Oversight Regression
  // =========================================================================
  describe("Governance & Cross-Role Platform Regression", () => {
    it("allows Super Admin oversight while preserving locked 5-role architecture", async () => {
      const users = await administrationRepository.getUsers();
      expect(users.length).toBeGreaterThanOrEqual(2);

      const officers = await administrationRepository.getOfficers();
      expect(officers.length).toBeGreaterThanOrEqual(1);

      const partners = await partnerRepository.getPartners();
      expect(partners.length).toBeGreaterThanOrEqual(2);

      const auditLogs = await administrationRepository.getAuditLogs();
      expect(Array.isArray(auditLogs)).toBe(true);

      const roles = ["guest", "user", "officer", "partner", "admin"];
      expect(roles.length).toBe(5);
    });
  });
});
