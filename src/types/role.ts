/**
 * NusaCare Locked Role Definitions
 * Exactly 5 Roles. Sub-roles are handled via permissions and scopes.
 */
export type Role = "guest" | "user" | "officer" | "partner" | "admin";

export interface RoleConfig {
  id: Role;
  name: string;
  label: string;
  description: string;
  defaultRoute: string;
}

export type CanonicalPermission =
  // User permissions
  | "report.create"
  | "donation.create"
  | "volunteer.apply"
  | "aid_request.create"
  | "forum.create"
  | "forum.report"
  | "incident.view"
  | "campaign.view"
  | "map.view"
  | "notification.view"
  // Officer permissions
  | "report.review"
  | "report.verify"
  | "evidence.request"
  | "incident.create"
  | "incident.manage"
  | "assessment.manage"
  | "donation_campaign.create"
  | "donation_campaign.manage"
  | "donation_finance.manage"
  | "volunteer_campaign.create"
  | "volunteer.manage"
  | "aid.manage"
  | "aid_tracking.update"
  | "incident_update.create"
  | "emergency_alert.create"
  | "forum.moderate"
  | "analytics.operational.view"
  | "field_task.manage"
  // Partner permissions
  | "partner.verification"
  | "partner.assessment"
  | "partner.volunteer"
  | "partner.distribution"
  | "partner.update"
  | "partner.aid_fulfillment"
  // Super Admin permissions
  | "user.manage"
  | "officer.manage"
  | "partner.manage"
  | "permission.manage"
  | "scope.manage"
  | "master_data.manage"
  | "system_config.manage"
  | "audit.view"
  | "analytics.global.view"
  | "security.manage";

/** Compatibility aliases for Phase 0 foundation */
export type LegacyPermission =
  | "verification"
  | "incident_management"
  | "assessment"
  | "donation_management"
  | "volunteer_management"
  | "aid_management"
  | "field_operations"
  | "emergency_alert"
  | "incident_update"
  | "forum_moderation"
  | "analytics"
  | "user_management"
  | "officer_management"
  | "partner_management"
  | "role_permission_management"
  | "scope_management"
  | "master_data"
  | "audit_log"
  | "system_settings"
  | "security";

export type Permission = CanonicalPermission | LegacyPermission;

export type ScopeType =
  | "national"
  | "province"
  | "regency"
  | "incident"
  | "campaign"
  | "assignment";

export interface Scope {
  type: ScopeType;
  id?: string;
  name: string;
}
