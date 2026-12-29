import { DisasterType, ReportImpact, ReportEvidence, TimelineEvent } from "./reports";
import { Scope } from "./role";

export type IncidentStatus =
  | "VERIFIED"
  | "ASSESSMENT"
  | "RESPONSE_READY"
  | "ACTIVE_RESPONSE"
  | "RECOVERY"
  | "CLOSURE_REVIEW"
  | "CLOSED";

export type IncidentPriority = "Critical" | "High" | "Medium" | "Low";

export interface Incident {
  id: string;
  title: string;
  disasterType: DisasterType;
  address: string;
  occurredAt: string;
  description: string;
  impacts: ReportImpact[];
  imageUrl?: string;
  photos?: string[];
  status: IncidentStatus;
  priority: IncidentPriority;
  responsibleOfficer: {
    id: string;
    name: string;
    email: string;
  };
  scope: Scope;
  sourceReportId: string;
  evidenceSummary: {
    totalPhotos: number;
    totalVideos: number;
    evidencePoolCount: number;
  };
  evidencePool: ReportEvidence[];
  assessmentStatus: "NOT_STARTED" | "PENDING" | "IN_PROGRESS" | "COMPLETED";
  isEmergencyAlert?: boolean;
  emergencyAlertId?: string;
  verifiedLevel?: "RENDAH" | "TINGGI" | "WASPADA";
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
}
