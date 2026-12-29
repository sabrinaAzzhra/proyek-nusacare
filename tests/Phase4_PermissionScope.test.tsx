import { describe, it, expect } from "vitest";
import { evaluateAuthorization } from "@/config/permissions";
import { UserProfile } from "@/types/auth";

describe("Phase 4: Permission and Scope Boundaries (Role -> Permission -> Scope)", () => {
  const guestUser = null;

  const normalUser: UserProfile = {
    id: "usr-01",
    name: "Warga Biasa",
    email: "warga@example.com",
    role: "user",
    permissions: ["forum.create", "forum.report", "report.create"],
    scopes: [],
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  };

  const officerWithMod: UserProfile = {
    id: "off-01",
    name: "Petugas Lapangan",
    email: "officer@nusacare.id",
    role: "officer",
    permissions: [
      "forum.moderate",
      "analytics.operational.view",
      "report.review",
      "report.verify",
    ],
    scopes: [{ type: "province", name: "Jawa Barat" }],
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  };

  const officerWithoutMod: UserProfile = {
    id: "off-02",
    name: "Petugas Logistik Saja",
    email: "logistik@nusacare.id",
    role: "officer",
    permissions: ["aid.manage"],
    scopes: [{ type: "province", name: "Jawa Barat" }],
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
  };

  it("Guest is denied posting, reporting, or moderation operations", () => {
    const postAuth = evaluateAuthorization({
      user: guestUser,
      role: "guest",
      permission: "forum.create",
    });
    expect(postAuth.allowed).toBe(false);

    const modAuth = evaluateAuthorization({
      user: guestUser,
      role: "guest",
      permission: "forum.moderate",
    });
    expect(modAuth.allowed).toBe(false);
  });

  it("User has forum.create and forum.report permissions", () => {
    const createAuth = evaluateAuthorization({
      user: normalUser,
      role: "user",
      permission: "forum.create",
    });
    expect(createAuth.allowed).toBe(true);

    const reportAuth = evaluateAuthorization({
      user: normalUser,
      role: "user",
      permission: "forum.report",
    });
    expect(reportAuth.allowed).toBe(true);
  });

  it("User is strictly denied forum.moderate and analytics.operational.view", () => {
    const modAuth = evaluateAuthorization({
      user: normalUser,
      role: "user",
      permission: "forum.moderate",
    });
    expect(modAuth.allowed).toBe(false);

    const analyticsAuth = evaluateAuthorization({
      user: normalUser,
      role: "user",
      permission: "analytics.operational.view",
    });
    expect(analyticsAuth.allowed).toBe(false);
  });

  it("Officer with forum.moderate is authorized to moderate community reports", () => {
    const modAuth = evaluateAuthorization({
      user: officerWithMod,
      role: "officer",
      permission: "forum.moderate",
    });
    expect(modAuth.allowed).toBe(true);
  });

  it("Officer without forum.moderate is denied moderation actions", () => {
    const modAuth = evaluateAuthorization({
      user: officerWithoutMod,
      role: "officer",
      permission: "forum.moderate",
    });
    expect(modAuth.allowed).toBe(false);
  });

  it("Officer with provincial scope (Jawa Barat) is denied target in Jawa Tengah", () => {
    const inScopeAuth = evaluateAuthorization({
      user: officerWithMod,
      role: "officer",
      permission: "report.verify",
      scope: officerWithMod.scope,
      targetScope: { type: "province", code: "32", name: "Jawa Barat" },
    });
    expect(inScopeAuth.allowed).toBe(true);

    const outOfScopeAuth = evaluateAuthorization({
      user: officerWithMod,
      role: "officer",
      permission: "report.verify",
      scope: officerWithMod.scope,
      targetScope: { type: "province", code: "33", name: "Jawa Tengah" },
    });
    expect(outOfScopeAuth.allowed).toBe(false);
  });
});
