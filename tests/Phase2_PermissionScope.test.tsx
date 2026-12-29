import { describe, it, expect, beforeEach } from "vitest";
import { evaluateAuthorization } from "@/config/permissions";
import { UserProfile } from "@/types/auth";
import { Scope } from "@/types/role";

describe("Phase 2 — Permission, Scope & Partner Restriction Matrix", () => {
  beforeEach(() => {
    // Clean state
  });

  // TEST 23 — OFFICER WITHOUT DONATION MANAGEMENT PERMISSION
  it("denies campaign creation/management to an Officer who lacks donation_campaign.manage permission", () => {
    const officerWithoutDonationPerm: UserProfile = {
      id: "usr-officer-field-only",
      name: "Petugas Lapangan Saja",
      email: "field@nusacare.org",
      role: "officer",
      permissions: ["report.verify", "incident.manage", "volunteer.manage"], // No donation permissions
      scopes: [{ type: "regional", id: "REG-01", name: "Jawa Barat" }],
      isActive: true,
    };

    // Evaluate donation_campaign.manage
    const result = evaluateAuthorization({
      user: officerWithoutDonationPerm,
      role: "officer",
      permission: "donation_campaign.manage",
      targetScope: { type: "regional", id: "REG-01", name: "Jawa Barat" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("tidak memiliki canonical permission");

    // Evaluate donation_finance.manage
    const financeResult = evaluateAuthorization({
      user: officerWithoutDonationPerm,
      role: "officer",
      permission: "donation_finance.manage",
      targetScope: { type: "regional", id: "REG-01", name: "Jawa Barat" },
    });

    expect(financeResult.allowed).toBe(false);
  });

  // TEST 24 — OFFICER OUTSIDE TARGET SCOPE
  it("denies campaign/fund management when Officer has permission but is outside target scope", () => {
    const officerBandungOnly: UserProfile = {
      id: "usr-officer-bandung",
      name: "Petugas Kabupaten Bandung",
      email: "bandung@nusacare.org",
      role: "officer",
      permissions: ["donation_campaign.manage", "donation_finance.manage"],
      scopes: [{ type: "regional", id: "REG-BDG", name: "Kabupaten Bandung" }],
      isActive: true,
    };

    // Target is outside scope: Kabupaten Cianjur
    const cianjurScope: Scope = {
      type: "regional",
      id: "REG-CJR",
      name: "Kabupaten Cianjur",
    };

    const result = evaluateAuthorization({
      user: officerBandungOnly,
      role: "officer",
      permission: "donation_campaign.manage",
      targetScope: cianjurScope,
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("di luar wewenang scope");
  });

  // TEST 25 — PARTNER RESTRICTION (INCIDENT A ALLOWED, INCIDENT B DENIED, NO FINANCIAL ACCESS)
  it("restricts Partner to assigned incident scope only and strictly blocks financial management", () => {
    const partnerVolunteerOrg: UserProfile = {
      id: "usr-partner-relawan",
      name: "Mitra Relawan Mandiri",
      email: "relawan@mitra.org",
      role: "partner",
      permissions: ["partner.volunteer"],
      scopes: [{ type: "incident", id: "INC-2026-001", name: "Banjir Baleendah" }],
      isActive: true,
    };

    // 1. Target scope INC-2026-001 -> ALLOWED
    const scopeInc1: Scope = {
      type: "incident",
      id: "INC-2026-001",
      name: "Banjir Baleendah",
    };
    const resultInc1 = evaluateAuthorization({
      user: partnerVolunteerOrg,
      role: "partner",
      permission: "volunteer.manage", // maps to partner.volunteer
      targetScope: scopeInc1,
    });

    expect(resultInc1.allowed).toBe(true);

    // 2. Target scope INC-2026-002 -> DENIED (Wrong scope)
    const scopeInc2: Scope = {
      type: "incident",
      id: "INC-2026-002",
      name: "Gempa Cianjur",
    };
    const resultInc2 = evaluateAuthorization({
      user: partnerVolunteerOrg,
      role: "partner",
      permission: "volunteer.manage",
      targetScope: scopeInc2,
    });

    expect(resultInc2.allowed).toBe(false);
    expect(resultInc2.reason).toContain("di luar wewenang scope penugasan");

    // 3. Partner attempting financial management -> STRICTLY DENIED
    const financeResult = evaluateAuthorization({
      user: partnerVolunteerOrg,
      role: "partner",
      permission: "donation_finance.manage",
      targetScope: scopeInc1,
    });

    expect(financeResult.allowed).toBe(false);
  });

  it("strictly prevents regular users (citizens) and guests from managing funds or campaigns", () => {
    const regularCitizen: UserProfile = {
      id: "usr-citizen-01",
      name: "Siti Rahma",
      email: "siti@example.com",
      role: "user",
      permissions: ["report.create", "volunteer.apply"],
      scopes: [{ type: "national", name: "Nasional" }],
      isActive: true,
    };

    const campaignManageResult = evaluateAuthorization({
      user: regularCitizen,
      role: "user",
      permission: "donation_campaign.manage",
    });
    expect(campaignManageResult.allowed).toBe(false);

    const financeManageResult = evaluateAuthorization({
      user: regularCitizen,
      role: "user",
      permission: "donation_finance.manage",
    });
    expect(financeManageResult.allowed).toBe(false);
  });
});
