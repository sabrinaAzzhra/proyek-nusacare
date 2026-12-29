import {
  Permission,
  CanonicalPermission,
  LegacyPermission,
  Role,
  Scope,
} from "@/types/role";
import { UserProfile } from "@/types/auth";

export interface PermissionDefinition {
  id: Permission;
  label: string;
  category: "operations" | "assistance" | "community" | "governance" | "system";
  description: string;
}

export const ALL_CANONICAL_PERMISSIONS: readonly CanonicalPermission[] = [
  // User permissions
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
  // Officer permissions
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
  // Partner permissions
  "partner.verification",
  "partner.assessment",
  "partner.volunteer",
  "partner.distribution",
  "partner.update",
  "partner.aid_fulfillment",
  // Super Admin permissions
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
] as const;

export const LEGACY_TO_CANONICAL_MAP: Record<LegacyPermission, CanonicalPermission> = {
  verification: "report.verify",
  incident_management: "incident.manage",
  assessment: "assessment.manage",
  donation_management: "donation_campaign.manage",
  volunteer_management: "volunteer.manage",
  aid_management: "aid.manage",
  field_operations: "field_task.manage",
  emergency_alert: "emergency_alert.create",
  incident_update: "incident_update.create",
  forum_moderation: "forum.moderate",
  analytics: "analytics.operational.view",
  user_management: "user.manage",
  officer_management: "officer.manage",
  partner_management: "partner.manage",
  role_permission_management: "permission.manage",
  scope_management: "scope.manage",
  master_data: "master_data.manage",
  audit_log: "audit.view",
  system_settings: "system_config.manage",
  security: "security.manage",
};

export function isCanonicalPermission(perm: string): perm is CanonicalPermission {
  return (ALL_CANONICAL_PERMISSIONS as readonly string[]).includes(perm);
}

export function isLegacyPermission(perm: string): perm is LegacyPermission {
  return Object.prototype.hasOwnProperty.call(LEGACY_TO_CANONICAL_MAP, perm);
}

/**
 * Normalizes any incoming permission string into a CanonicalPermission.
 * Architecture Rule (Gap #2):
 * Legacy permissions MUST NEVER directly grant access.
 * Unknown or invalid legacy strings return null and are denied.
 */
export function normalizePermission(
  permission: string,
  role?: Role
): CanonicalPermission | null {
  // Role-specific normalization for Partner role
  if (role === "partner") {
    if (permission === "verification" || permission === "report.verify" || permission === "partner.verification" || permission === "field.verify") {
      return "partner.verification";
    }
    if (permission === "assessment" || permission === "assessment.manage" || permission === "partner.assessment") {
      return "partner.assessment";
    }
    if (permission === "volunteer_management" || permission === "volunteer.manage" || permission === "partner.volunteer") {
      return "partner.volunteer";
    }
    if (permission === "aid_management" || permission === "aid.manage" || permission === "partner.distribution" || permission === "aid.deliver" || permission === "partner.aid_fulfillment") {
      return "partner.distribution";
    }
    if (permission === "field_operations" || permission === "field.update" || permission === "partner.update") {
      return "partner.update";
    }
  }

  // Check if already canonical
  if (isCanonicalPermission(permission)) {
    return permission;
  }

  // Non-canonical aliases normalizations (Section E)
  if (permission === "analytics.view") {
    return "analytics.operational.view";
  }
  if (permission === "report.view" || permission === "report.manage") {
    return "report.review";
  }
  if (permission === "incident.verify" || permission === "incident.escalate") {
    return "incident.manage";
  }
  if (permission === "assessment.create" || permission === "assessment.view" || permission === "assessment.validate") {
    return "assessment.manage";
  }
  if (permission === "donation.view") {
    return "donation_campaign.manage";
  }
  if (permission === "volunteer.view" || permission === "volunteer.verify" || permission === "volunteer.assign") {
    return "volunteer.manage";
  }
  if (permission === "aid.request") {
    return "aid_request.create";
  }
  if (permission === "aid.view" || permission === "aid.verify" || permission === "aid.match" || permission === "aid.dispatch" || permission === "aid.deliver") {
    return "aid.manage";
  }
  if (permission === "alert.publish" || permission === "alert.broadcast") {
    return "emergency_alert.create";
  }
  if (permission === "official_update.publish") {
    return "incident_update.create";
  }
  if (permission === "field.update" || permission === "field.verify") {
    return "field_task.manage";
  }
  if (permission === "partner.access") {
    return "partner.manage";
  }
  if (permission === "forum.view") {
    return "forum.create";
  }

  // Check if valid legacy permission -> normalize to canonical
  if (isLegacyPermission(permission)) {
    return LEGACY_TO_CANONICAL_MAP[permission as LegacyPermission];
  }

  // Unknown or invalid legacy value
  return null;
}

export interface AuthorizationResult {
  allowed: boolean;
  reason?: string;
  normalizedPermission?: CanonicalPermission | null;
}

/**
 * Canonical Authorization Pipeline:
 * Role -> Permission -> Scope Evaluation -> Authorization Result
 */
