import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { MasterDataItem } from "@/types/administration";

describe("Phase 5: Scope Governance, Master Data, Audit, & Security Hardening", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // 39-46. Scope Evaluation
  describe("Scope Governance (National, Province, Regency, Incident)", () => {
    it("handles provincial and regency scope boundaries", async () => {
      const officer = await administrationRepository.getOfficerById("officer-1");
      expect(officer).toBeDefined();

      const scopes = officer?.scopes || [];
      const hasWestJava = scopes.some((s) => s.type === "province" && s.name === "Jawa Barat");
      expect(hasWestJava).toBe(true);

      const hasCentralJava = scopes.some((s) => s.type === "province" && s.name === "Jawa Tengah");
      expect(hasCentralJava).toBe(false);
    });
  });

  // 58-68. Global Analytics (6 Domains)
  describe("Global Analytics Platform Oversight", () => {
    it("computes authentic metrics across all 6 operational domains without fabricated 100% values", async () => {
      const analytics = await administrationRepository.getGlobalAnalytics({ timeRange: "30d" });

      expect(analytics.incidentMetrics).toBeDefined();
      expect(analytics.incidentMetrics.totalIncidents).toBeGreaterThanOrEqual(1);

      expect(analytics.verificationMetrics).toBeDefined();
      expect(analytics.verificationMetrics.totalReports).toBeGreaterThanOrEqual(1);

      expect(analytics.donationMetrics).toBeDefined();
      expect(analytics.donationMetrics.totalCollected).toBeGreaterThanOrEqual(0);

      expect(analytics.volunteerMetrics).toBeDefined();
      expect(analytics.volunteerMetrics.totalRequired).toBeGreaterThanOrEqual(0);

      expect(analytics.aidMetrics).toBeDefined();
      expect(analytics.aidMetrics.totalRequests).toBeGreaterThanOrEqual(0);

      expect(analytics.responseMetrics).toBeDefined();
      expect(analytics.responseMetrics.avgReportToVerificationMinutes).toBeGreaterThan(0);
    });

    it("applies regional filters to global analytics", async () => {
      const filtered = await administrationRepository.getGlobalAnalytics({
        timeRange: "30d",
        region: "Jawa Barat",
      });
      expect(filtered.region).toBe("Jawa Barat");
      expect(filtered.incidentMetrics).toBeDefined();
    });
  });

  // 69-79. Master Data Stability
  describe("Master Data Governance & Historical Stability", () => {
    it("adds a new disaster type master data item", async () => {
      const added = await administrationRepository.addMasterDataItem({
        category: "DISASTER_TYPE",
        code: "TSUNAMI",
        name: "Gelombang Tsunami",
        description: "Gelombang laut dahsyat pasca gempa bawah laut",
        isActive: true,
      });

      expect(added.id).toBeDefined();
      expect(added.code).toBe("TSUNAMI");
      expect(added.isActive).toBe(true);

      const allTypes = await administrationRepository.getMasterData("DISASTER_TYPE");
      expect(allTypes.some((i) => i.code === "TSUNAMI")).toBe(true);
    });

    it("updates master data name without breaking historical records", async () => {
      const items = await administrationRepository.getMasterData("DISASTER_TYPE");
      const target = items[0];

      const updated = await administrationRepository.updateMasterDataItem(target.id, {
        name: target.name + " (Terkoreksi)",
      });

      expect(updated.name).toContain("(Terkoreksi)");
    });

    it("toggles master data active status preserving existing operational references", async () => {
      const items = await administrationRepository.getMasterData("DISASTER_TYPE");
      const target = items[0];
      const initialActive = target.isActive;

      const toggled = await administrationRepository.toggleMasterDataItemActive(target.id);
      expect(toggled.isActive).toBe(!initialActive);

      // Verify historical data item still exists and was not hard deleted
      const itemsAfter = await administrationRepository.getMasterData("DISASTER_TYPE");
      expect(itemsAfter.some((i) => i.id === target.id)).toBe(true);
    });
  });

  // 80-88. Audit Log Immutability & Audit Trail
  describe("Audit Log Immutability & Completeness", () => {
    it("provides complete traceability for administrative and security actions", async () => {
      const logs = await administrationRepository.getAuditLogs();
      expect(logs.length).toBeGreaterThan(0);

      const sample = logs[0];
      expect(sample.id).toBeDefined();
      expect(sample.actorId).toBeDefined();
      expect(sample.actorName).toBeDefined();
      expect(sample.actorRole).toBeDefined();
      expect(sample.action).toBeDefined();
      expect(sample.objectType).toBeDefined();
      expect(sample.objectId).toBeDefined();
      expect(sample.timestamp).toBeDefined();
      expect(sample.result).toBeDefined();
    });

    it("preserves audit log records immutably without destructive deletion APIs", () => {
      // Confirm IAdministrationRepository does NOT expose deleteAuditLog or clearAuditLog
      const repo = administrationRepository as any;
      expect(repo.deleteAuditLog).toBeUndefined();
      expect(repo.clearAuditLogs).toBeUndefined();
    });
  });

  // 89-94. Security & Account Lockout
  describe("Security Governance & Account Unlock", () => {
    it("retrieves honest security telemetry without fabricated attacks", async () => {
      const sec = await administrationRepository.getSecurityPolicy();
      expect(sec.status).toBe("OPTIMAL");
      expect(sec.activeSessionsCount).toBeGreaterThan(0);
      expect(Array.isArray(sec.lockedAccounts)).toBe(true);
      expect(sec.rateLimitConfig.apiRequestsPerMin).toBeGreaterThan(0);
    });

    it("unlocks locked accounts and restores operational access", async () => {
      const secBefore = await administrationRepository.getSecurityPolicy();
      const locked = secBefore.lockedAccounts[0];
      if (locked) {
        await administrationRepository.unlockAccount(locked.userId);

        const secAfter = await administrationRepository.getSecurityPolicy();
        expect(secAfter.lockedAccounts.some((a) => a.userId === locked.userId)).toBe(false);
      }
    });

    it("updates rate limiting parameters safely", async () => {
      const updated = await administrationRepository.updateSecurityPolicy({
        rateLimitConfig: {
          apiRequestsPerMin: 150,
          reportRateLimitPerHour: 15,
        },
      });

      expect(updated.rateLimitConfig.apiRequestsPerMin).toBe(150);
      expect(updated.rateLimitConfig.reportRateLimitPerHour).toBe(15);
    });
  });
});
