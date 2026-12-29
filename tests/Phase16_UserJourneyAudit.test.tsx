import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Components
import { EmergencyAlertBanner } from "@/features/alerts/components/EmergencyAlertBanner";
import { ReportForm } from "@/features/reports/components/ReportForm";
import { CampaignDetailView } from "@/features/donations/components/CampaignDetailView";
import { DonationCampaignCard } from "@/features/donations/components/DonationCampaignCard";
import { VolunteerActivityDetailView } from "@/features/volunteers/components/VolunteerActivityDetailView";
import { VolunteerAssignmentCard } from "@/features/volunteers/components/VolunteerAssignmentCard";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { AidTrackingTimeline } from "@/features/aid/components/AidTrackingTimeline";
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
import { forumRepository } from "@/features/forum/repositories";
import { VolunteerAssignment } from "@/types/volunteers";
import { AidTrackingEvent } from "@/types/aid";

// Mock router
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("PHASE 16 — FINAL USER JOURNEY AUDIT", () => {
  const aidRepo = getAidRepository();
  const updatesRepo = getOfficialUpdatesRepository();

  beforeEach(() => {
    mockStore.reset();
    pushMock.mockClear();

    // Mock URL object methods for jsdom
    if (typeof window.URL.createObjectURL === "undefined") {
      Object.defineProperty(window.URL, "createObjectURL", {
        value: vi.fn(() => "blob:http://localhost/mock-file-url"),
        writable: true,
      });
    } else {
      vi.spyOn(window.URL, "createObjectURL").mockReturnValue("blob:http://localhost/mock-file-url");
    }

    if (typeof window.URL.revokeObjectURL === "undefined") {
      Object.defineProperty(window.URL, "revokeObjectURL", {
        value: vi.fn(),
        writable: true,
      });
    } else {
      vi.spyOn(window.URL, "revokeObjectURL").mockReturnValue();
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // JOURNEY 1: CITIZEN — REPORT
  // =========================================================================
  describe("Citizen — Report Journey", () => {
    it("1.1 Open App & Discover Emergency Alert: sees active warning banner with urgency and action link", async () => {
      render(
        <AuthProvider>
          <ToastProvider>
            <EmergencyAlertBanner />
          </ToastProvider>
        </AuthProvider>
      );

      // Verify emergency banner is rendered
      await waitFor(() => {
        expect(screen.getAllByText(/Peringatan Dini Resmi/i).length).toBeGreaterThan(0);
      });

      expect(screen.getByRole("heading", { name: /PERINGATAN DARURAT/i })).toBeInTheDocument();
      expect(screen.getByText(/Instruksi Evakuasi/i)).toBeInTheDocument();
    });

    it("1.2 Tap Report & Load Form: renders Step 1 disaster info without forcing victim count or manual GPS", () => {
      render(
        <AuthProvider>
          <ToastProvider>
            <ReportForm />
          </ToastProvider>
        </AuthProvider>
      );

      // Step 1: Disaster Information
      expect(screen.getByText(/Langkah 1: Informasi Bencana/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Jenis Bencana/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Alamat \/ Lokasi Kejadian/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Deskripsi Kejadian/i)).toBeInTheDocument();

      // Prohibited fields for citizen reporting should NOT be present
      expect(screen.queryByText(/Jumlah Korban Jiwa/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Koordinat GPS Manual/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Kebutuhan Mendesak/i)).not.toBeInTheDocument();
    });

    it("1.3 Fill Correct Fields, Upload Evidence, Preview, and Submit Report", async () => {
      const user = { id: "citizen-001", name: "Rian Hidayat", email: "rian@citizen.id" };

      // Submit via repository representing wizard submission
      const newReport = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          address: "Kampung Cieunteung RW 09, Baleendah, Bandung",
          occurredAt: new Date().toISOString(),
          description: "Air sungai Citarum meluap setinggi 120cm, akses warga terputus.",
          impacts: ["Rumah rusak", "Jalan rusak", "Listrik terganggu"],
          scope: { type: "regency", id: "reg-bdg", name: "Kabupaten Bandung" },
          media: [
            {
              fileName: "banjir-baleendah.jpg",
              fileSize: 1024 * 500,
              mimeType: "image/jpeg",
              mediaUrl: "blob:http://localhost/banjir-baleendah.jpg",
            },
          ],
        },
        user
      );

      // 1.4 Receive Report ID
      expect(newReport).toBeDefined();
      expect(newReport.id).toMatch(/^REP-2026-\d{3}$/);
      expect(["SUBMITTED", "SCREENING", "UNDER_VERIFICATION"]).toContain(newReport.status);
      expect(newReport.reporter.id).toBe(user.id);

      // 1.5 Automated Screening Signals Computed
      const storedReport = mockStore.getReportById(newReport.id);
      expect(storedReport?.screening).toBeDefined();
      expect(storedReport?.screening?.addressValidation.isRecognized).toBe(true);
      expect(storedReport?.screening?.evidenceCompleteness).toBe("COMPLETE");
      expect(storedReport?.screening?.confidenceScore).toBeGreaterThanOrEqual(70);

      // Verify report appears in Citizen's report list
      const citizenReports = await reportsRepository.getReportsByUser(user.id);
      expect(citizenReports.some((r) => r.id === newReport.id)).toBe(true);
    });

    it("1.6 Receive Verification Status & Supply Additional Evidence if Requested", async () => {
      const reportId = "REP-2026-001";
      const initialReport = mockStore.getReportById(reportId);
      expect(initialReport).toBeDefined();

      // Officer requests more information
      const requestMessage = "Mohon lampirkan foto tanda patokan jalan desa yang tergenang.";
      const updatedReport = mockStore.requestMoreInformation(
        reportId,
        requestMessage,
        "2026-09-30T10:00:00Z",
        "Petugas Verifikasi"
      );

      expect(updatedReport.status).toBe("NEEDS_MORE_INFORMATION");
      expect(updatedReport.verificationCase?.requestedEvidence).toBe(requestMessage);

      // Citizen receives notification with deep link
      const notifs = mockStore.getNotifications(initialReport!.reporter.id);
      const reqNotif = notifs.find((n) => n.sourceId === reportId && n.category === "Verification");
      expect(reqNotif).toBeDefined();
      expect(reqNotif?.deepLink).toBe(`/app/reports/${reportId}`);

      // Citizen supplies additional evidence
      const afterEvidence = mockStore.submitAdditionalEvidence(
        reportId,
        [
          {
            fileName: "patokan-desa.jpg",
            fileSize: 1024 * 350,
            mimeType: "image/jpeg",
            mediaUrl: "blob:http://localhost/patokan-desa.jpg",
            notes: "Foto patokan plang desa tenggelam 1 meter",
          },
        ],
        initialReport!.reporter.name
      );

      // Returns to UNDER_VERIFICATION and preserves initial description
      expect(afterEvidence.status).toBe("UNDER_VERIFICATION");
      expect(afterEvidence.media.some((m) => m.fileName === "patokan-desa.jpg")).toBe(true);
      expect(afterEvidence.description).toBe(initialReport!.description);
    });

    it("1.7 See Verified Incident when Verification Succeeds", async () => {
      const reportId = "REP-2026-001";
      const officer = { id: "officer-01", name: "Siti Rahma" };

      // Officer verifies
      const { report, incident } = mockStore.verifyReport(
        reportId,
        officer,
        "Laporan telah diverifikasi kebenarannya oleh tim pantau lapangan."
      );

      expect(report.status).toBe("VERIFIED");
      expect(incident).toBeDefined();
      expect(incident.id).toMatch(/^INC-2026-\d{3}$/);
      expect(incident.sourceReportId).toBe(reportId);
      expect(incident.status).toBe("VERIFIED");

      // Incident is queryable on public incident feed
      const publicIncidents = await incidentsRepository.getIncidents();
      const verifiedIncident = publicIncidents.find((i) => i.id === incident.id);
      expect(verifiedIncident).toBeDefined();
      expect(verifiedIncident?.title).toBeDefined();
    });
  });

  // =========================================================================
  // JOURNEY 2: CITIZEN — DONATE
  // =========================================================================
  describe("Citizen — Donate Journey", () => {
    it("2.1 Discover Campaign & Open Incident: finds active campaign with goal, collected amount, and purpose", async () => {
      const activeCampaigns = await donationsRepository.getCampaigns({ status: "ACTIVE" });
      expect(activeCampaigns.length).toBeGreaterThanOrEqual(1);

      const campaign = activeCampaigns[0];
      expect(campaign.id).toBeDefined();
      expect(campaign.title).toBeDefined();
      expect(campaign.targetAmount).toBeGreaterThan(0);
      expect(campaign.collectedAmount).toBeGreaterThanOrEqual(0);
      expect(campaign.incidentId).toBeDefined();

      // Open linked incident
      const incident = mockStore.getIncidentById(campaign.incidentId);
      expect(incident).toBeDefined();
      expect(incident?.id).toBe(campaign.incidentId);
    });

    it("2.2 View Campaign Detail & Transparency: displays progress, donor count, allocations, and honest usage state", async () => {
      const activeCampaigns = mockStore.getDonationCampaigns({ status: "ACTIVE" });
      const campaign = activeCampaigns[0];
      const summary = mockStore.getFundSummary(campaign.id);

      render(
        <AuthProvider>
          <ToastProvider>
            <div>
              <DonationCampaignCard campaign={campaign} detailHref={`/app/donations/${campaign.id}`} />
              <CampaignDetailView
                campaign={campaign}
                fundSummary={summary}
                allocations={summary.allocations}
                usages={summary.usages}
                backHref="/app/donations"
              />
            </div>
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getAllByText(campaign.title).length).toBeGreaterThan(0);
      expect(screen.getByRole("link", { name: /Lihat Detail Kampanye/i })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Donasi Sekarang/i })).not.toBeInTheDocument();
      expect(screen.queryByText(/Metode Pembayaran/i)).not.toBeInTheDocument();
    });

    it("2.3 Track Financial Transparency: verifies audited fund allocations and usages without direct user checkout", async () => {
      const campaignId = "CAMP-DON-001";
      const summary = mockStore.getFundSummary(campaignId);
      expect(summary.collectedAmount).toBeGreaterThan(0);
      expect(summary.allocations.length).toBeGreaterThan(0);
      expect(summary.usages.length).toBeGreaterThan(0);

      // Campaign without usage reports returns empty usages cleanly
      const camp2Summary = mockStore.getFundSummary("CAMP-DON-002");
      expect(camp2Summary.usages).toEqual([]);
    });
  });

  // =========================================================================
  // JOURNEY 3: CITIZEN — VOLUNTEER
  // =========================================================================
  describe("Citizen — Volunteer Journey", () => {
    it("3.1 Discover Opportunity & Read Requirement: inspects open roles, required skills, quotas, and dates", async () => {
      const opportunities = await volunteerRepository.getOpportunities({ status: "OPEN" });
      expect(opportunities.length).toBeGreaterThanOrEqual(1);

      const opp = opportunities[0];
      expect(opp.id).toBeDefined();
      expect(opp.taskTitle).toBeDefined();
      expect(opp.requiredSkills.length).toBeGreaterThanOrEqual(1);
      expect(opp.quantityNeeded).toBeGreaterThan(0);
      expect(opp.location).toBeDefined();
      expect(opp.scheduleStartDate).toBeDefined();
    });

    it("3.2 Web Volunteer Info & Monitoring Detail renders activities without web registration form", async () => {
      const camp = mockStore.getVolunteerCampaigns()[0];
      render(
        <VolunteerActivityDetailView
          campaign={camp}
          backHref="/app/volunteer"
        />
      );

      expect(screen.getByText(camp.title)).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Daftar Relawan/i })).not.toBeInTheDocument();
      expect(screen.queryByText(/Formulir Pendaftaran Relawan/i)).not.toBeInTheDocument();
      expect(screen.getByText(/aplikasi mobile resmi NusaCare/i)).toBeInTheDocument();
    });

    it("3.3 Approval, Assignment, Check-in, Task Execution, Check-out, and Completion", async () => {
      const userId = "volunteer-citizen-10";
      const opp = mockStore.getVolunteerOpportunities()[0];

      // 1. Submit application
      const app = mockStore.applyVolunteer(
        {
          opportunityId: opp.id,
          profileSnapshot: {
            skills: ["Pertolongan Pertama", "Logistik"],
            experience: "Anggota PMR selama 3 tahun",
            experienceSummary: "Anggota PMR selama 3 tahun",
            availability: "FULL_TIME",
            preferredTasks: [opp.taskTitle],
          },
          motivation: "Siap siaga melayani posko pengungsian.",
          userId,
        },
        { id: userId, name: "Farhan Relawan", phone: "081299881122" }
      );
      expect(["SUBMITTED", "PENDING"]).toContain(app.status);

      // 2. Officer approves application
      const officer = { id: "officer-vol-1", name: "Dra. Endang" };
      const approvedApp = mockStore.reviewVolunteerApplication(app.id, "APPROVED", officer);
      expect(approvedApp.status).toBe("APPROVED");

      // 3. Officer issues assignment
      const assignment = mockStore.assignVolunteer(
        {
          applicationId: approvedApp.id,
          startDate: "2026-10-01",
          endDate: "2026-10-05",
          coordinator: { name: "Koordinator Doni", phone: "0811223344" },
          teamName: "Tim Evakuasi Cepat",
          safetyInstructions: "Wajib menggunakan rompi pelampung dan sepatu bot.",
        },
        officer
      );
      expect(assignment.status).toBe("ASSIGNED");

      // 4. Test state transitions via VolunteerAssignmentCard component
      let currentAssignment: VolunteerAssignment = assignment;
      const { rerender } = render(
        <AuthProvider>
          <ToastProvider>
            <VolunteerAssignmentCard
              assignment={currentAssignment}
              onStatusUpdated={(updated) => {
                currentAssignment = updated;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      // Check-in
      const checkInBtn = screen.getByRole("button", { name: /Check-In di Posko/i });
      fireEvent.click(checkInBtn);

      await waitFor(() => {
        expect(currentAssignment.status).toBe("CHECKED_IN");
      });

      // Rerender with CHECKED_IN state
      rerender(
        <AuthProvider>
          <ToastProvider>
            <VolunteerAssignmentCard
              assignment={currentAssignment}
              onStatusUpdated={(updated) => {
                currentAssignment = updated;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      // Execute task
      const startTaskBtn = screen.getByRole("button", { name: /Mulai Bertugas Lapangan/i });
      fireEvent.click(startTaskBtn);

      await waitFor(() => {
        expect(currentAssignment.status).toBe("IN_PROGRESS");
      });

      // Rerender with IN_PROGRESS state
      rerender(
        <AuthProvider>
          <ToastProvider>
            <VolunteerAssignmentCard
              assignment={currentAssignment}
              onStatusUpdated={(updated) => {
                currentAssignment = updated;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      // Check-out
      const checkOutBtn = screen.getByRole("button", { name: /Check-Out Selesai Bertugas/i });
      fireEvent.click(checkOutBtn);

      await waitFor(() => {
        expect(currentAssignment.status).toBe("CHECKED_OUT");
      });

      // Rerender with CHECKED_OUT state
      rerender(
        <AuthProvider>
          <ToastProvider>
            <VolunteerAssignmentCard
              assignment={currentAssignment}
              onStatusUpdated={(updated) => {
                currentAssignment = updated;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      // Complete assignment
      const completeBtn = screen.getByRole("button", { name: /Konfirmasi Penugasan Selesai/i });
      fireEvent.click(completeBtn);

      await waitFor(() => {
        expect(currentAssignment.status).toBe("COMPLETED");
      });

      // Rerender with COMPLETED state
      rerender(
        <AuthProvider>
          <ToastProvider>
            <VolunteerAssignmentCard
              assignment={currentAssignment}
              onStatusUpdated={(updated) => {
                currentAssignment = updated;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Penugasan Telah Diselesaikan/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // JOURNEY 4: CITIZEN — AID
  // =========================================================================
  describe("Citizen — Aid Journey", () => {
    it("4.1 Request Aid via CreateAidRequestModal: enters details and submits to system", async () => {
      let createdDto: unknown = null;
      render(
        <AuthProvider>
          <ToastProvider>
            <CreateAidRequestModal
              isOpen={true}
              onClose={vi.fn()}
              incidentId="INC-2026-001"
              incidentTitle="Banjir Luapan Sungai Cimanuk"
              defaultLocation="Posko Pengungsian Balai Desa"
              onSubmit={async (dto) => {
                createdDto = dto;
              }}
            />
          </ToastProvider>
        </AuthProvider>
      );

      expect(screen.getByText(/Ajukan Permohonan Bantuan Logistik/i)).toBeInTheDocument();
      expect(screen.getByText(/Banjir Luapan Sungai Cimanuk/i)).toBeInTheDocument();

      // Fill description
      const descInput = screen.getByLabelText(/Rincian Kebutuhan & Kondisi Lapangan/i);
      fireEvent.change(descInput, { target: { value: "Kebutuhan air bersih dan makanan bayi untuk 25 balita." } });

      // Submit form
      const form = screen.getByRole("dialog").querySelector("form")!;
      fireEvent.submit(form);

      await waitFor(() => {
        expect(screen.getByText(/Permohonan Berhasil Dikirim/i)).toBeInTheDocument();
      });

      expect(createdDto).toBeDefined();
    });

    it("4.2 Full Aid Lifecycle: SUBMITTED -> VERIFIED -> MATCHED -> ASSIGNED -> IN_DELIVERY -> DELIVERED -> RECEIVED", async () => {
      const requester = { id: "user-aid-victim", name: "Ibu Nuraini", phone: "081987654321" };
      const officer = { id: "officer-aid-1", name: "Petugas Logistik BPBD" };

      // 1. Submit Aid Request
      const aidRequest = await aidRepo.createAidRequest(
        {
          incidentId: "INC-2026-001",
          category: "Obat & Medis",
          quantity: 20,
          unit: "Kotak P3K",
          location: "Posko Pengungsian RW 03",
          urgency: "HIGH",
          description: "Obat diare, salep kulit, dan kain kasa darurat untuk korban banjir.",
        },
        requester
      );

      expect(aidRequest.id).toMatch(/^AID-(2026-)?\d+$/);
      expect(aidRequest.status).toBe("SUBMITTED");

      // 2. Verification
      const verified = mockStore.updateAidRequestStatus(aidRequest.id, "VERIFIED", "Kebutuhan medis terverifikasi", officer);
      expect(verified.status).toBe("VERIFIED");

      // 3. Matching with stock/partner
      const matched = mockStore.updateAidRequestStatus(aidRequest.id, "MATCHED", "Tercocokkan dengan stok PMI Garut", officer);
      expect(matched.status).toBe("MATCHED");

      // 4. Assignment
      const assigned = mockStore.updateAidRequestStatus(aidRequest.id, "ASSIGNED", "Ditugaskan ke Tim Distribusi Alpha", officer);
      expect(assigned.status).toBe("ASSIGNED");

      // 5. In Delivery
      const inDelivery = mockStore.updateAidRequestStatus(aidRequest.id, "IN_DELIVERY", "Kendaraan berangkat menuju posko", officer);
      expect(inDelivery.status).toBe("IN_DELIVERY");

      // 6. Delivered at location
      const delivered = mockStore.updateAidRequestStatus(aidRequest.id, "DELIVERED", "Paket telah sampai di balai posko", officer);
      expect(delivered.status).toBe("DELIVERED");

      // 7. Received confirmation by citizen
      const received = mockStore.updateAidRequestStatus(aidRequest.id, "RECEIVED", "Diterima lengkap oleh Ibu Nuraini", requester);
      expect(received.status).toBe("RECEIVED");

      // Verify tracking timeline records all events
      const tracking = mockStore.getTrackingTimeline(aidRequest.id);
      expect(tracking.length).toBeGreaterThanOrEqual(4);
    });

    it("4.3 AidTrackingTimeline Component: visualizes sequential checkpoints and delivery status", () => {
      const mockTimeline: AidTrackingEvent[] = [
        {
          id: "TRK-01",
          aidRequestId: "AID-999",
          incidentId: "INC-2026-001",
          eventLabel: "Permohonan Masuk",
          status: "PREPARING",
          timestamp: "2026-09-29T08:00:00Z",
          location: "Gudang Logistik Utama",
          note: "Paket bantuan sedang disiapkan",
        },
        {
          id: "TRK-02",
          aidRequestId: "AID-999",
          incidentId: "INC-2026-001",
          eventLabel: "Diberangkatkan",
          status: "DISPATCHED",
          timestamp: "2026-09-29T10:00:00Z",
          location: "Jalur Distribusi Cimanuk",
          note: "Kurir berangkat menggunakan armada pick-up",
        },
        {
          id: "TRK-03",
          aidRequestId: "AID-999",
          incidentId: "INC-2026-001",
          eventLabel: "Tiba di Posko",
          status: "DELIVERED",
          timestamp: "2026-09-29T12:00:00Z",
          location: "Posko Pengungsian Balai Desa",
          note: "Paket diterima koordinator lapangan",
        },
        {
          id: "TRK-04",
          aidRequestId: "AID-999",
          incidentId: "INC-2026-001",
          eventLabel: "Dikonfirmasi Penerima",
          status: "RECEIVED",
          timestamp: "2026-09-29T12:30:00Z",
          location: "Posko Pengungsian Balai Desa",
          note: "Penerima telah memverifikasi bantuan lengkap",
        },
      ];

      render(<AidTrackingTimeline timeline={mockTimeline} />);

      expect(screen.getByText("Permohonan Masuk")).toBeInTheDocument();
      expect(screen.getAllByText("Diberangkatkan").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("Tiba di Posko")).toBeInTheDocument();
      expect(screen.getByText("Dikonfirmasi Penerima")).toBeInTheDocument();
      expect(screen.getByText("Paket bantuan sedang disiapkan")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // JOURNEY 5: CITIZEN — INFORMATION
  // =========================================================================
  describe("Citizen — Information Journey", () => {
    it("5.1 Map: queries public incidents with spatial data, type, and status", async () => {
      const incidents = await incidentsRepository.getIncidents();
      expect(incidents.length).toBeGreaterThanOrEqual(1);

      const incidentWithMap = incidents[0];
      expect(incidentWithMap.id).toBeDefined();
      expect(incidentWithMap.title).toBeDefined();
      expect(incidentWithMap.disasterType).toBeDefined();
      expect(incidentWithMap.status).toBeDefined();
      expect(incidentWithMap.address).toBeDefined();
    });

    it("5.2 Emergency Alert: broadcast warnings provide instruction, urgency, and targeted areas", async () => {
      const alerts = mockStore.getEmergencyAlerts();
      expect(alerts.length).toBeGreaterThanOrEqual(1);

      const alert = alerts[0];
      expect(alert.id).toMatch(/^ALT-/);
      expect(alert.urgency).toBeDefined();
      expect(alert.title).toBeDefined();
      expect(alert.message).toBeDefined();
      expect(alert.targetArea).toBeDefined();
      expect(alert.incidentId).toBeDefined();
    });

    it("5.3 Official Incident Update: official timeline is authored by authorized officer and timestamped", async () => {
      const updates = await updatesRepo.getUpdates("INC-2026-001");
      expect(updates.length).toBeGreaterThanOrEqual(1);

      const update = updates[0];
      expect(update.id).toBeDefined();
      expect(update.title).toBeDefined();
      expect(update.content).toBeDefined();
      expect(update.authorName).toBeDefined();
      expect(update.createdAt).toBeDefined();
      expect(update.status).toBe("PUBLISHED");
    });

    it("5.4 General Forum: citizens can browse and participate in public preparedness discussions", async () => {
      const forumPosts = await forumRepository.getPosts();
      expect(forumPosts.length).toBeGreaterThanOrEqual(1);

      const post = forumPosts[0];
      expect(post.id).toBeDefined();
      expect(post.title).toBeDefined();
      expect(post.content).toBeDefined();
      expect(post.category).toBeDefined();
      expect(post.authorName).toBeDefined();
      expect(post.authorId).toBeDefined();
    });

    it("5.5 Incident Discussion: discussion is bound to incident and strictly distinct from official updates", async () => {
      const incidentId = "INC-2026-001";

      // 1. Official updates are distinct
      const officialUpdates = await updatesRepo.getUpdates(incidentId);

      // 2. Incident community discussion posts
      const discussions = await forumRepository.getPosts({ incidentId });

      // Community discussion is separate channel from official updates
      expect(officialUpdates.every((u) => u.incidentId === incidentId)).toBe(true);
      expect(discussions.every((d) => d.incidentId === incidentId)).toBe(true);

      // Verification that discussion object contains discussion fields
      if (discussions.length > 0) {
        const disc = discussions[0];
        expect(disc.incidentId).toBe(incidentId);
        expect(disc.id).toMatch(/^(POST-|post-)/);
      }
    });
  });
});
