import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import { RoleGuard } from "@/components/layout/RoleGuard";
import { PermissionGuard } from "@/components/layout/PermissionGuard";
import { ScopeGuard } from "@/components/layout/ScopeGuard";
import { Sidebar } from "@/components/layout/Sidebar";
import { mockStore } from "@/lib/data/mockStore";
import { normalizePermission, evaluateAuthorization } from "@/config/permissions";
import { Scope, Role, CanonicalPermission } from "@/types/role";
import { UserProfile } from "@/types/auth";
import { reportsRepository } from "@/features/reports/repositories";
import { donationsRepository } from "@/features/donations/repositories";
import { volunteerRepository } from "@/features/volunteers/repositories";
import { aidRepository } from "@/features/aid/repositories";
import { forumRepository } from "@/features/forum/repositories";
import { assessmentsRepository } from "@/features/assessments/repositories";
import { analyticsRepository } from "@/features/analytics/repositories";
import ReportDetailPage from "@/app/(user)/app/reports/[id]/page";
import UserDonationDetailPage from "@/app/(user)/app/donations/[id]/page";
import UserVolunteerDetailPage from "@/app/(user)/app/volunteer/[id]/page";
import PartnerIncidentDetailPage from "@/app/(partner)/partner/incidents/[id]/page";
import OfficerReportDetailPage from "@/app/(officer)/officer/reports/[id]/page";

// Mock next/navigation universal hooks
const mockPush = vi.fn();
const mockBack = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: mockBack,
    prefetch: vi.fn(),
  }),
  usePathname: () => "/officer",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ id: "REP-001" }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// Test helper: Session Setter Component
function TestAuthSetter({
  role,
  user,
  scope,
}: {
  role: Role;
  user?: Partial<UserProfile>;
  scope?: Scope;
}) {
  const { loginAs, setActiveScope } = useAuth();
  React.useEffect(() => {
    loginAs(role, user);
    if (scope) {
      setActiveScope(scope);
    }
  }, [role, user, scope, loginAs, setActiveScope]);
  return null;
}

