import { describe, it, expect } from "vitest";
import { getForumRepository } from "@/features/forum/repositories";
import { getSmartEngineRepository } from "@/features/smart-engine/repositories";
import { getAnalyticsRepository } from "@/features/analytics/repositories";
import { getReportsRepository } from "@/features/reports/repositories";
import { getAlertsRepository } from "@/features/alerts/repositories";

describe("Phase 4: Cross-Feature End-to-End Integration", () => {
  const forumRepo = getForumRepository();
  const smartRepo = getSmartEngineRepository();
  const analyticsRepo = getAnalyticsRepository();
  const reportsRepo = getReportsRepository();
  const alertsRepo = getAlertsRepository();

  it("completes full Forum to Moderation to Audit Trail workflow", async () => {
    // 1. User creates a post
    const post = await forumRepo.createPost(
      {
        title: "Info Posko Logistik RT 02",
        content: "Ada tumpukan sampah menghambat aliran sungai di jembatan darurat.",
        category: "FIELD_REPORT",
      },
      { id: "usr-99", name: "Warga Tanggap" }
    );
    expect(post.status).toBe("PUBLISHED");

    // 2. Another user reports this post
    const report = await forumRepo.reportContent(
      {
        targetType: "POST",
        targetId: post.id,
        reasonCategory: "MISINFORMATION",
        reasonDetails: "Data lokasi salah, bukan di RT 02 melainkan RT 05.",
      },
      { id: "usr-100", name: "Warga Koreksi" }
    );
    expect(report.status).toBe("PENDING_REVIEW");

    // 3. Officer moderates the post (HIDE)
    const officer = { id: "off-mod-88", name: "Officer Rahmat" };
    const moderated = await forumRepo.moderateContent(
      report.id,
      "HIDE",
      officer,
      "Disembunyikan sementara sampai lokasi diklarifikasi oleh ketua RT."
    );
    expect(moderated.status).toBe("HIDDEN");

    // 4. Verify post status is updated and audit trail logged
    const updatedPost = await forumRepo.getPostById(post.id);
    expect(updatedPost?.status).toBe("HIDDEN");

    const auditLogs = await forumRepo.getModerationAuditLogs(report.id);
    expect(auditLogs.length).toBeGreaterThan(0);
    expect(auditLogs[0].action).toBe("HIDE");
  });

  it("integrates Smart Matching + Confidence in report verification workflow", async () => {
    const report = await reportsRepo.getReportById("REP-2026-001");
    expect(report).toBeDefined();

    // Smart matching checks potential duplicates
    const matches = await smartRepo.getReportMatches("REP-2026-001");
    expect(Array.isArray(matches)).toBe(true);

    // Confidence assistant calculates signals
    const confidence = await smartRepo.getConfidenceAssessment("REP-2026-001");
    expect(confidence.confidenceScore).toBeGreaterThan(0);

    // Human verifier makes authoritative decision (Report does not auto-verify)
    expect(confidence.reportId).toBe("REP-2026-001");
  });

  it("integrates Incident context with Smart Priority and Smart Alert Assistance", async () => {
    const incidentId = "INC-2026-001";

    // 1. Smart priority recommendation
    const priorityRec = await smartRepo.getPriorityRecommendation(incidentId);
    expect(priorityRec.recommendedPriority).toBeDefined();

    // 2. Candidate alert insight
    const alertInsight = await smartRepo.getAlertInsight(incidentId);
    expect(alertInsight).not.toBeNull();
    expect(alertInsight?.isPublished).toBe(false);

    // 3. Officer creates alert from insight
    const createdAlert = await alertsRepo.createAlert(
      {
        incidentId,
        title: alertInsight!.candidateTitle,
        message: alertInsight!.suggestedMessage,
        targetArea: alertInsight!.targetArea,
        urgency: alertInsight!.suggestedUrgency,
      },
      { id: "off-lead-01", name: "Officer Pemimpin" }
    );
    expect(createdAlert.status).toBe("DRAFT");
  });

  it("verifies operational data propagates into unified Officer Analytics", async () => {
    const analytics = await analyticsRepo.getOperationalAnalytics();

    expect(analytics.incident.totalIncidents).toBeGreaterThan(0);
    expect(analytics.verification.totalReports).toBeGreaterThan(0);
    expect(analytics.donation.totalCampaigns).toBeGreaterThanOrEqual(0);
    expect(analytics.volunteer.totalApplications).toBeGreaterThanOrEqual(0);
    expect(analytics.aid.totalRequests).toBeGreaterThanOrEqual(0);
  });

  it("verifies canonical routing configuration across navigation blueprint", async () => {
    const { OFFICER_NAV_GROUPS } = await import("@/config/navigation");
    const communityGroup = OFFICER_NAV_GROUPS.find((g) => g.groupTitle === "COMMUNITY");
    expect(communityGroup).toBeDefined();

    const forumModItem = communityGroup?.items.find((i) => i.title === "Forum Moderation");
    expect(forumModItem).toBeDefined();
    // CANONICAL ROUTE: /officer/forum-moderation
    expect(forumModItem?.href).toBe("/officer/forum-moderation");
  });

  it("STRICT BOUNDARY: Citizen forum post cannot mutate or masquerade as an Official Incident Update", async () => {
    const post = await forumRepo.createPost(
      {
        title: "Kabar Banjir Jalan Merdeka Terputus",
        content: "Katanya ada luapan air setinggi 1 meter di jalan utama.",
        category: "FIELD_REPORT",
      },
      { id: "usr-citizen-42", name: "Warga Waspada" }
    );

    expect(post.isOfficialUpdate).toBeFalsy();
    expect((post as unknown as Record<string, unknown>).isVerifiedFact).toBeFalsy();
  });
});
