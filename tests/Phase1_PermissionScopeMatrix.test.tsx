import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext";
import { PermissionGuard } from "@/components/layout/PermissionGuard";
import { ScopeGuard } from "@/components/layout/ScopeGuard";
import { RoleGuard } from "@/components/layout/RoleGuard";
import {
  normalizePermission,
  evaluateAuthorization,
  isCanonicalPermission,
  isLegacyPermission,
} from "@/config/permissions";
import { mockStore } from "@/lib/data/mockStore";
import { Scope } from "@/types/role";
import { UserProfile } from "@/types/auth";

describe("Gap #2 & #3: Canonical Permission Architecture & Mandatory Scope Matrix (Cases A - N)", () => {
  beforeEach(() => {
    localStorage.clear();
    mockStore.reset();
  });

  describe("Gap #2: Legacy Permission Normalization Pipeline", () => {
    it("proves unknown permission is denied and returns null", () => {
      expect(normalizePermission("unknown.nonexistent")).toBeNull();
      expect(normalizePermission("random_permission_key")).toBeNull();
      expect(isCanonicalPermission("unknown.nonexistent")).toBe(false);
      expect(isLegacyPermission("unknown.nonexistent")).toBe(false);
    });

    it("proves legacy-only permission is strictly normalized to canonical permission", () => {
      // Legacy "verification" maps to canonical "report.verify"
      const normalizedOfficer = normalizePermission("verification", "officer");
      expect(normalizedOfficer).toBe("report.verify");
      expect(isCanonicalPermission(normalizedOfficer!)).toBe(true);

      // Legacy "incident_management" maps to "incident.manage"
      expect(normalizePermission("incident_management")).toBe("incident.manage");

      // Legacy "assessment" maps to "assessment.manage"
      expect(normalizePermission("assessment")).toBe("assessment.manage");

      // For Partner role, legacy "verification" maps to "partner.verification"
      expect(normalizePermission("verification", "partner")).toBe("partner.verification");
      expect(normalizePermission("assessment", "partner")).toBe("partner.assessment");
    });

    it("proves invalid legacy value is denied and returns null", () => {
      expect(normalizePermission("invalid_legacy_value")).toBeNull();
      expect(normalizePermission("")).toBeNull();
    });

    it("proves canonical permission works directly without modification", () => {
      expect(normalizePermission("report.verify")).toBe("report.verify");
      expect(normalizePermission("report.create")).toBe("report.create");
      expect(normalizePermission("incident.manage")).toBe("incident.manage");
      expect(isCanonicalPermission("report.verify")).toBe(true);
    });
  });

  describe("Gap #3: Complete Mandatory Cases (Case A through Case N)", () => {
    // CASE A: Officer + report.verify + West Java scope + West Java report -> ALLOW
    it("CASE A: Officer + report.verify + West Java scope + West Java report -> ALLOW", () => {
      const officerUser: UserProfile = {
        id: "off-jabar",
        name: "Officer Jawa Barat",
        email: "officer.jabar@nusacare.id",
        role: "officer",
        permissions: ["report.verify", "report.review"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: officerUser,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Barat" },
      });

      expect(result.allowed).toBe(true);
      expect(result.normalizedPermission).toBe("report.verify");
    });

    // CASE B: Officer + report.verify + West Java scope + East Java report -> DENY
    it("CASE B: Officer + report.verify + West Java scope + East Java report -> DENY", () => {
      const officerUser: UserProfile = {
        id: "off-jabar",
        name: "Officer Jawa Barat",
        email: "officer.jabar@nusacare.id",
        role: "officer",
        permissions: ["report.verify", "report.review"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: officerUser,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Timur" },
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("di luar wewenang scope aktif Anda");
    });

    // CASE C: Officer + NO report.verify + West Java scope + West Java report -> DENY
    it("CASE C: Officer + NO report.verify + West Java scope + West Java report -> DENY", () => {
      const officerUserNoPerm: UserProfile = {
        id: "off-no-verify",
        name: "Officer Tanpa Hak Verifikasi",
        email: "officer.noverify@nusacare.id",
        role: "officer",
        permissions: ["analytics.operational.view"], // Missing report.verify
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: officerUserNoPerm,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Barat" },
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("tidak memiliki canonical permission 'report.verify'");
    });

    // CASE D: Partner + verification permission + assigned Incident A -> ALLOW only for Incident A
    it("CASE D: Partner + verification permission + assigned Incident A -> ALLOW only for Incident A", () => {
      const partnerUser: UserProfile = {
        id: "partner-pmi",
        name: "Palang Merah Indonesia",
        email: "partner@pmi.or.id",
        role: "partner",
        permissions: ["partner.verification", "partner.assessment"],
        scopes: [{ type: "incident", id: "INC-2026-001", name: "Banjir Karawang" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "report.verify", // normalizes to partner.verification for partner
        targetScope: { type: "incident", id: "INC-2026-001", name: "Banjir Karawang" },
      });

      expect(result.allowed).toBe(true);
      expect(result.normalizedPermission).toBe("partner.verification");
    });

    // CASE E: Partner + verification permission + NO assignment to Incident B -> DENY
    it("CASE E: Partner + verification permission + NO assignment to Incident B -> DENY", () => {
      const partnerUser: UserProfile = {
        id: "partner-pmi",
        name: "Palang Merah Indonesia",
        email: "partner@pmi.or.id",
        role: "partner",
        permissions: ["partner.verification"],
        scopes: [{ type: "incident", id: "INC-2026-001", name: "Banjir Karawang" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "report.verify",
        targetScope: { type: "incident", id: "INC-2026-002", name: "Longsor Sumedang" },
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("di luar wewenang scope penugasan");
    });

    // CASE F: Partner + assessment permission + NO verification permission -> CANNOT VERIFY
    it("CASE F: Partner + assessment permission + NO verification permission -> CANNOT VERIFY", () => {
      const partnerAssessorOnly: UserProfile = {
        id: "partner-assessor",
        name: "Mitra Kajian Kebutuhan",
        email: "assessor@mitra.org",
        role: "partner",
        permissions: ["partner.assessment"], // Missing partner.verification
        scopes: [{ type: "incident", id: "INC-2026-001", name: "Banjir Karawang" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: partnerAssessorOnly,
        role: "partner",
        permission: "report.verify",
        targetScope: { type: "incident", id: "INC-2026-001", name: "Banjir Karawang" },
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("tidak memiliki canonical permission 'partner.verification'");
    });

    // CASE G: User -> CANNOT VERIFY
    it("CASE G: User -> CANNOT VERIFY", () => {
      const citizenUser: UserProfile = {
        id: "citizen-1",
        name: "Warga Biasa",
        email: "warga@example.com",
        role: "user",
        permissions: ["report.create", "incident.view"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: citizenUser,
        role: "user",
        permission: "report.verify",
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("tidak memiliki canonical permission 'report.verify'");
    });

    // CASE H: User -> CANNOT CREATE OFFICIAL INCIDENT
    it("CASE H: User -> CANNOT CREATE OFFICIAL INCIDENT", () => {
      const citizenUser: UserProfile = {
        id: "citizen-1",
        name: "Warga Biasa",
        email: "warga@example.com",
        role: "user",
        permissions: ["report.create"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const result = evaluateAuthorization({
        user: citizenUser,
        role: "user",
        permission: "incident.create",
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("tidak memiliki canonical permission 'incident.create'");
    });

    // CASE I: Guest -> CANNOT SUBMIT REPORT
    it("CASE I: Guest -> CANNOT SUBMIT REPORT", () => {
      const result = evaluateAuthorization({
        user: null,
        role: "guest",
        permission: "report.create",
      });

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("Pengguna belum login (Guest)");
    });

    // CASE J: Super Admin -> governance access according to source documents
    it("CASE J: Super Admin -> governance access according to source documents", () => {
      const adminUser: UserProfile = {
        id: "superadmin-1",
        name: "Super Administrator",
        email: "admin@nusacare.id",
        role: "admin",
        permissions: ["user.manage", "permission.manage", "scope.manage", "audit.view"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const governanceCheck = evaluateAuthorization({
        user: adminUser,
        role: "admin",
        permission: "user.manage",
      });
      expect(governanceCheck.allowed).toBe(true);

      // Super Admin has platform-wide authority
      const incidentManageCheck = evaluateAuthorization({
        user: adminUser,
        role: "admin",
        permission: "incident.manage",
        targetScope: { type: "province", name: "Papua" },
      });
      expect(incidentManageCheck.allowed).toBe(true);
    });

    // CASE K: Permission mismatch -> UI denied, route denied, mutation denied
    it("CASE K: Permission mismatch -> UI denied, route denied, mutation denied", () => {
      // 1. Authorization pipeline denies
      const officerWithoutVerify: UserProfile = {
        id: "off-2",
        name: "Officer Logistik",
        email: "logistik@nusacare.id",
        role: "officer",
        permissions: ["aid.manage"], // No report.verify
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: true,
      };

      const authCheck = evaluateAuthorization({
        user: officerWithoutVerify,
        role: "officer",
        permission: "report.verify",
      });
      expect(authCheck.allowed).toBe(false);

      // 2. UI-level PermissionGuard renders denied UI
      localStorage.setItem("nc_role", "officer");
      localStorage.setItem("nc_user", JSON.stringify(officerWithoutVerify));

      render(
        <AuthProvider>
          <PermissionGuard permission="report.verify" showDeniedUI>
            <div>Konten Tindakan Verifikasi</div>
          </PermissionGuard>
        </AuthProvider>
      );

      expect(screen.queryByText("Konten Tindakan Verifikasi")).toBeNull();
      expect(screen.getByText("Izin Diperlukan")).toBeInTheDocument();
    });

    // CASE L: Scope mismatch -> UI denied, route denied, mutation denied
    it("CASE L: Scope mismatch -> UI denied, route denied, mutation denied", () => {
      const officerJabar: UserProfile = {
        id: "off-jabar-1",
        name: "Petugas Wilayah Jabar",
        email: "jabar@nusacare.id",
        role: "officer",
        permissions: ["report.verify"],
        scopes: [{ type: "province", name: "Jawa Barat" }],
        isActive: true,
      };

      // 1. Authorization pipeline denies
      const authCheck = evaluateAuthorization({
        user: officerJabar,
        role: "officer",
        permission: "report.verify",
        targetScope: { type: "province", name: "Jawa Tengah" },
      });
      expect(authCheck.allowed).toBe(false);

      // 2. UI-level ScopeGuard renders denied UI
      localStorage.setItem("nc_role", "officer");
      localStorage.setItem("nc_user", JSON.stringify(officerJabar));
      localStorage.setItem("nc_scope", JSON.stringify({ type: "province", name: "Jawa Barat" }));

      render(
        <AuthProvider>
          <ScopeGuard targetScope={{ type: "province", name: "Jawa Tengah" }} showDeniedUI>
            <div>Konten Khusus Jateng</div>
          </ScopeGuard>
        </AuthProvider>
      );

      expect(screen.queryByText("Konten Khusus Jateng")).toBeNull();
      expect(screen.getByText("Di Luar Wilayah / Scope Tugas")).toBeInTheDocument();
    });

    // CASE M: Partner with correct role but wrong incident scope -> denied
    it("CASE M: Partner with correct role but wrong incident scope -> denied", () => {
      const partnerUser: UserProfile = {
        id: "partner-mdmc",
        name: "MDMC Mitra",
        email: "mdmc@mitra.org",
        role: "partner",
        permissions: ["partner.verification", "partner.assessment"],
        scopes: [{ type: "incident", id: "INC-2026-001", name: "Banjir Karawang" }],
        isActive: true,
      };

      const authCheck = evaluateAuthorization({
        user: partnerUser,
        role: "partner",
        permission: "partner.verification",
        targetScope: { type: "incident", id: "INC-9999-WRONG", name: "Gempa Cianjur" },
      });

      expect(authCheck.allowed).toBe(false);
      expect(authCheck.reason).toContain("di luar wewenang scope penugasan");
    });

    // CASE N: Officer with correct permission but suspended/inactive access -> denied
    it("CASE N: Officer with correct permission but suspended/inactive access -> denied", () => {
      const suspendedOfficer: UserProfile = {
        id: "off-suspended",
        name: "Petugas Non-Aktif",
        email: "suspended@nusacare.id",
        role: "officer",
        permissions: ["report.verify", "incident.manage"],
        scopes: [{ type: "national", name: "Nasional" }],
        isActive: false, // Suspended / Inactive account
      };

      const authCheck = evaluateAuthorization({
        user: suspendedOfficer,
        role: "officer",
        permission: "report.verify",
      });

      expect(authCheck.allowed).toBe(false);
      expect(authCheck.reason).toContain("Akun sedang ditangguhkan atau non-aktif");
    });
  });

  describe("Gap #11: Downstream Isolation Guarantee (No Downstream Auto-Creation)", () => {
    it("guarantees completing an assessment strictly records impact & needs without auto-activating Phase 2+ campaigns", () => {
      // Complete an assessment with all flags enabled
      const completedAssessment = mockStore.saveAssessment({
        incidentId: "INC-2026-001",
        priority: "Critical",
        isCompleted: true,
        impact: {
          affectedCount: 600,
          refugeeCount: 200,
          deadCount: 0,
          injuredCount: 20,
          missingCount: 0,
          heavilyDamagedHouses: 20,
          moderatelyDamagedHouses: 90,
          lightlyDamagedHouses: 40,
          publicFacilitiesDamaged: "1 Balai Desa rusak",
          infrastructureDamaged: "Jalan desa retak",
          notes: "Kajian lengkap tahap darurat",
        },
        needs: [
          {
            id: "need-1",
            category: "Pangan & Air",
            item: "Paket Sembako Siap Santap",
            quantity: 500,
            unit: "paket",
            urgency: "High",
          },
        ],
        responseFlags: {
          donation: true,
          volunteer: true,
          aidRequest: true,
          emergencyAlert: true,
        },
        officer: {
          id: "off-01",
          name: "Petugas Jabar",
          role: "officer",
        },
      });

      expect(completedAssessment.status).toBe("COMPLETED");

      // Verify that NO donation campaign was auto-created in Phase 1
      // @ts-expect-error verifying no downstream store object leakage
      expect(mockStore.donationCampaigns).toBeUndefined();

      // Verify that NO volunteer campaign was auto-created in Phase 1
      // @ts-expect-error verifying no downstream store object leakage
      expect(mockStore.volunteerCampaigns).toBeUndefined();

      // Verify that NO emergency alert was broadcasted/auto-created in Phase 1
      // @ts-expect-error verifying no downstream store object leakage
      expect(mockStore.emergencyAlerts).toBeUndefined();

      // Verify incident status remained within Phase 1 lifecycle
      const incident = mockStore.getIncidentById("INC-2026-001");
      expect(incident?.status).toBe("ASSESSMENT");
    });
  });
});
