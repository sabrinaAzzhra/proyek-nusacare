/**
 * NusaCare Phase 3: Emergency Alert Domain Types
 * Locked according to Master Concept & Frontend PRD
 */

export type AlertUrgency = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type EmergencyAlertStatus =
  | "DRAFT"
  | "APPROVED"
  | "SENT"
  | "UPDATED"
  | "RESOLVED";

export interface EmergencyAlert {
  id: string;
  incidentId?: string;
  incidentTitle?: string;
  title: string;
  message: string;
  targetArea: string;
  urgency: AlertUrgency;
  status: EmergencyAlertStatus;
  authorId: string;
  authorName: string;
  sourceReportId?: string;
  alertLevel?: "WASPADA" | "SIAGA" | "AWAS";
  actionLabel?: string;
  actionUrl?: string;
  isBmkg?: boolean;
  source?: "BMKG" | "BNPB" | "BPBD" | "INTERNAL";
  validPeriod?: string;
  sourceUrl?: string;
  externalId?: string;
  createdAt: string;
  sentAt?: string;
  resolvedAt?: string;
  resolutionNote?: string;
  seenCount: number;
  seenBy?: string[];
}

export interface CreateEmergencyAlertDTO {
  incidentId: string;
  title: string;
  message: string;
  targetArea: string;
  urgency: AlertUrgency;
  status?: EmergencyAlertStatus;
}
