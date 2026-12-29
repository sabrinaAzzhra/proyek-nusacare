import { Permission } from "@/types/role";

export interface NavItem {
  title: string;
  href: string;
  iconName: string;
  badge?: string | number;
  requiredPermission?: Permission;
}

export interface NavGroup {
  groupTitle?: string;
  items: NavItem[];
}

/**
 * Public Guest Navigation
 */
export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { title: "Home", href: "/", iconName: "Home" },
  { title: "Disaster Map", href: "/map", iconName: "Map" },
  { title: "Campaign", href: "/campaigns", iconName: "Heart" },
  { title: "Relawan", href: "/volunteers", iconName: "Users" },
  { title: "Forum", href: "/forum", iconName: "MessagesSquare" },
];

/**
 * User Mobile Bottom Navigation (Strictly locked 5 items)
 */
export const USER_BOTTOM_NAV_ITEMS: NavItem[] = [
  { title: "Home", href: "/app", iconName: "Home" },
  { title: "Explore", href: "/app/explore", iconName: "Compass" },
  { title: "Activity", href: "/app/activity", iconName: "Clock" },
  { title: "Notifications", href: "/app/notifications", iconName: "Bell" },
  { title: "Profile", href: "/app/profile", iconName: "User" },
];

/**
 * User / Customer Desktop Sidebar Navigation Groups (Master Spec Section 6.1)
 */
export const USER_NAV_GROUPS: NavGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/app", iconName: "LayoutDashboard" }],
  },
  {
    groupTitle: "EXPLORE",
    items: [
      { title: "Disaster Map", href: "/app/map", iconName: "Map" },
      { title: "Kasus Bencana", href: "/app/incidents", iconName: "AlertTriangle" },
      { title: "Donasi", href: "/app/donations", iconName: "Heart" },
      { title: "Relawan", href: "/app/volunteer", iconName: "Users" },
      { title: "Forum", href: "/app/forum", iconName: "MessagesSquare" },
    ],
  },
  {
    groupTitle: "MY ACTIVITY",
    items: [
      { title: "Laporan Saya", href: "/app/reports", iconName: "FileText" },
      { title: "Permohonan Bantuan", href: "/app/aid", iconName: "Package" },
      { title: "Forum Saya", href: "/app/activity?tab=forum", iconName: "MessageCircle" },
    ],
  },
  {
    groupTitle: "ACCOUNT",
    items: [
      { title: "Notifications", href: "/app/notifications", iconName: "Bell" },
      { title: "Profile", href: "/app/profile", iconName: "User" },
      { title: "Settings", href: "/app/settings", iconName: "Settings" },
    ],
  },
];

/**
 * NusaCare Officer Sidebar Navigation
 */
export const OFFICER_NAV_GROUPS: NavGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/officer", iconName: "LayoutDashboard" }],
  },
  {
    groupTitle: "REPORTING",
    items: [
      { title: "Reports", href: "/officer/reports", iconName: "FileText", requiredPermission: "report.verify" },
      { title: "Incidents", href: "/officer/incidents", iconName: "AlertTriangle", requiredPermission: "incident.manage" },
      { title: "Assessments", href: "/officer/assessments", iconName: "ClipboardCheck", requiredPermission: "assessment.manage" },
    ],
  },
  {
    groupTitle: "ASSISTANCE",
    items: [
      { title: "Donations", href: "/officer/donations", iconName: "HeartHandshake", requiredPermission: "donation_campaign.manage" },
      { title: "Volunteers", href: "/officer/volunteers", iconName: "Users", requiredPermission: "volunteer.manage" },
      { title: "Aid Management", href: "/officer/aid", iconName: "Package", requiredPermission: "aid.manage" },
    ],
  },
  {
    groupTitle: "OPERATIONS",
    items: [
      { title: "Field Operations", href: "/officer/field-operations", iconName: "Truck", requiredPermission: "field_task.manage" },
      { title: "Disaster Map", href: "/officer/map", iconName: "MapPin" },
      { title: "Emergency Alerts", href: "/officer/alerts", iconName: "Megaphone", requiredPermission: "emergency_alert.create" },
      { title: "Notifications", href: "/officer/notifications", iconName: "Bell" },
      { title: "Incident Updates", href: "/officer/updates", iconName: "Radio", requiredPermission: "incident_update.create" },
    ],
  },
  {
    groupTitle: "COMMUNITY",
    items: [
      { title: "Forum Moderation", href: "/officer/forum-moderation", iconName: "ShieldAlert", requiredPermission: "forum.moderate" },
    ],
  },
  {
    groupTitle: "ANALYTICS",
    items: [
      { title: "Analytics", href: "/officer/analytics", iconName: "BarChart3", requiredPermission: "analytics.operational.view" },
    ],
  },
];

