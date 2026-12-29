import { Scope } from "./role";

export type NotificationCategory =
  | "Citizen Report"
  | "BMKG Early Warning"
  | "BNPB/BPBD Information"
  | "Volunteer Activity"
  | "Volunteer Application"
  | "System Notification"
  // Legacy compatibility categories
  | "Report"
  | "Verification"
  | "Donation"
  | "Volunteer"
  | "Assignment"
  | "Aid"
  | "Incident"
  | "Emergency";

export type NotificationPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type NotificationStatus = "UNREAD" | "READ" | "ARCHIVED";

export type NotificationSourceType =
  | "report"
  | "verification"
  | "donation"
  | "volunteer_campaign"
  | "volunteer_application"
  | "volunteer_assignment"
  | "volunteer_update"
  | "aid"
  | "incident"
  | "incident_update"
  | "alert"
  | "bmkg"
  | "bnpb_bpbd"
  | "system";

export interface NotificationItem {
  id: string;
  userId: string;
  recipientRole?: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  source?: string;
  externalId?: string;
  scope?: Scope;
  title: string;
  message: string;
  status: NotificationStatus;
  read?: boolean;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  sourceType: NotificationSourceType;
  sourceId: string;
  deepLink: string;
}

export interface CreateNotificationDTO {
  userId: string;
  recipientRole?: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  source?: string;
  externalId?: string;
  scope?: Scope;
  title: string;
  message: string;
  sourceType: NotificationSourceType;
  sourceId: string;
  deepLink: string;
}

export interface NotificationPreference {
  userId: string;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  citizenReportEnabled: boolean;
  bmkgEnabled: boolean;
  bnpbBpbdEnabled: boolean;
  volunteerEnabled: boolean;
  systemEnabled: boolean;
  updatedAt?: string;
}

export interface NotificationDeliveryLog {
  id: string;
  notificationId: string;
  recipientId: string;
  recipientEmail: string;
  channel: "IN_APP" | "EMAIL";
  provider: "in_app" | "brevo" | "smtp" | "simulated" | "none";
  status: "SENT" | "FAILED" | "SKIPPED";
  errorMessage?: string;
  createdAt: string;
}

export interface ExternalSourceSyncLog {
  id: string;
  source: "BMKG" | "BNPB" | "BPBD";
  status: "SUCCESS" | "PARTIAL" | "FAILED" | "UNAVAILABLE";
  recordsFetched: number;
  recordsInserted: number;
  notificationsSent: number;
  errorMessage?: string;
  syncedAt: string;
}