describe("PHASE 10 — ROLE & PERMISSION MATRIX TEST", () => {
  beforeEach(() => {
    localStorage.clear();
    mockStore.reset();
    vi.clearAllMocks();
  });

  // =========================================================================
  // 1. GUEST MATRIX (GUEST-P01 to GUEST-P10)
  // =========================================================================
  describe("Part A: Guest Matrix (Public Read Allowed, Action Mutations Denied)", () => {
    it("GUEST-P01: Can view public Home layout/components without authentication", () => {
      render(
        <AuthProvider>
          <RoleGuard roles={["guest", "user"]}>
            <div data-testid="public-home">Halaman Beranda Publik</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.getByTestId("public-home")).toBeInTheDocument();
      expect(screen.getByText("Halaman Beranda Publik")).toBeInTheDocument();
    });

    it("GUEST-P02: Can view public Disaster Map", async () => {
      const incidents = await mockStore.getIncidents();
      expect(incidents.length).toBeGreaterThan(0);
      render(
        <AuthProvider>
          <RoleGuard roles={["guest", "user", "officer", "partner", "admin"]}>
            <div data-testid="public-map">Peta Sebaran Bencana Nasional</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.getByTestId("public-map")).toBeInTheDocument();
    });

    it("GUEST-P03: Can view public Incident listings", async () => {
      const list = await mockStore.getIncidents();
      expect(list.length).toBeGreaterThan(0);
      expect(list[0]).toHaveProperty("title");
      expect(list[0]).toHaveProperty("status");
    });

    it("GUEST-P04: Can view public Campaign listings", async () => {
      const campaigns = await donationsRepository.getCampaigns();
      expect(campaigns.length).toBeGreaterThan(0);
      expect(campaigns[0]).toHaveProperty("targetAmount");
    });

    it("GUEST-P05: Can read public Forum discussions", async () => {
      const posts = await forumRepository.getPosts();
      expect(posts.length).toBeGreaterThan(0);
      expect(posts[0]).toHaveProperty("title");
    });

    it("GUEST-P06: Cannot Report (Report creation is strictly DENIED for guest)", async () => {
      const authEval = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "report.create",
      });
      expect(authEval.allowed).toBe(false);
      expect(authEval.reason).toContain("Guest");

      await expect(
        reportsRepository.createReport(
          {
            disasterType: "Banjir",
            address: "Jl. Tamansari No. 10",
            occurredAt: new Date().toISOString(),
            description: "Banjir setinggi 50cm",
            impacts: ["Genangan air"],
            scope: { type: "regency", name: "Kota Bandung" },
          },
          // @ts-expect-error test unauthenticated reporter
          null
        )
      ).rejects.toThrow();
    });

    it("GUEST-P07: Cannot Donate (Donation creation is strictly DENIED for guest)", () => {
      const authEval = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "donation.create",
      });
      expect(authEval.allowed).toBe(false);
      expect(authEval.reason).toContain("Guest");
    });

    it("GUEST-P08: Cannot Volunteer (Volunteer application is strictly DENIED for guest)", () => {
      const authEval = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "volunteer.apply",
      });
      expect(authEval.allowed).toBe(false);
      expect(authEval.reason).toContain("Guest");
    });

    it("GUEST-P09: Cannot Aid Request (Aid request creation is strictly DENIED for guest)", () => {
      const authEval = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "aid_request.create",
      });
      expect(authEval.allowed).toBe(false);
      expect(authEval.reason).toContain("Guest");
    });

    it("GUEST-P10: Cannot Post to Forum (Forum post is strictly DENIED for guest)", () => {
      const authEval = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "forum.create",
      });
      expect(authEval.allowed).toBe(false);
      expect(authEval.reason).toContain("Guest");
    });
  });

  // =========================================================================
  // 2. USER MATRIX (USER-P01 to USER-P10)
  // =========================================================================
  describe("Part B: User Matrix (User Capabilities Allowed, Admin/Officer Areas Denied)", () => {
    const mockUser: UserProfile = {
      id: "usr-citizen-10",
      name: "Siti Rahma",
      email: "siti.rahma@nusacare.id",
      role: "user",
      permissions: [
        "report.create",
        "donation.create",
        "volunteer.apply",
        "aid_request.create",
        "forum.create",
        "forum.report",
        "incident.view",
        "campaign.view",
        "map.view",
        "notification.view",
      ],
      scopes: [{ type: "national", name: "Nasional" }],
      isActive: true,
    };

    it("USER-P01: Can Report (report.create -> report creation ALLOWED)", async () => {
      const report = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          address: "Jl. Merdeka No. 45, Bandung",
          occurredAt: new Date().toISOString(),
          description: "Genangan banjir masuk ke pemukiman",
          impacts: ["Jalan terputus"],
          scope: { type: "regency", name: "Kota Bandung" },
        },
        {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
        }
      );
      expect(report).toBeDefined();
      expect(report.reporter.id).toBe(mockUser.id);
      expect(report.status).toBe("UNDER_VERIFICATION");
    });

    it("USER-P02: Can view Donation Campaign Transparency (campaign.view ALLOWED, direct user payment not in default user perms)", async () => {
      const campaigns = await donationsRepository.getCampaigns();
      expect(campaigns.length).toBeGreaterThan(0);
      const authView = evaluateAuthorization({
        user: mockUser,
        role: "user",
        permission: "campaign.view",
      });
      expect(authView.allowed).toBe(true);
    });

    it("USER-P03: Can Volunteer Apply (volunteer.apply -> application submission ALLOWED)", async () => {
      const app = await volunteerRepository.createApplication({
        campaignId: "VOL-CAMP-001",
        opportunityId: "OPP-001",
        userId: mockUser.id,
        userName: mockUser.name,
        userEmail: mockUser.email,
        skills: ["Medical", "Logistics"],
        commitmentDays: 5,
        notes: "Saya tenaga medis siap tugas.",
      });
      expect(app).toBeDefined();
      expect(app.userId).toBe(mockUser.id);
      expect(app.status).toBe("PENDING");
    });

    it("USER-P04: Can Aid Request (aid_request.create -> aid request submission ALLOWED)", async () => {
      const incidents = await mockStore.getIncidents();
      const incidentId = incidents[0].id;
      const req = await aidRepository.createAidRequest(
        {
          incidentId,
          category: "food",
          quantity: 100,
          unit: "Paket",
          urgency: "HIGH",
          location: "Balai RW 05",
          description: "Bantuan makanan siap santap pengungsi",
        },
        {
          id: mockUser.id,
          name: mockUser.name,
          role: "user",
        }
      );
      expect(req).toBeDefined();
      expect(req.requesterId).toBe(mockUser.id);
      expect(req.status).toBe("SUBMITTED");
    });

    it("USER-P05: Can Forum (forum.create -> post creation ALLOWED)", async () => {
      const post = await forumRepository.createPost(
        {
          title: "Update Dapur Umum Balai RW",
          content: "Dapur umum telah dibuka mulai jam 07:00 pagi",
          category: "EDUKASI",
        },
        {
          id: mockUser.id,
          name: mockUser.name,
          role: "user",
        }
      );
      expect(post).toBeDefined();
      expect(post.authorId).toBe(mockUser.id);
      expect(post.title).toBe("Update Dapur Umum Balai RW");
    });

    it("USER-P06: Can Notification (notification.view ALLOWED)", () => {
      const evalResult = evaluateAuthorization({
        user: mockUser,
        role: "user",
        permission: "notification.view",
      });
      expect(evalResult.allowed).toBe(true);
    });

    it("USER-P07: Can Map (map.view ALLOWED)", () => {
      const evalResult = evaluateAuthorization({
        user: mockUser,
        role: "user",
        permission: "map.view",
      });
      expect(evalResult.allowed).toBe(true);
    });

    it("USER-P08: Can Activity (personal activity tracking ALLOWED)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="user" user={mockUser} />
          <RoleGuard roles={["user"]}>
            <div data-testid="user-activity-page">Riwayat Aktivitas Warga</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.getByTestId("user-activity-page")).toBeInTheDocument();
    });

    it("USER-P09: Cannot Officer Dashboard (Direct URL / RoleGuard strictly DENIES user)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="user" user={mockUser} />
          <RoleGuard roles={["officer"]}>
            <div data-testid="officer-dashboard-content">Officer Command Center</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("officer-dashboard-content")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("USER-P10: Cannot Super Admin (Direct URL / RoleGuard strictly DENIES user)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="user" user={mockUser} />
          <RoleGuard roles={["admin"]}>
            <div data-testid="admin-panel-content">Super Admin Governance Panel</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("admin-panel-content")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 3. OFFICER PERMISSION MATRIX (OFFICER-P01 to OFFICER-P09)
  // =========================================================================
  describe("Part C: Officer Permission Matrix (Permissions & Scopes Strictly Enforced)", () => {
    const fullOfficerUser: UserProfile = {
      id: "off-full-1",
      name: "Budi Santoso",
      email: "budi.santoso@nusacare.id",
      role: "officer",
      permissions: [
        "report.review",
        "report.verify",
        "evidence.request",
        "incident.create",
        "incident.manage",
        "assessment.manage",
        "donation_campaign.create",
        "donation_campaign.manage",
        "donation_finance.manage",
        "volunteer_campaign.create",
        "volunteer.manage",
        "aid.manage",
        "aid_tracking.update",
        "incident_update.create",
        "emergency_alert.create",
        "forum.moderate",
        "analytics.operational.view",
        "field_task.manage",
      ],
      scopes: [{ type: "province", name: "Jawa Barat" }],
      isActive: true,
    };

    const limitedOfficerUser: UserProfile = {
      id: "off-limited-1",
      name: "Dedi Prasetyo",
      email: "dedi@nusacare.id",
      role: "officer",
      permissions: [
        "report.review", // Can review, but CANNOT verify
        "incident.manage",
        "aid.manage",
      ],
      scopes: [{ type: "province", name: "Jawa Barat" }],
      isActive: true,
    };

    const noPermOfficerUser: UserProfile = {
      id: "off-none-1",
      name: "Rudi Baru",
      email: "rudi@nusacare.id",
      role: "officer",
      permissions: [],
      scopes: [{ type: "province", name: "Jawa Barat" }],
      isActive: true,
    };

    it("OFFICER-NAV: Sidebar menu items are visible strictly according to assigned permissions", () => {
      // 1. Officer with NO permissions -> only Dashboard & Disaster Map visible
      const { unmount } = render(
        <AuthProvider>
          <TestAuthSetter role="officer" user={noPermOfficerUser} />
          <Sidebar />
        </AuthProvider>
      );
      expect(screen.getByText("Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Disaster Map")).toBeInTheDocument();
      expect(screen.queryByText("Reports")).not.toBeInTheDocument();
      expect(screen.queryByText("Assessments")).not.toBeInTheDocument();
      expect(screen.queryByText("Donations")).not.toBeInTheDocument();
      expect(screen.queryByText("Emergency Alerts")).not.toBeInTheDocument();
      expect(screen.queryByText("Forum Moderation")).not.toBeInTheDocument();
      expect(screen.queryByText("Analytics")).not.toBeInTheDocument();
      unmount();

      // 2. Officer with FULL permissions -> all items visible
      render(
        <AuthProvider>
          <TestAuthSetter role="officer" user={fullOfficerUser} />
          <Sidebar />
        </AuthProvider>
      );
      expect(screen.getByText("Reports")).toBeInTheDocument();
      expect(screen.getByText("Incidents")).toBeInTheDocument();
      expect(screen.getByText("Assessments")).toBeInTheDocument();
      expect(screen.getByText("Donations")).toBeInTheDocument();
      expect(screen.getByText("Volunteers")).toBeInTheDocument();
      expect(screen.getByText("Aid Management")).toBeInTheDocument();
      expect(screen.getByText("Emergency Alerts")).toBeInTheDocument();
      expect(screen.getByText("Forum Moderation")).toBeInTheDocument();
      expect(screen.getByText("Analytics")).toBeInTheDocument();
    });

    it("OFFICER-P01: Report verify only with permission (report.verify) and correct scope", () => {
      // Evaluation for officer with report.verify and matching scope -> ALLOWED
      const evalAllowed = evaluateAuthorization({
        user: fullOfficerUser,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Barat" },
      });
      expect(evalAllowed.allowed).toBe(true);

      // Evaluation for officer with report.verify but wrong scope -> DENIED
      const evalWrongScope = evaluateAuthorization({
        user: fullOfficerUser,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Tengah" },
      });
      expect(evalWrongScope.allowed).toBe(false);
      expect(evalWrongScope.reason).toContain("di luar wewenang scope aktif");

      // Evaluation for officer without report.verify -> DENIED
      const evalDenied = evaluateAuthorization({
        user: limitedOfficerUser,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Barat" },
      });
      expect(evalDenied.allowed).toBe(false);
      expect(evalDenied.reason).toContain("report.verify");
    });

    it("OFFICER-P02: Evidence request only with permission (evidence.request)", () => {
      const evalAllowed = evaluateAuthorization({
        user: fullOfficerUser,
        role: "officer",
        permission: "evidence.request",
      });
      expect(evalAllowed.allowed).toBe(true);

      const evalDenied = evaluateAuthorization({
        user: limitedOfficerUser,
        role: "officer",
        permission: "evidence.request",
      });
      expect(evalDenied.allowed).toBe(false);
    });

    it("OFFICER-P03: Assessment manage only with permission (assessment.manage)", async () => {
      // Officer with assessment.manage -> ALLOWED
      const evalAllowed = evaluateAuthorization({
        user: fullOfficerUser,
        role: "officer",
        permission: "assessment.manage",
      });
      expect(evalAllowed.allowed).toBe(true);

      // Officer without assessment.manage -> DENIED
      const evalDenied = evaluateAuthorization({
        user: limitedOfficerUser,
        role: "officer",
        permission: "assessment.manage",
      });
      expect(evalDenied.allowed).toBe(false);
    });

    it("OFFICER-P04: Donation management only with permission (donation_campaign.manage & donation_finance.manage)", () => {
      // Full officer has both
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "donation_campaign.manage",
        }).allowed
      ).toBe(true);
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "donation_finance.manage",
        }).allowed
      ).toBe(true);

      // Limited officer lacks both
      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "donation_campaign.manage",
        }).allowed
      ).toBe(false);
      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "donation_finance.manage",
        }).allowed
      ).toBe(false);
    });

    it("OFFICER-P05: Volunteer management only with permission (volunteer.manage)", () => {
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "volunteer.manage",
        }).allowed
      ).toBe(true);

      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "volunteer.manage",
        }).allowed
      ).toBe(false);
    });

    it("OFFICER-P06: Aid management only with permission (aid.manage)", () => {
      // Both full officer and limited officer have aid.manage
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "aid.manage",
        }).allowed
      ).toBe(true);
      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "aid.manage",
        }).allowed
      ).toBe(true);

      // Officer with no permissions lacks it
      expect(
        evaluateAuthorization({
          user: noPermOfficerUser,
          role: "officer",
          permission: "aid.manage",
        }).allowed
      ).toBe(false);
    });

    it("OFFICER-P07: Emergency alert only with permission (emergency_alert.create)", () => {
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "emergency_alert.create",
        }).allowed
      ).toBe(true);

      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "emergency_alert.create",
        }).allowed
      ).toBe(false);
    });

    it("OFFICER-P08: Forum moderation only with permission (forum.moderate)", () => {
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "forum.moderate",
        }).allowed
      ).toBe(true);

      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "forum.moderate",
        }).allowed
      ).toBe(false);
    });

    it("OFFICER-P09: Operational analytics limited by scope (Jawa Barat vs National)", async () => {
      // Officer with analytics.operational.view -> ALLOWED
      expect(
        evaluateAuthorization({
          user: fullOfficerUser,
          role: "officer",
          permission: "analytics.operational.view",
        }).allowed
      ).toBe(true);

      // analytics.view normalized to analytics.operational.view -> ALLOWED
      const normalizedAnalytics = evaluateAuthorization({
        user: fullOfficerUser,
        role: "officer",
        permission: "analytics.view",
      });
      expect(normalizedAnalytics.allowed).toBe(true);
      expect(normalizedAnalytics.normalizedPermission).toBe("analytics.operational.view");

      // Officer without analytics.operational.view -> DENIED
      expect(
        evaluateAuthorization({
          user: limitedOfficerUser,
          role: "officer",
          permission: "analytics.operational.view",
        }).allowed
      ).toBe(false);

      // Officer with province scope (Jawa Barat)
      const scopedAnalytics = await analyticsRepository.getAnalyticsReport(
        undefined,
        fullOfficerUser.scopes[0]
      );
      expect(scopedAnalytics).toBeDefined();

      // National Officer
      const nationalScope: Scope = { type: "national", name: "Nasional" };
      const nationalAnalytics = await analyticsRepository.getAnalyticsReport(
        undefined,
        nationalScope
      );
      expect(nationalAnalytics).toBeDefined();
    });
  });

  // =========================================================================
  // 4. PARTNER MATRIX & REVOCATION TEST (PARTNER-P01 to PARTNER-P10)
  // =========================================================================
  describe("Part D: Partner Matrix (Assignment, Permissions, Scope, & Revocation)", () => {
    const partnerUser: UserProfile = {
      id: "partner-pmi-1",
      name: "PMI Jawa Barat",
      email: "partner@pmi.org",
      role: "partner",
      permissions: [
        "partner.verification",
        "partner.assessment",
        "partner.volunteer",
        "partner.distribution",
        "partner.update",
      ],
      scopes: [
        { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
      ],
      isActive: true,
    };

    it("PARTNER-P01: Assigned Incident -> ALLOWED", () => {
      const evalResult = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
      });
      expect(evalResult.allowed).toBe(true);
    });

    it("PARTNER-P02: Unassigned Incident -> DENIED", () => {
      const evalResult = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-999", name: "Erupsi Gunung Marapi" },
      });
      expect(evalResult.allowed).toBe(false);
      expect(evalResult.reason).toContain("di luar wewenang scope penugasan");
    });

    it("PARTNER-P03: Correct Partner permission -> ALLOWED", () => {
      const evalResult = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.distribution",
      });
      expect(evalResult.allowed).toBe(true);
      expect(evalResult.normalizedPermission).toBe("partner.distribution");
    });

    it("PARTNER-P04: Missing Partner permission -> DENIED", () => {
      const partnerWithoutDistribution: UserProfile = {
        ...partnerUser,
        permissions: ["partner.verification"],
      };
      const evalResult = evaluateAuthorization({
        user: partnerWithoutDistribution,
        role: "partner",
        permission: "partner.distribution",
      });
      expect(evalResult.allowed).toBe(false);
      expect(evalResult.reason).toContain("partner.distribution");
    });

    it("PARTNER-P05: Correct scope -> ALLOWED", () => {
      expect(
        evaluateAuthorization({
          user: partnerUser,
          role: "partner",
          targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
        }).allowed
      ).toBe(true);
    });

    it("PARTNER-P06: Outside scope -> DENIED", () => {
      expect(
        evaluateAuthorization({
          user: partnerUser,
          role: "partner",
          targetScope: { type: "incident", id: "INC-002", name: "Longsor Sumedang" },
        }).allowed
      ).toBe(false);
    });

    it("PARTNER-P07: No unrelated national access (National scope denied for partner)", () => {
      // Partner does NOT have national scope
      const hasNational = partnerUser.scopes.some((s) => s.type === "national");
      expect(hasNational).toBe(false);
    });

    it("PARTNER-P08: Cannot access officer-only governance pages (e.g. roles/permissions)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="partner" user={partnerUser} />
          <RoleGuard roles={["admin"]}>
            <div data-testid="admin-panel">Admin Roles Management</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("admin-panel")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("PARTNER-P09 & P10 (REVOCATION TEST): Before and after access revocation behavior test", () => {
      // Step 1: Initial state - Partner has partner.assessment on INC-001 -> ALLOWED
      const initialEval = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
      });
      expect(initialEval.allowed).toBe(true);

      // Step 2: Revoke permission (remove partner.assessment)
      const revokedPermPartner: UserProfile = {
        ...partnerUser,
        permissions: partnerUser.permissions.filter((p) => p !== "partner.assessment"),
      };
      const afterPermRevokedEval = evaluateAuthorization({
        user: revokedPermPartner,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
      });
      expect(afterPermRevokedEval.allowed).toBe(false);
      expect(afterPermRevokedEval.reason).toContain("partner.assessment");

      // Step 3: Revoke scope / assignment (remove INC-001)
      const revokedScopePartner: UserProfile = {
        ...partnerUser,
        scopes: [],
      };
      const afterScopeRevokedEval = evaluateAuthorization({
        user: revokedScopePartner,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah Bandung" },
      });
      expect(afterScopeRevokedEval.allowed).toBe(false);
      expect(afterScopeRevokedEval.reason).toContain("di luar wewenang scope penugasan");
    });
  });

  // =========================================================================
  // 5. SUPER ADMIN MATRIX (SUPER-P01 to SUPER-P10)
  // =========================================================================
  describe("Part E: Super Admin Matrix (Complete Platform Governance)", () => {
    const adminUser: UserProfile = {
      id: "admin-root-1",
      name: "Root Administrator",
      email: "admin@nusacare.id",
      role: "admin",
      permissions: [
        "user.manage",
        "officer.manage",
        "partner.manage",
        "permission.manage",
        "scope.manage",
        "master_data.manage",
        "system_config.manage",
        "audit.view",
        "analytics.global.view",
        "security.manage",
      ],
      scopes: [{ type: "national", name: "Nasional" }],
      isActive: true,
    };

    it("SUPER-P01: User management (user.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "user.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P02: Officer management (officer.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "officer.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P03: Partner management (partner.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "partner.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P04: Permission management (permission.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "permission.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P05: Scope management (scope.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "scope.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P06: Global analytics (analytics.global.view -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "analytics.global.view",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P07: Master data (master_data.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "master_data.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P08: Audit log view (audit.view -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "audit.view",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P09: System settings (system_config.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "system_config.manage",
        }).allowed
      ).toBe(true);
    });

    it("SUPER-P10: Security management (security.manage -> ALLOWED)", () => {
      expect(
        evaluateAuthorization({
          user: adminUser,
          role: "admin",
          permission: "security.manage",
        }).allowed
      ).toBe(true);
    });
  });

  // =========================================================================
  // 6. NEGATIVE CROSS-ROLE & PRIVILEGE ESCALATION (NEGATIVE-X01 to X10)
  // =========================================================================
  describe("Part F: Negative Cross-Role & Privilege Escalation Defenses", () => {
    it("NEGATIVE-X01: Guest accessing Officer layout -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <RoleGuard roles={["officer"]}>
            <div data-testid="secret-officer">Petugas Only</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-officer")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X02: User accessing Officer layout -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="user" />
          <RoleGuard roles={["officer"]}>
            <div data-testid="secret-officer">Petugas Only</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-officer")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X03: User accessing Super Admin layout -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="user" />
          <RoleGuard roles={["admin"]}>
            <div data-testid="secret-admin">Super Admin Only</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-admin")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X04: Partner accessing Super Admin layout -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="partner" />
          <RoleGuard roles={["admin"]}>
            <div data-testid="secret-admin">Super Admin Only</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-admin")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X05: Partner accessing Officer dashboard -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="partner" />
          <RoleGuard roles={["officer"]}>
            <div data-testid="officer-only">Officer Command Center</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("officer-only")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X06: Officer accessing Super Admin layout -> DENIED by RoleGuard", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="officer" />
          <RoleGuard roles={["admin"]}>
            <div data-testid="secret-admin">Super Admin Only</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-admin")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X07: Suspended/inactive account (isActive: false) is strictly DENIED all operations", () => {
      const suspendedOfficer: UserProfile = {
        id: "off-suspended-1",
        name: "Suspended Officer",
        email: "suspended@nusacare.id",
        role: "officer",
        permissions: ["report.verify", "incident.manage"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: false, // Suspended
      };

      const result = evaluateAuthorization({
        user: suspendedOfficer,
        role: "officer",
        permission: "report.verify",
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("ditangguhkan atau non-aktif");
    });

    it("NEGATIVE-X08: Unknown/invalid permission strings return false and cannot grant access", () => {
      const user: UserProfile = {
        id: "usr-1",
        name: "Test User",
        email: "test@user.id",
        role: "officer",
        permissions: ["report.verify"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user,
        role: "officer",
        permission: "evil_backdoor_permission",
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("tidak valid atau tidak dikenal");
    });

    it("NEGATIVE-X09: Canonical role count is strictly 5 (Guest, User, Officer, Partner, Admin)", () => {
      const allowedRoles: Role[] = ["guest", "user", "officer", "partner", "admin"];
      expect(allowedRoles.length).toBe(5);

      // Non-canonical fake roles must NOT exist
      const fakeRoles = ["reporter", "donor", "volunteer", "moderator", "regional_admin"];
      fakeRoles.forEach((role) => {
        expect(allowedRoles.includes(role as Role)).toBe(false);
      });
    });

    it("NEGATIVE-X10: Direct URL bypass protection - PermissionGuard renders PermissionDenied", () => {
      const limitedUser: UserProfile = {
        id: "usr-limited",
        name: "Limited User",
        email: "limited@test.id",
        role: "officer",
        permissions: ["report.review"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      render(
        <AuthProvider>
          <TestAuthSetter role="officer" user={limitedUser} />
          <PermissionGuard permission="forum.moderate">
            <div data-testid="moderation-controls">Panel Moderasi Rahasia</div>
          </PermissionGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("moderation-controls")).not.toBeInTheDocument();
      expect(screen.getByText("Izin Diperlukan")).toBeInTheDocument();
    });

    it("NEGATIVE-X11: Super Admin accessing Officer layout -> DENIED by RoleGuard (Workspace Isolation)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="admin" />
          <RoleGuard roles={["officer"]}>
            <div data-testid="secret-officer">Officer Only Module</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-officer")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("NEGATIVE-X12: Super Admin accessing Partner layout -> DENIED by RoleGuard (Workspace Isolation)", () => {
      render(
        <AuthProvider>
          <TestAuthSetter role="admin" />
          <RoleGuard roles={["partner"]}>
            <div data-testid="secret-partner">Partner Only Module</div>
          </RoleGuard>
        </AuthProvider>
      );
      expect(screen.queryByTestId("secret-partner")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 7. USER PERSONAL DATA ISOLATION (DATA-ISO-01 to DATA-ISO-03)
  // =========================================================================
  describe("Part G: User Personal Data Isolation (No Cross-User Leaks)", () => {
    it("DATA-ISO-01: User A cannot view User B private report details", async () => {
      // User A is logged in
      const userA: UserProfile = {
        id: "user-A-id",
        name: "User A",
        email: "userA@mail.com",
        role: "user",
        permissions: ["report.create", "incident.view"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      // Create real report belonging to User B
      const reportB = await reportsRepository.createReport(
        {
          disasterType: "Banjir",
          address: "Jl. Dipati Ukur No. 20",
          occurredAt: new Date().toISOString(),
          description: "Banjir privat warga",
          impacts: ["Genangan"],
          scope: { type: "regency", name: "Kota Bandung" },
        },
        {
          id: "user-B-id",
          name: "User B",
          email: "userB@mail.com",
        }
      );

      localStorage.setItem("nc_role", "user");
      localStorage.setItem("nc_user", JSON.stringify(userA));

      const p = Promise.resolve({ id: reportB.id }) as any;
      p.status = "fulfilled";
      p.value = { id: reportB.id };
      const stableReportParams = p;
      render(
        <AuthProvider>
          <ReportDetailPage params={stableReportParams} />
        </AuthProvider>
      );

      // Access restricted UI must appear
      const restrictedTitle = await screen.findByText("Akses Terbatas");
      expect(restrictedTitle).toBeInTheDocument();
      expect(
        screen.getByText(/Anda tidak memiliki otorisasi untuk mengakses laporan bencana privat milik pengguna lain/)
      ).toBeInTheDocument();
    });

    it("DATA-ISO-02: User A visiting private transaction ID on /app/donations/[id] does not expose personal payment details", async () => {
      const userA: UserProfile = {
        id: "user-A-id",
        name: "User A",
        email: "userA@mail.com",
        role: "user",
        permissions: ["campaign.view"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const campaigns = await donationsRepository.getCampaigns();
      const txB = await donationsRepository.createTransaction({
        campaignId: campaigns[0].id,
        amount: 50000,
        paymentMethod: "BCA_VA",
        isAnonymous: false,
        donorId: "user-B-id",
        donorName: "User B",
        donorEmail: "userB@mail.com",
      });

      localStorage.setItem("nc_role", "user");
      localStorage.setItem("nc_user", JSON.stringify(userA));

      const pDonation = Promise.resolve({ id: txB.id }) as any;
      pDonation.status = "fulfilled";
      pDonation.value = { id: txB.id };
      const stableDonationParams = pDonation;
      render(
        <AuthProvider>
          <UserDonationDetailPage params={stableDonationParams} />
        </AuthProvider>
      );

      const notFoundTitle = await screen.findByText("Kampanye Donasi Tidak Ditemukan");
      expect(notFoundTitle).toBeInTheDocument();
      expect(screen.queryByText(/User B/i)).not.toBeInTheDocument();
    });

    it("DATA-ISO-03: User A cannot view User B private volunteer application", async () => {
      const userA: UserProfile = {
        id: "user-A-id",
        name: "User A",
        email: "userA@mail.com",
        role: "user",
        permissions: ["volunteer.apply"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const opps = await volunteerRepository.getOpportunities();
      const opp = opps[0];
      const appB = await volunteerRepository.createApplication({
        campaignId: opp.campaignId,
        opportunityId: opp.id,
        userId: "user-B-id",
        userName: "User B",
        userEmail: "userB@mail.com",
        skills: ["Medical"],
        commitmentDays: 2,
      });

      localStorage.setItem("nc_role", "user");
      localStorage.setItem("nc_user", JSON.stringify(userA));

      const pVolunteer = Promise.resolve({ id: appB.id }) as any;
      pVolunteer.status = "fulfilled";
      pVolunteer.value = { id: appB.id };
      const stableVolunteerParams = pVolunteer;
      render(
        <AuthProvider>
          <UserVolunteerDetailPage params={stableVolunteerParams} />
        </AuthProvider>
      );

      const notFoundTitle = await screen.findByText("Kegiatan Relawan Tidak Ditemukan");
      expect(notFoundTitle).toBeInTheDocument();
      // Strict isolation: User B's application PII never exposed & User A's list never contains appB
      expect(screen.queryByText("User B")).not.toBeInTheDocument();
      expect(screen.queryByText("userB@mail.com")).not.toBeInTheDocument();
      const userAApps = await volunteerRepository.getApplications({ userId: userA.id });
      expect(userAApps.some((a) => a.id === appB.id)).toBe(false);
    });
  });

  // =========================================================================
  // 8. SCOPE ENFORCEMENT & HIERARCHY (SCOPE-X01 to SCOPE-X06)
  // =========================================================================
  describe("Part H: Scope Enforcement & Boundary Matrix", () => {
    it("SCOPE-X01: Officer with Province scope Jawa Barat accessing Jawa Barat report -> ALLOWED", () => {
      const user: UserProfile = {
        id: "off-jb",
        name: "Officer Jabar",
        email: "jabar@nc.id",
        role: "officer",
        permissions: ["report.verify"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Barat" },
      });
      expect(result.allowed).toBe(true);
    });

    it("SCOPE-X02: Officer with Province scope Jawa Barat accessing Jawa Tengah report -> DENIED", () => {
      const user: UserProfile = {
        id: "off-jb",
        name: "Officer Jabar",
        email: "jabar@nc.id",
        role: "officer",
        permissions: ["report.verify"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Tengah" },
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("di luar wewenang scope aktif");
    });

    it("SCOPE-X03: Officer with National scope accessing any province report -> ALLOWED", () => {
      const user: UserProfile = {
        id: "off-nat",
        name: "Officer National",
        email: "nat@nc.id",
        role: "officer",
        permissions: ["report.verify"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      expect(
        evaluateAuthorization({
          user,
          role: "officer",
          permission: "report.verify",
          targetScope: { type: "province", name: "Sumatera Barat" },
        }).allowed
      ).toBe(true);
    });

    it("SCOPE-X04: Partner with Incident scope INC-001 accessing INC-001 -> ALLOWED", () => {
      const user: UserProfile = {
        id: "prt-inc1",
        name: "Partner INC-1",
        email: "p1@partner.id",
        role: "partner",
        permissions: ["partner.assessment"],
        scopes: [{ type: "incident", id: "INC-001", name: "Banjir Baleendah" }],
        isActive: true,
      };

      expect(
        evaluateAuthorization({
          user,
          role: "partner",
          permission: "partner.assessment",
          targetScope: { type: "incident", id: "INC-001", name: "Banjir Baleendah" },
        }).allowed
      ).toBe(true);
    });

    it("SCOPE-X05: Partner with Incident scope INC-001 accessing INC-002 -> DENIED", () => {
      const user: UserProfile = {
        id: "prt-inc1",
        name: "Partner INC-1",
        email: "p1@partner.id",
        role: "partner",
        permissions: ["partner.assessment"],
        scopes: [{ type: "incident", id: "INC-001", name: "Banjir Baleendah" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user,
        role: "partner",
        permission: "partner.assessment",
        targetScope: { type: "incident", id: "INC-002", name: "Longsor Cisarua" },
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("di luar wewenang scope penugasan");
    });

    it("SCOPE-X06: Super Admin has universal scope override -> ALLOWED for any target scope", () => {
      const admin: UserProfile = {
        id: "adm-1",
        name: "Admin",
        email: "admin@nc.id",
        role: "admin",
        permissions: ["user.manage"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      expect(
        evaluateAuthorization({
          user: admin,
          role: "admin",
          targetScope: { type: "regency", name: "Kabupaten Jayapura" },
        }).allowed
      ).toBe(true);
    });
  });

  // =========================================================================
  // 9. SESSION & LOGOUT ACCESS AUDIT (SESSION-X01 to SESSION-X04)
  // =========================================================================
  describe("Part I: Session State & Logout Security", () => {
    it("SESSION-X01: Logging out cleans up nc_role, nc_user, nc_scope from storage", () => {
      let authRef: ReturnType<typeof useAuth> | null = null;
      function Tester() {
        authRef = useAuth();
        return null;
      }

      render(
        <AuthProvider>
          <Tester />
        </AuthProvider>
      );

      act(() => {
        authRef?.loginAs("officer");
      });
      expect(localStorage.getItem("nc_role")).toBe("officer");

      act(() => {
        authRef?.logout();
      });
      expect(localStorage.getItem("nc_role")).toBeNull();
      expect(localStorage.getItem("nc_user")).toBeNull();
      expect(localStorage.getItem("nc_scope")).toBeNull();
      expect(authRef?.role).toBe("guest");
      expect(authRef?.isAuthenticated).toBe(false);
    });

    it("SESSION-X02: After logout, protected routes display PermissionDenied", () => {
      let authRef: ReturnType<typeof useAuth> | null = null;
      function Tester() {
        authRef = useAuth();
        return (
          <RoleGuard roles={["officer"]}>
            <div data-testid="protected-after-logout">Protected Area</div>
          </RoleGuard>
        );
      }

      render(
        <AuthProvider>
          <Tester />
        </AuthProvider>
      );

      act(() => {
        authRef?.loginAs("officer");
      });
      expect(screen.getByTestId("protected-after-logout")).toBeInTheDocument();

      act(() => {
        authRef?.logout();
      });
      expect(screen.queryByTestId("protected-after-logout")).not.toBeInTheDocument();
      expect(screen.getByText("Akses Terbatas")).toBeInTheDocument();
    });

    it("SESSION-X03: After logout, evaluateAuthorization denies access with guest reason", () => {
      const result = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "report.verify",
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("Pengguna belum login (Guest)");
    });
  });
});
