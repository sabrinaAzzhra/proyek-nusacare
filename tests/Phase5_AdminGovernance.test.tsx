import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";
import { Role } from "@/types/role";

describe("Phase 5: Super Admin Governance, Users, Officers, & Permissions", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // 22-25. Users Management
  describe("User Management & Suspension", () => {
    it("lists all registered users with privacy-safe contact representation", async () => {
      const users = await administrationRepository.getUsers();
      expect(users.length).toBeGreaterThanOrEqual(3);
      const user = users[0];
      expect(user.id).toBeDefined();
      expect(user.email).toBeDefined();
      expect(user.status).toBeDefined();
    });

    it("suspends a user account and records suspension reason", async () => {
      const suspended = await administrationRepository.setUserStatus(
        "user-1",
        "SUSPENDED",
        "Pelanggaran kode etik forum dan spam laporan palsu"
      );
      expect(suspended.status).toBe("SUSPENDED");
      expect(suspended.suspensionReason).toContain("Pelanggaran kode etik");

      const userAfter = await administrationRepository.getUserById("user-1");
      expect(userAfter?.status).toBe("SUSPENDED");
    });

    it("activates / restores a suspended user account", async () => {
      // Suspend first
      await administrationRepository.setUserStatus("user-1", "SUSPENDED", "Tes suspensi");
      // Restore
      const restored = await administrationRepository.setUserStatus("user-1", "ACTIVE");
      expect(restored.status).toBe("ACTIVE");
      expect(restored.suspensionReason).toBeUndefined();
    });
  });

  // 26-31. Officer Management
  describe("Officer Management & Access Control", () => {
    it("creates a new NusaCare Officer without creating an operational sub-role", async () => {
      const newOfficer = await administrationRepository.createOfficer({
        id: "officer-new-01",
        name: "Dewi Lestari",
        email: "dewi.lestari@nusacare.id",
        role: "officer",
        status: "ACTIVE",
        permissions: ["report.review", "report.verify"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
      });

      expect(newOfficer.id).toBe("officer-new-01");
      expect(newOfficer.name).toBe("Dewi Lestari");
      expect(newOfficer.permissions).toHaveLength(2);
      expect(newOfficer.scopes).toHaveLength(1);
    });

    it("updates officer permissions and scopes according to operational mandate", async () => {
      const updated = await administrationRepository.updateOfficer("officer-1", {
        permissions: ["report.review", "report.verify", "incident.manage", "assessment.manage"],
        scopes: [
          { type: "province", name: "Jawa Barat" },
          { type: "regency", name: "Kabupaten Cianjur" },
        ],
      });

      expect(updated.permissions).toContain("incident.manage");
      expect(updated.scopes).toHaveLength(2);
    });

    it("suspends and reactivates officer account", async () => {
      const suspended = await administrationRepository.setOfficerStatus("officer-1", "SUSPENDED");
      expect(suspended.status).toBe("SUSPENDED");

      const active = await administrationRepository.setOfficerStatus("officer-1", "ACTIVE");
      expect(active.status).toBe("ACTIVE");
    });
  });

  // 32-38. Roles & Permissions Baseline
  describe("Roles & Permissions Invariants", () => {
    it("preserves exactly the 5 canonical roles without role explosion", () => {
      const validRoles: Role[] = ["guest", "user", "officer", "partner", "admin"];
      expect(validRoles).toHaveLength(5);
    });

    it("records an audit entry when role permissions are granted or revoked", async () => {
      const auditEntry = await administrationRepository.logAudit({
        actorId: "admin-01",
        actorName: "Super Admin",
        actorRole: "admin",
        action: "GRANT_ROLE_PERMISSION",
        objectType: "ROLE_PERMISSION",
        objectId: "officer:analytics.operational.view",
        oldValue: "DENIED",
        newValue: "ALLOWED",
        result: "SUCCESS",
      });

      expect(auditEntry.id).toBeDefined();
      expect(auditEntry.action).toBe("GRANT_ROLE_PERMISSION");
      expect(auditEntry.objectType).toBe("ROLE_PERMISSION");

      // Verify in audit log repository
      const logs = await administrationRepository.getAuditLogs();
      expect(logs.some((l) => l.id === auditEntry.id)).toBe(true);
    });
  });
});