export function evaluateAuthorization(params: {
  user: UserProfile | null;
  role: Role;
  permission?: string;
  scope?: Scope;
  targetScope?: Scope;
}): AuthorizationResult {
  const { user, role, permission, scope, targetScope } = params;

  if (role === "guest" || !user) {
    return { allowed: false, reason: "Akses ditolak: Pengguna belum login (Guest)." };
  }

  // Case N: Suspended / inactive account is strictly denied
  if (user.isActive === false) {
    return { allowed: false, reason: "Akses ditolak: Akun sedang ditangguhkan atau non-aktif." };
  }

  let canonical: CanonicalPermission | null = null;
  if (permission) {
    canonical = normalizePermission(permission, role);
    if (!canonical) {
      return {
        allowed: false,
        reason: `Akses ditolak: Permission '${permission}' tidak valid atau tidak dikenal.`,
        normalizedPermission: null,
      };
    }

    // Super Admin has universal platform governance permissions
    if (role !== "admin" && !user.permissions.includes(canonical)) {
      return {
        allowed: false,
        reason: `Akses ditolak: Akun tidak memiliki canonical permission '${canonical}'.`,
        normalizedPermission: canonical,
      };
    }
  }

  const effectiveTarget = targetScope || scope;
  if (effectiveTarget && role !== "admin") {
    const userScopes = user.scopes || [];
    const hasNational = userScopes.some((s) => s.type === "national");

    if (!hasNational) {
      if (effectiveTarget.type === "incident") {
        const matchesIncident = userScopes.some((s) => {
          if (s.type === "national") return true;
          if (s.type === "incident") {
            if (s.id && effectiveTarget.id) return s.id === effectiveTarget.id;
            return s.name.toLowerCase() === effectiveTarget.name.toLowerCase();
          }
          if (s.type === "province" && effectiveTarget.name.toLowerCase().includes(s.name.toLowerCase())) {
            return true;
          }
          return false;
        });

        if (!matchesIncident) {
          return {
            allowed: false,
            reason: `Akses ditolak: Insiden '${effectiveTarget.name}' berada di luar wewenang scope penugasan.`,
            normalizedPermission: canonical,
          };
        }
      } else {
        const matchesJurisdiction = userScopes.some((s) => {
          if (s.type === "national") return true;
          if (s.type === effectiveTarget.type) {
            return s.name.toLowerCase() === effectiveTarget.name.toLowerCase();
          }
          return false;
        });

        if (!matchesJurisdiction) {
          return {
            allowed: false,
            reason: `Akses ditolak: Wilayah '${effectiveTarget.name}' di luar wewenang scope aktif Anda.`,
            normalizedPermission: canonical,
          };
        }
      }
    }
  }

  return { allowed: true, normalizedPermission: canonical };
}

export const PERMISSIONS: Partial<Record<Permission, PermissionDefinition>> = {
  verification: {
    id: "verification",
    label: "Incident Verification",
    category: "operations",
    description: "Memeriksa dan memvalidasi laporan bencana dari masyarakat.",
  },
  incident_management: {
    id: "incident_management",
    label: "Incident Management",
    category: "operations",
    description: "Mengelola status, update, dan data insiden bencana.",
  },
  assessment: {
    id: "assessment",
    label: "Damage & Needs Assessment",
    category: "operations",
    description: "Melakukan kajian dampak dan estimasi kebutuhan bantuan di lapangan.",
  },
  donation_management: {
    id: "donation_management",
    label: "Donation Campaign Management",
    category: "assistance",
    description: "Mengelola penggalangan dana, transaksi, dan transparansi donasi.",
  },
  volunteer_management: {
    id: "volunteer_management",
    label: "Volunteer Management",
    category: "assistance",
    description: "Membuka rekruitmen, seleksi matching, dan penugasan relawan.",
  },
  aid_management: {
    id: "aid_management",
    label: "Aid Request & Distribution",
    category: "assistance",
    description: "Mengelola permohonan logistik dan alur distribusi bantuan.",
  },
  field_operations: {
    id: "field_operations",
    label: "Field Operations",
    category: "operations",
    description: "Melakukan tugas operasional di lapangan.",
  },
  emergency_alert: {
    id: "emergency_alert",
    label: "Emergency Alerts",
    category: "operations",
    description: "Menerbitkan peringatan darurat resmi berskala wilayah.",
  },
  incident_update: {
    id: "incident_update",
    label: "Official Incident Updates",
    category: "operations",
    description: "Menerbitkan informasi berkala resmi tentang perkembangan bencana.",
  },
  forum_moderation: {
    id: "forum_moderation",
    label: "Forum Moderation",
    category: "community",
    description: "Memoderasi konten diskusi komunitas warga.",
  },
  analytics: {
    id: "analytics",
    label: "Disaster Analytics",
    category: "operations",
    description: "Melihat laporan metrik respon bencana dan performa operasional.",
  },
  user_management: {
    id: "user_management",
    label: "User Governance",
    category: "governance",
    description: "Mengelola akun masyarakat dan audit review.",
  },
  officer_management: {
    id: "officer_management",
    label: "Officer Governance",
    category: "governance",
    description: "Mengelola akun petugas, penugasan hak akses, dan scope.",
  },
  partner_management: {
    id: "partner_management",
    label: "Partner Onboarding",
    category: "governance",
    description: "Memverifikasi organisasi mitra dan alokasi peran.",
  },
  role_permission_management: {
    id: "role_permission_management",
    label: "Access Control Matrix",
    category: "governance",
    description: "Mengatur matriks role dan permission sistem.",
  },
  scope_management: {
    id: "scope_management",
    label: "Scope Assignment",
    category: "governance",
    description: "Mengatur batas wilayah geografis dan objek penugasan.",
  },
  master_data: {
    id: "master_data",
    label: "Master Data Management",
    category: "governance",
    description: "Mengelola referensi jenis bencana, kebutuhan bantuan, dan wilayah.",
  },
  audit_log: {
    id: "audit_log",
    label: "Platform Audit Trail",
    category: "governance",
    description: "Melihat jejak audit seluruh aktivitas sensitif platform.",
  },
  system_settings: {
    id: "system_settings",
    label: "System Settings",
    category: "system",
    description: "Konfigurasi global platform NusaCare.",
  },
  security: {
    id: "security",
    label: "Security & Policy",
    category: "system",
    description: "Pengaturan keamanan sesi, login, dan policy platform.",
  },
};
