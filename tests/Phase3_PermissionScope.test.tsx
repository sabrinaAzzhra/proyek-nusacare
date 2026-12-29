import { describe, it, expect } from "vitest";
import { evaluateAuthorization, isCanonicalPermission } from "@/config/permissions";
import { UserProfile } from "@/types/auth";
import { Scope } from "@/types/role";

describe("Phase 3: Permission & Mandatory Scope Matrix", () => {
  it("verifies canonical permission registrations for Phase 3", () => {
    expect(isCanonicalPermission("aid_request.create")).toBe(true);
    expect(isCanonicalPermission("aid.manage")).toBe(true);
    expect(isCanonicalPermission("aid_tracking.update")).toBe(true);
    expect(isCanonicalPermission("incident_update.create")).toBe(true);
    expect(isCanonicalPermission("emergency_alert.create")).toBe(true);
    expect(isCanonicalPermission("partner.aid_fulfillment")).toBe(true);
    expect(isCanonicalPermission("partner.distribution")).toBe(true);
  });

  it("evaluates Guest: cannot perform authenticated actions like creating aid request or managing operations", () => {
    const guestUser: UserProfile = {
      id: "guest",
      name: "Guest Visitor",
      email: "",
      role: "guest",
      permissions: ["map.view", "incident.view", "campaign.view"],
      isActive: true,
    };

    // Denied authenticated mutations
    expect(
      evaluateAuthorization({
        user: guestUser,
        role: "guest",
        permission: "aid_request.create",
      }).allowed
    ).toBe(false);

    expect(
      evaluateAuthorization({
        user: guestUser,
        role: "guest",
        permission: "aid.manage",
      }).allowed
    ).toBe(false);

    expect(
      evaluateAuthorization({
        user: guestUser,
        role: "guest",
        permission: "emergency_alert.create",
      }).allowed
    ).toBe(false);
  });

  it("evaluates User: allows aid request creation, denies verification, updates, and alerts", () => {
    const regularUser: UserProfile = {
      id: "usr-01",
      name: "Warga",
      email: "warga@example.com",
      role: "user",
      permissions: [
        "report.create",
        "aid_request.create",
        "donation.create",
        "volunteer.apply",
        "map.view",
      ],
      isActive: true,
    };

    // Allowed
    expect(
      evaluateAuthorization({
        user: regularUser,
        role: "user",
        permission: "aid_request.create",
      }).allowed
    ).toBe(true);

    expect(
      evaluateAuthorization({
        user: regularUser,
        role: "user",
        permission: "map.view",
      }).allowed
    ).toBe(true);

    // Denied
    expect(
      evaluateAuthorization({
        user: regularUser,
        role: "user",
        permission: "aid.manage",
      }).allowed
    ).toBe(false);

    expect(
      evaluateAuthorization({
        user: regularUser,
        role: "user",
        permission: "incident_update.create",
      }).allowed
    ).toBe(false);

    expect(
      evaluateAuthorization({
        user: regularUser,
        role: "user",
        permission: "emergency_alert.create",
      }).allowed
    ).toBe(false);
  });

  it("evaluates Officer Scope: allows in-scope West Java operations, denies East Java", () => {
    const westJavaScope: Scope = { type: "province", name: "Jawa Barat" };
    const eastJavaTargetScope: Scope = { type: "province", name: "Jawa Timur" };
    const westJavaTargetScope: Scope = { type: "province", name: "Jawa Barat" };

    const officer: UserProfile = {
      id: "off-jabar",
      name: "Petugas Jabar",
      email: "jabar@nusacare.id",
      role: "officer",
      scope: westJavaScope,
      scopes: [westJavaScope],
      permissions: [
        "aid.manage",
        "aid_tracking.update",
        "incident_update.create",
        "emergency_alert.create",
      ],
      isActive: true,
    };

    // In-scope West Java aid management: ALLOWED
    const jabarAuth = evaluateAuthorization({
      user: officer,
      role: "officer",
      permission: "aid.manage",
      targetScope: westJavaTargetScope,
    });
    expect(jabarAuth.allowed).toBe(true);

    // Out-of-scope East Java aid management: DENIED
    const jatimAuth = evaluateAuthorization({
      user: officer,
      role: "officer",
      permission: "aid.manage",
      targetScope: eastJavaTargetScope,
    });
    expect(jatimAuth.allowed).toBe(false);

    // In-scope alert creation: ALLOWED
    const alertJabarAuth = evaluateAuthorization({
      user: officer,
      role: "officer",
      permission: "emergency_alert.create",
      targetScope: westJavaTargetScope,
    });
    expect(alertJabarAuth.allowed).toBe(true);

    // Out-of-scope alert creation: DENIED
    const alertJatimAuth = evaluateAuthorization({
      user: officer,
      role: "officer",
      permission: "emergency_alert.create",
      targetScope: eastJavaTargetScope,
    });
    expect(alertJatimAuth.allowed).toBe(false);
  });

  it("evaluates Partner: scoped aid fulfillment allowed, but cannot broadcast emergency alerts", () => {
    const partnerUser: UserProfile = {
      id: "ptn-pmi",
      name: "PMI Jawa Barat",
      email: "pmi@example.com",
      role: "partner",
      scope: { type: "province", name: "Jawa Barat" },
      scopes: [{ type: "province", name: "Jawa Barat" }],
      permissions: [
        "partner.aid_fulfillment",
        "partner.distribution",
        "partner.assessment",
      ],
      isActive: true,
    };

    // Allowed partner permissions
    expect(
      evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.aid_fulfillment",
      }).allowed
    ).toBe(true);

    expect(
      evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.distribution",
      }).allowed
    ).toBe(true);

    // Partner is NOT allowed to broadcast emergency alerts
    expect(
      evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "emergency_alert.create",
      }).allowed
    ).toBe(false);
  });
});
