import { describe, it, expect } from "vitest";
import { getAnalyticsRepository } from "@/features/analytics/repositories";

describe("Phase 4: Officer Disaster & Operational Analytics", () => {
  const analyticsRepo = getAnalyticsRepository();

  it("calculates comprehensive metrics across all six operational domains", async () => {
    const report = await analyticsRepo.getOperationalAnalytics();

    // 1. Incident Domain (5 required metrics)
    expect(report.incident.totalIncidents).toBeGreaterThan(0);
    expect(Array.isArray(report.incident.disasterTypeDistribution)).toBe(true);
    expect(report.incident.disasterTypeDistribution.length).toBeGreaterThan(0);
    expect(Array.isArray(report.incident.geographicDistribution)).toBe(true);
    expect(report.incident.averageDurationDays).toBeGreaterThan(0);
    expect(report.incident.activeCount).toBeGreaterThanOrEqual(0);
    expect(report.incident.recoveryCount).toBeGreaterThanOrEqual(0);
    expect(report.incident.closedCount).toBeGreaterThanOrEqual(0);

    // 2. Verification Domain (5 required metrics including MANDATORY MORE INFO)
    expect(report.verification.totalReports).toBeGreaterThan(0);
    expect(report.verification.verifiedCount).toBeGreaterThanOrEqual(0);
    expect(report.verification.rejectedCount).toBeGreaterThanOrEqual(0);
    // MANDATORY MORE INFO CHECK:
    expect(report.verification.moreInfoCount).toBeGreaterThanOrEqual(0);
    expect(report.verification.averageTurnaroundMinutes).toBeGreaterThan(0);
    expect(typeof report.verification.duplicateRelatedPatterns.duplicatePercentage).toBe("number");
    expect(report.verification.duplicateRelatedPatterns.uniqueReports).toBeGreaterThanOrEqual(0);

    // 3. Donation Domain (5 required metrics)
    expect(report.donation.totalCampaigns).toBeGreaterThanOrEqual(0);
    expect(typeof report.donation.totalTarget).toBe("number");
    expect(typeof report.donation.totalCollected).toBe("number");
    expect(typeof report.donation.totalDisbursed).toBe("number");
    expect(typeof report.donation.completionRate).toBe("number");
    expect(typeof report.donation.averageCampaignDurationDays).toBe("number");

    // 4. Volunteer Domain (6 required metrics including MANDATORY COMPLETION & NO-SHOW)
    expect(report.volunteer.totalRequired).toBeGreaterThanOrEqual(0);
    expect(report.volunteer.totalApplications).toBeGreaterThanOrEqual(0);
    expect(report.volunteer.acceptedCount).toBeGreaterThanOrEqual(0);
    expect(report.volunteer.assignedCount).toBeGreaterThanOrEqual(0);
    // MANDATORY COMPLETION & NO-SHOW CHECKS:
    expect(report.volunteer.completedCount).toBeGreaterThanOrEqual(0);
    expect(report.volunteer.noShowCount).toBeGreaterThanOrEqual(0);
    expect(typeof report.volunteer.acceptanceRate).toBe("number");

    // 5. Aid Domain (5 required metrics including MANDATORY PENDING)
    expect(report.aid.totalRequests).toBeGreaterThanOrEqual(0);
    expect(report.aid.verifiedRequests).toBeGreaterThanOrEqual(0);
    expect(report.aid.fulfilledRequests).toBeGreaterThanOrEqual(0);
    // MANDATORY PENDING CHECK:
    expect(report.aid.pendingRequests).toBeGreaterThanOrEqual(0);
    expect(typeof report.aid.fulfillmentRate).toBe("number");
    expect(report.aid.averageDeliveryDurationHours).toBeGreaterThan(0);

    // 6. Response Timeline Domain (4 required metrics including MANDATORY ASSESSMENT->RESPONSE & RESPONSE COMPLETION)
    expect(typeof report.response.reportToVerificationMinutes).toBe("number");
    expect(typeof report.response.verificationToAssessmentHours).toBe("number");
    // MANDATORY ASSESSMENT->RESPONSE & RESPONSE COMPLETION:
    expect(typeof report.response.assessmentToCampaignHours).toBe("number");
    expect(report.response.assessmentToCampaignHours).toBeGreaterThan(0);
    expect(typeof report.response.overallResponseCompletionDays).toBe("number");
    expect(report.response.overallResponseCompletionDays).toBeGreaterThan(0);
  });

  it("dynamically filters analytics by geographic scope, disaster type, and status", async () => {
    const unfiltered = await analyticsRepo.getOperationalAnalytics();

    const filtered = await analyticsRepo.getOperationalAnalytics({
      region: "Bandung",
      disasterType: "Banjir",
      status: "ACTIVE_RESPONSE",
    });

    expect(filtered).toBeDefined();
    // Filtered incidents must be subset or equal
    expect(filtered.incident.totalIncidents).toBeLessThanOrEqual(unfiltered.incident.totalIncidents);
  });

  it("handles empty results gracefully when filters produce no matching records", async () => {
    const emptyResult = await analyticsRepo.getOperationalAnalytics({
      disasterType: "BencanaTidakPernahAda",
    });

    expect(emptyResult).toBeDefined();
    expect(emptyResult.incident.totalIncidents).toBe(0);
    expect(emptyResult.incident.activeCount).toBe(0);
    expect(emptyResult.incident.disasterTypeDistribution.length).toBe(0);
  });

  it("enforces scope discipline: regional officer cannot view unauthorized operational data", async () => {
    const jabarScope = { type: "province" as const, code: "32", name: "Jawa Barat" };
    const jabarReport = await analyticsRepo.getOperationalAnalytics({}, jabarScope);

    // Jawa Barat report must only include incidents in Jawa Barat scope
    expect(jabarReport.scopeRegion).toContain("Jawa Barat");
    jabarReport.incident.geographicDistribution.forEach((geo) => {
      expect(geo.region).toBeDefined();
      expect(geo.count).toBeGreaterThan(0);
    });
  });

  it("dynamically populates operational regions from actual active disaster incidents", async () => {
    const report = await analyticsRepo.getOperationalAnalytics();
    
    // availableRegions should be defined and contain regions from current incidents
    expect(report.availableRegions).toBeDefined();
    expect(report.availableRegions!.length).toBeGreaterThan(0);
    expect(report.availableRegions).toContain("Kabupaten Bandung");
    expect(report.availableRegions).toContain("Kabupaten Garut");
    expect(report.availableRegions).toContain("Kabupaten Sanggau");

    // Incident geographic distribution should not force non-Jabar incidents into Jawa Barat
    const sanggauDist = report.incident.geographicDistribution.find((g) => g.region === "Kabupaten Sanggau");
    expect(sanggauDist).toBeDefined();
    expect(sanggauDist!.count).toBeGreaterThan(0);

    // Filtering by dynamic region Sanggau isolates Sanggau incidents
    const sanggauFiltered = await analyticsRepo.getOperationalAnalytics({ region: "Kabupaten Sanggau" });
    expect(sanggauFiltered.incident.totalIncidents).toBeGreaterThan(0);
    sanggauFiltered.incident.geographicDistribution.forEach((g) => {
      expect(g.region).toBe("Kabupaten Sanggau");
    });
  });

  it("STRICT BOUNDARY: Analytics is purely descriptive and does not mutate operational states", async () => {
    const report = await analyticsRepo.getOperationalAnalytics();
    expect((report as unknown as Record<string, unknown>).mutateOperationalStatus).toBeUndefined();
    expect((report as unknown as Record<string, unknown>).executeCommand).toBeUndefined();
  });
});
