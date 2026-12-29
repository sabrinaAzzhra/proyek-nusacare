export type AssessmentStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export type AssessmentPriority = "Critical" | "High" | "Medium" | "Low";

export type NeedCategory =
  | "food"
  | "clean_water"
  | "medicine"
  | "clothing"
  | "shelter"
  | "baby_supplies"
  | "logistics"
  | "transportation"
  | "manpower"
  | "other";

export interface NeedItem {
  category: NeedCategory;
  label: string;
  quantity?: number;
  unit?: string;
  urgency: "HIGH" | "MEDIUM" | "LOW";
  notes?: string;
}

export interface AssessmentImpact {
  affectedPeople: number;
  displacedPeople: number;
  infrastructureImpact: string;
  housingImpact: string;
  publicFacilityImpact: string;
  observations: string;
}

export interface ResponseFlags {
  donation: boolean;
  volunteer: boolean;
  aidRequest: boolean;
  emergencyAlert: boolean;
}

export interface AssessmentHistoryEntry {
  version: number;
  updatedAt: string;
  updatedBy: {
    id: string;
    name: string;
    role: string;
  };
  impact: AssessmentImpact;
  needs: NeedItem[];
  priority: AssessmentPriority;
  responseFlags: ResponseFlags;
  notes?: string;
}

export interface NeedsAssessment {
  id: string;
  incidentId: string;
  status: AssessmentStatus;
  version: number;
  impact: AssessmentImpact;
  needs: NeedItem[];
  priority: AssessmentPriority;
  responseFlags: ResponseFlags;
  createdBy: {
    id: string;
    name: string;
    role: string;
  };
  updatedBy: {
    id: string;
    name: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
  history: AssessmentHistoryEntry[];
}