/**
 * Partner Sidebar Navigation
 */
export const PARTNER_NAV_GROUPS: NavGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/partner", iconName: "LayoutDashboard" }],
  },
  {
    groupTitle: "MY OPERATIONS",
    items: [
      { title: "Assigned Incidents", href: "/partner/incidents", iconName: "AlertTriangle" },
      { title: "Verification", href: "/partner/verification", iconName: "FileCheck", requiredPermission: "partner.verification" },
      { title: "Assessment", href: "/partner/assessment", iconName: "ClipboardList", requiredPermission: "partner.assessment" },
    ],
  },
  {
    groupTitle: "ASSISTANCE",
    items: [
      { title: "Volunteers", href: "/partner/volunteers", iconName: "Users", requiredPermission: "partner.volunteer" },
      { title: "Aid & Distribution", href: "/partner/aid-distribution", iconName: "PackageCheck", requiredPermission: "partner.distribution" },
    ],
  },
  {
    groupTitle: "FIELD",
    items: [
      { title: "Field Updates", href: "/partner/field-updates", iconName: "Share2", requiredPermission: "partner.update" },
    ],
  },
  {
    groupTitle: "MAP & ALERTS",
    items: [
      { title: "Disaster Map", href: "/partner/map", iconName: "Map" },
      { title: "Notifications", href: "/partner/notifications", iconName: "Bell" },
    ],
  },
];

/**
 * Super Admin Sidebar Navigation
 */
export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/admin", iconName: "LayoutDashboard" }],
  },
  {
    groupTitle: "USER & ACCESS",
    items: [
      { title: "Users", href: "/admin/users", iconName: "Users", requiredPermission: "user.manage" },
      { title: "NusaCare Officers", href: "/admin/officers", iconName: "UserCheck", requiredPermission: "officer.manage" },
      { title: "Partners", href: "/admin/partners", iconName: "Building2", requiredPermission: "partner.manage" },
      { title: "Roles & Permissions", href: "/admin/roles-permissions", iconName: "Key", requiredPermission: "permission.manage" },
      { title: "Scope Management", href: "/admin/scopes", iconName: "Globe", requiredPermission: "scope.manage" },
    ],
  },
  {
    groupTitle: "OPERATIONS",
    items: [
      { title: "Incidents", href: "/admin/incidents", iconName: "AlertTriangle" },
      { title: "Campaigns", href: "/admin/campaigns", iconName: "Heart" },
      { title: "Relawan", href: "/admin/volunteers", iconName: "Users" },
    ],
  },
  {
    groupTitle: "ANALYTICS",
    items: [
      { title: "Global Analytics", href: "/admin/analytics", iconName: "BarChart3", requiredPermission: "analytics.global.view" },
    ],
  },
  {
    groupTitle: "GOVERNANCE",
    items: [
      { title: "Master Data", href: "/admin/master-data", iconName: "Database", requiredPermission: "master_data.manage" },
      { title: "Notifications & Logs", href: "/admin/notifications", iconName: "Bell" },
      { title: "Design System", href: "/admin/design-system", iconName: "Palette" },
      { title: "Audit Log", href: "/admin/audit-log", iconName: "History", requiredPermission: "audit.view" },
    ],
  },
  {
    groupTitle: "SYSTEM",
    items: [
      { title: "System Settings", href: "/admin/settings", iconName: "Settings", requiredPermission: "system_config.manage" },
      { title: "Security", href: "/admin/security", iconName: "Shield", requiredPermission: "security.manage" },
    ],
  },
];
