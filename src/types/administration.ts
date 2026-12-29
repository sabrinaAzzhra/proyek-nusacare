import { CanonicalPermission, Role, Scope } from "@/types/role";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  joinedAt: string;
  lastActiveAt?: string;
  suspensionReason?: string;
  suspendedAt?: string;
  otpExpiresAt?: number;
}

export interface AdminOfficer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "officer";
  status: "ACTIVE" | "SUSPENDED";
  permissions: CanonicalPermission[];
  scopes: Scope[];
  assignedFunctions: string[];
  joinedAt: string;
  updatedAt: string;
}

export type MasterDataCategory =
  | "DISASTER_TYPE"
  | "IMPACT_TYPE"
  | "AID_CATEGORY"
  | "VOLUNTEER_SKILL"
  | "REGION"
  | "CAMPAIGN_CATEGORY";

export interface MasterDataItem {
  id: string;
  category: MasterDataCategory;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  objectType: string;
  objectId: string;
  oldValue?: string;
  newValue?: string;
  metadata?: {
    ip?: string;
    userAgent?: string;
    notes?: string;
  };
  result: "SUCCESS" | "FAILURE";
}

export interface SystemSettings {
  general: {
    platformName: string;
    platformEnvironment: "PRODUCTION" | "STAGING" | "DEVELOPMENT";
    supportEmail: string;
    emergencyHotline: string;
    maintenanceMode: boolean;
  };
  notification: {
    emailNotifications: boolean;
    smsAlerts: boolean;
    pushBroadcasts: boolean;
    dailyDigest: boolean;
  };
  security: {
    maxLoginAttempts: number;
    lockoutDurationMinutes: number;
    sessionTimeoutMinutes: number;
    requireMfaForOfficers: boolean;
    passwordMinLength: number;
  };
  fileUpload: {
    maxFileSizeMb: number;
    allowedMimeTypes: string[];
  };
  verificationRules: {
    autoFlagDuplicates: boolean;
    minEvidenceCount: number;
    requireLocationMatch: boolean;
  };
  campaignRules: {
    requireOfficerApproval: boolean;
    maxDurationDays: number;
  };
  maintenance: {
    scheduledMaintenance: boolean;
    scheduledStartTime?: string;
    scheduledEndTime?: string;
    noticeMessage: string;
  };
}

export interface SecurityPolicy {
  status: "OPTIMAL" | "ATTENTION" | "ALERT";
  activeSessionsCount: number;
  lockedAccounts: {
    userId: string;
    email: string;
    lockedAt: string;
    reason: string;
  }[];
  rateLimitConfig: {
    apiRequestsPerMin: number;
    reportRateLimitPerHour: number;
  };
  recentSecurityEvents: {
    id: string;
    timestamp: string;
    type: string;
    description: string;
    severity: "LOW" | "MEDIUM" | "HIGH";
  }[];
}

export interface GlobalAnalytics {
  timeRange: "7d" | "30d" | "90d" | "all";
  region: string;
  incidentMetrics: {
    totalIncidents: number;
    activeIncidents: number;
    closedIncidents: number;
    byDisasterType: { type: string; count: number }[];
    byRegion: { region: string; count: number }[];
  };
  verificationMetrics: {
    totalReports: number;
    verifiedReports: number;
    rejectedReports: number;
    avgTurnaroundHours: number;
    duplicateReports: number;
  };
  donationMetrics: {
    totalTarget: number;
    totalCollected: number;
    totalUsed: number;
    activeCampaigns: number;
    completedCampaigns: number;
  };
  volunteerMetrics: {
    totalRequired: number;
    totalApplied: number;
    totalAccepted: number;
    totalCompleted: number;
    noShowRatePercent: number;
  };
  aidMetrics: {
    totalRequests: number;
    verifiedRequests: number;
    fulfilledRequests: number;
    pendingRequests: number;
    avgDeliveryDays: number;
  };
  responseMetrics: {
    avgReportToVerificationMinutes: number;
    avgVerificationToAssessmentHours: number;
    avgAssessmentToResponseHours: number;
    completionRatePercent: number;
  };
}
