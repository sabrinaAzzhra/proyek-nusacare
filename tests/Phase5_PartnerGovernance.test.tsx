import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { partnerRepository } from "@/features/partners/repositories/partnerRepository";
import { PartnerTaskType } from "@/types/partner";

describe("Phase 5: Partner Management & Assignment Governance", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // 1. Partner List
  it("retrieves the full list of registered humanitarian partner organizations", async () => {
    const partners = await partnerRepository.getPartners();
    expect(partners).toBeDefined();
    expect(partners.length).toBeGreaterThanOrEqual(3);
    const pmi = partners.find((p) => p.id === "partner-1");
    expect(pmi?.name).toBe("PMI Kota Bandung");
  });

  // 2. Pending Verification Queue
  it("filters and isolates partners with PENDING_VERIFICATION status", async () => {
    const all = await partnerRepository.getPartners();
    const pending = all.filter((p) => p.status === "PENDING_VERIFICATION");
    expect(pending.every((p) => p.status === "PENDING_VERIFICATION")).toBe(true);
    expect(pending.some((p) => p.id === "partner-2")).toBe(true);
  });

  // 3. Partner Verification and Activation
  it("verifies and transitions partner from PENDING_VERIFICATION to ACTIVE", async () => {
    const verified = await partnerRepository.verifyPartner({
      partnerId: "partner-2",
      approved: true,
      notes: "Dokumen legalitas Kemenkumham dan akreditasi BNPB terverifikasi valid",
      permissions: ["partner.verification", "partner.assessment"],
    });
    expect(verified.status).toBe("ACTIVE");
    expect(verified.verifiedAt).toBeDefined();
    expect(verified.verificationNotes).toContain("Kemenkumham");

    // Verify it is now in active list
    const all = await partnerRepository.getPartners();
    const target = all.find((p) => p.id === "partner-2");
    expect(target?.status).toBe("ACTIVE");
  });

  // 4. Partner Suspension
  it("suspends active partner and isolates their operational state", async () => {
    const suspended = await partnerRepository.setPartnerStatus(
      "partner-1",
      "SUSPENDED",
      "Pelanggaran protokol distribusi logistik"
    );
    expect(suspended.status).toBe("SUSPENDED");

    const partnerAfter = await partnerRepository.getPartnerById("partner-1");
    expect(partnerAfter?.status).toBe("SUSPENDED");
  });

  // 5. Partner Permission Assignment
  it("assigns and revokes specific canonical permissions for partners without role explosion", async () => {
    const partner = await partnerRepository.getPartnerById("partner-1");
    expect(partner).toBeDefined();

    // Assign new permission
    const updatedPerms = [...(partner?.permissions || []), "partner.aid_fulfillment" as const];
    const updated = await partnerRepository.updatePartnerPermissions("partner-1", updatedPerms);
    expect(updated.permissions).toContain("partner.aid_fulfillment");

    // Revoke permission
    const revokedPerms = updated.permissions.filter((p) => p !== "partner.aid_fulfillment");
    const afterRevoke = await partnerRepository.updatePartnerPermissions("partner-1", revokedPerms);
    expect(afterRevoke.permissions).not.toContain("partner.aid_fulfillment");
  });

  // 6. Partner Scope Assignment
  it("updates partner operational geographical and incident scopes", async () => {
    const newScopes = [
      { type: "province" as const, name: "Jawa Barat" },
      { type: "regency" as const, name: "Kabupaten Cianjur" },
      { type: "incident" as const, id: "INC-2026-001", name: "Banjir Luapan Citarum" },
    ];
    const updated = await partnerRepository.updatePartnerScopes("partner-1", newScopes);
    expect(updated.scopes).toHaveLength(3);
    expect(updated.scopes.some((s) => s.type === "incident" && s.id === "INC-2026-001")).toBe(true);
  });

  // 7. Partner Access Restriction (Out-of-scope check)
  it("restricts partner access to unassigned incidents", async () => {
    const assignments = await partnerRepository.getPartnerAssignments("partner-1");
    const assignedIncidents = assignments.map((a) => a.incidentId);

    // partner-1 is assigned to INC-2026-001
    expect(assignedIncidents).toContain("INC-2026-001");
    // partner-1 is NOT assigned to INC-2026-999
    expect(assignedIncidents).not.toContain("INC-2026-999");
  });

  // 8. Historical Record Retention on Revocation
  it("retains historical assignment records when an assignment is revoked", async () => {
    const initial = await partnerRepository.getPartnerAssignments("partner-1");
    const assignmentToRevoke = initial[0];
    expect(assignmentToRevoke).toBeDefined();

    const revoked = await partnerRepository.updatePartnerAssignmentStatus(assignmentToRevoke.id, "REVOKED");
    expect(revoked.status).toBe("REVOKED");

    // Historical record still exists in database
    const allAssignments = await partnerRepository.getPartnerAssignments();
    const found = allAssignments.find((a) => a.id === assignmentToRevoke.id);
    expect(found).toBeDefined();
    expect(found?.status).toBe("REVOKED");
  });

  // 9. Incident Assignment
  it("supports assigning a partner organization to an incident", async () => {
    const assignment = await partnerRepository.createPartnerAssignment({
      partnerId: "partner-1",
      taskType: "FIELD_UPDATE",
      incidentId: "INC-2026-002",
      notes: "Monitoring lapangan posko pengungsian",
    });
    expect(assignment.id).toBeDefined();
    expect(assignment.incidentId).toBe("INC-2026-002");
    expect(assignment.taskType).toBe("FIELD_UPDATE");
    expect(assignment.status).toBe("ASSIGNED");
  });

  // 10-14. Specialized Assignment Types (VERIFICATION, ASSESSMENT, VOLUNTEER, DISTRIBUTION, FIELD_UPDATE)
  it("supports all required assignment types (VERIFICATION, ASSESSMENT, VOLUNTEER, DISTRIBUTION, FIELD_UPDATE)", async () => {
    const types: PartnerTaskType[] = [
      "VERIFICATION",
      "ASSESSMENT",
      "VOLUNTEER",
      "DISTRIBUTION",
      "FIELD_UPDATE",
    ];

    for (const t of types) {
      const a = await partnerRepository.createPartnerAssignment({
        partnerId: "partner-1",
        taskType: t,
        incidentId: "INC-2026-001",
        notes: `Tugas operasional tipe ${t}`,
      });
      expect(a.taskType).toBe(t);
      expect(a.status).toBe("ASSIGNED");
    }
  });
});
